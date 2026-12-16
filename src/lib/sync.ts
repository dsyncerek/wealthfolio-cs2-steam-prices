import type { HostAPI, Quote } from "@wealthfolio/addon-sdk";
import { today, toDay, type Day } from "./dates";
import { t } from "./i18n";
import { roundPrice, STEAM_CURRENCIES, SteamClient } from "./steam";

/** The subset of the host API the addon uses. */
export type Api = Pick<HostAPI, "accounts" | "portfolio" | "quotes" | "network" | "storage" | "logger">;

/** Accounts whose name contains this text are treated as Steam inventories. */
export const ACCOUNT_PATTERN = /steam|cs2/i;

export interface Item {
  assetId: string;
  /** Asset name = Steam market_hash_name. */
  name: string;
  symbol: string;
  /** Host instrument field used for the icon (not part of the SDK's Instrument type). */
  instrumentType?: string | null;
  exchangeMic?: string | null;
  currency: string;
  /** Total quantity across the Steam/CS2 accounts. */
  quantity: number;
  /** Day and close of the latest MANUAL quote. */
  lastDay?: Day;
  lastPrice?: number;
}

export type Progress = (text: string) => void;

export interface RunResult {
  written: number;
  errors: string[];
}

export interface LastRun extends RunResult {
  at: string;
}

const LAST_RUN_KEY = "last-run";

export async function loadLastRun(api: Pick<Api, "storage">): Promise<LastRun | null> {
  try {
    const raw = await api.storage.get(LAST_RUN_KEY);
    return raw ? (JSON.parse(raw) as LastRun) : null;
  } catch {
    return null;
  }
}

/** Items held on every active account whose name matches ACCOUNT_PATTERN. */
export async function scanItems(api: Api): Promise<Item[]> {
  const accounts = (await api.accounts.getAll()).filter(
    (account) => account.isActive && !account.isArchived && ACCOUNT_PATTERN.test(account.name),
  );
  const byAsset = new Map<string, Item>();
  for (const account of accounts) {
    for (const holding of await api.portfolio.getHoldings(account.id)) {
      const instrument = holding.instrument;
      if (!instrument?.name || !(holding.quantity > 0)) continue;
      let item = byAsset.get(instrument.id);
      if (!item) {
        item = {
          assetId: instrument.id,
          name: instrument.name,
          symbol: instrument.symbol,
          instrumentType: (instrument as { instrumentType?: string | null }).instrumentType ?? null,
          exchangeMic: (instrument as { exchangeMic?: string | null }).exchangeMic ?? null,
          currency: (instrument.currency || holding.localCurrency || "").toUpperCase(),
          quantity: 0,
        };
        byAsset.set(instrument.id, item);
      }
      item.quantity += holding.quantity;
    }
  }

  const items = [...byAsset.values()];
  await Promise.all(
    items.map(async (item) => {
      for (const quote of await api.quotes.getHistory(item.assetId)) {
        const day = toDay(quote.timestamp);
        if (quote.dataSource !== "MANUAL" || !day) continue;
        if (!item.lastDay || day > item.lastDay) {
          item.lastDay = day;
          item.lastPrice = Number(quote.close);
        }
      }
    }),
  );
  return items.sort((a, b) => a.name.localeCompare(b.name));
}

function manualQuote(assetId: string, day: Day, price: number, currency: string): Quote {
  return {
    id: `${assetId}_${day}_MANUAL`,
    createdAt: new Date().toISOString(),
    dataSource: "MANUAL",
    timestamp: `${day}T12:00:00Z`,
    assetId,
    open: price,
    high: price,
    low: price,
    close: price,
    adjclose: price,
    volume: 0,
    currency,
  };
}

const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

/** Fetches today's Steam price of every item in the asset's currency and saves it as a MANUAL quote. */
export async function syncToday(api: Api, items: Item[], progress?: Progress): Promise<RunResult> {
  const result: RunResult = { written: 0, errors: [] };
  const day = today();
  const steam = new SteamClient(api.network, (seconds) => progress?.(t("page.waiting", { seconds })));
  for (const [i, item] of items.entries()) {
    progress?.(`[${i + 1}/${items.length}] ${item.name}`);
    try {
      const currencyId = STEAM_CURRENCIES[item.currency];
      if (!currencyId) throw new Error(t("problems.unsupportedCurrency", { currency: item.currency || "?" }));
      const gross = await steam.priceToday(item.name, currencyId);
      if (gross === null) throw new Error(t("problems.noPrice"));
      const price = roundPrice(gross);
      await api.quotes.update(item.assetId, manualQuote(item.assetId, day, price, item.currency));
      item.lastDay = day;
      item.lastPrice = price;
      result.written++;
    } catch (error) {
      result.errors.push(`${item.name}: ${message(error)}`);
    }
  }
  const lastRun: LastRun = { at: new Date().toISOString(), ...result };
  await api.storage.set(LAST_RUN_KEY, JSON.stringify(lastRun));
  return result;
}
