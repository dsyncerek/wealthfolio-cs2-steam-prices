import type { AddonContext } from "@wealthfolio/addon-sdk";
import { Button, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@wealthfolio/ui";
import { useCallback, useEffect, useState } from "react";
import { AddonPage, AssetCell, EmptyCard, errorText, MessagesAlert, PageMeta, TableCard } from "../components/layout";
import { today } from "../lib/dates";
import { formatDateTime, formatDay, formatMoney, formatNumber, t, useI18n } from "../lib/i18n";
import { loadLastRun, scanItems, syncToday, type Item, type LastRun } from "../lib/sync";

export function SteamPage({ ctx }: { ctx: AddonContext }) {
  useI18n();
  const api = ctx.api;
  const [items, setItems] = useState<Item[] | null>(null);
  const [lastRun, setLastRun] = useState<LastRun | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);

  const reload = useCallback(async () => {
    setError(null);
    try {
      const [scanned, run] = await Promise.all([scanItems(api), loadLastRun(api)]);
      setItems(scanned);
      setLastRun(run);
    } catch (e) {
      setError(errorText(e));
    }
  }, [api]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const refresh = async () => {
    if (!items) return;
    setBusy(true);
    setError(null);
    setErrors([]);
    try {
      const result = await syncToday(api, items, setProgress);
      setErrors(result.errors);
      if (result.written)
        api.toast.success(`${t("addon.title")}: ${t("addon.quotesSaved", { count: result.written })}`);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setProgress(null);
      setBusy(false);
      await reload();
    }
  };

  const errorAlert = error && <MessagesAlert title={t("addon.error")} messages={[error]} />;

  if (!items) {
    return (
      <AddonPage title={t("addon.title")} subtitle={t("page.subtitle")}>
        {errorAlert || <p className="text-sm text-muted-foreground">{t("page.loading")}</p>}
      </AddonPage>
    );
  }

  const day = today();
  const stale = items.filter((item) => item.lastDay !== day).length;

  return (
    <AddonPage
      title={t("addon.title")}
      subtitle={t("page.subtitle")}
      actions={
        <Button disabled={busy || !items.length} onClick={() => void refresh()}>
          {busy ? t("page.saving") : t("page.refresh")}
        </Button>
      }
    >
      {errorAlert}
      <MessagesAlert title={t("page.problems")} messages={errors} />
      {progress && <p className="text-sm text-muted-foreground">{progress}</p>}

      {!items.length ? (
        <EmptyCard text={t("items.empty")} />
      ) : (
        <TableCard>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("table.asset")}</TableHead>
                <TableHead className="text-end">{t("table.quantity")}</TableHead>
                <TableHead className="text-end">{t("table.price")}</TableHead>
                <TableHead className="text-end">{t("table.date")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.assetId}>
                  <TableCell>
                    <AssetCell
                      symbol={item.symbol}
                      name={item.name}
                      instrumentType={item.instrumentType}
                      exchangeMic={item.exchangeMic}
                      onOpen={() => void api.navigation.navigate(`/holdings/${encodeURIComponent(item.assetId)}`)}
                    />
                  </TableCell>
                  <TableCell className="text-end tabular-nums">{formatNumber(item.quantity)}</TableCell>
                  <TableCell className="text-end font-medium tabular-nums">
                    {item.lastPrice !== undefined ? formatMoney(item.lastPrice, item.currency) : "—"}
                  </TableCell>
                  <TableCell className={`text-end tabular-nums ${item.lastDay === day ? "" : "text-muted-foreground"}`}>
                    {item.lastDay ? formatDay(item.lastDay) : "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableCard>
      )}

      <PageMeta
        lines={[
          lastRun && t("meta.lastRun", { date: formatDateTime(lastRun.at), count: lastRun.written }),
          items.length > 0 && (stale ? t("meta.stale", { count: stale }) : t("meta.upToDate")),
          items.length > 0 && t("meta.fee"),
          items.length > 0 && t("meta.history"),
        ]}
      />
    </AddonPage>
  );
}
