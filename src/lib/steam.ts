import type { NetworkAPI } from "@wealthfolio/addon-sdk";

const MARKET = "https://steamcommunity.com/market";
/** Counter-Strike 2 on the Steam Community Market. */
export const CS2_APP_ID = 730;
/** Steam allows roughly 20 market requests a minute. */
const GAP_MS = 3_500;
const RETRY_WAIT_S = [60, 120, 180];

/** Steam wallet currency ids, checked against `priceoverview`. */
export const STEAM_CURRENCIES: Record<string, number> = {
  USD: 1,
  GBP: 2,
  EUR: 3,
  CHF: 4,
  RUB: 5,
  PLN: 6,
  BRL: 7,
  JPY: 8,
  NOK: 9,
  SGD: 13,
  KRW: 16,
  TRY: 17,
  CAD: 20,
  AUD: 21,
  NZD: 22,
  CNY: 23,
  INR: 24,
  ZAR: 28,
  HKD: 29,
  AED: 32,
  ILS: 35,
  KZT: 37,
  UYU: 41,
};

/** Market price as shown on Steam (before its fee), rounded to two decimals. */
export const roundPrice = (price: number) => Math.round(price * 100) / 100;

/** "1 234,56 zł" / "$1,234.56" / "313,23 руб." / "12,--€" → 1234.56 / 1234.56 / 313.23 / 12 */
export function parseMoney(text: string): number {
  let digits = text.replace(/[^\d.,]/g, "").replace(/^[.,]+|[.,]+$/g, "");
  if (digits.includes(",") && digits.includes(".")) {
    digits =
      digits.lastIndexOf(".") > digits.lastIndexOf(",")
        ? digits.replace(/,/g, "")
        : digits.replace(/\./g, "").replace(",", ".");
  } else {
    digits = digits.replace(",", ".");
  }
  const value = Number(digits);
  if (!digits || !Number.isFinite(value)) throw new Error(`Unrecognised price: ${text}`);
  return value;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Rate-limited client for today's market price (`priceoverview`, no sign-in needed). */
export class SteamClient {
  private lastCall = 0;

  constructor(
    private readonly network: NetworkAPI,
    private readonly onWait?: (seconds: number) => void,
  ) {}

  private async get(path: string, params: Record<string, string | number>): Promise<unknown> {
    const query = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]));
    const url = `${MARKET}/${path}/?${query}`;
    for (let attempt = 0; ; attempt++) {
      const wait = GAP_MS - (Date.now() - this.lastCall);
      if (wait > 0) await sleep(wait);
      this.lastCall = Date.now();
      const response = await this.network.request({
        url,
        headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0" },
        timeoutSecs: 60,
      });
      if (response.status === 200) {
        try {
          return JSON.parse(response.body);
        } catch {
          throw new Error(`Steam ${path}: response is not JSON`);
        }
      }
      if (response.status === 429 && attempt < RETRY_WAIT_S.length) {
        this.onWait?.(RETRY_WAIT_S[attempt]);
        await sleep(RETRY_WAIT_S[attempt] * 1000);
        continue;
      }
      throw new Error(`Steam ${path}: HTTP ${response.status}`);
    }
  }

  /** Median price of the last 24 h (or the lowest listing) in the given Steam currency; null if none. */
  async priceToday(name: string, currencyId: number): Promise<number | null> {
    const data = (await this.get("priceoverview", {
      appid: CS2_APP_ID,
      currency: currencyId,
      market_hash_name: name,
    })) as { success?: boolean; median_price?: string; lowest_price?: string };
    const raw = data?.median_price || data?.lowest_price;
    if (!data?.success || !raw) return null;
    return parseMoney(raw);
  }
}
