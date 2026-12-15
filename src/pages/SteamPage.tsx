import type { AddonContext } from "@wealthfolio/addon-sdk";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Page,
  PageContent,
  PageHeader,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TickerAvatar,
} from "@wealthfolio/ui";
import { useCallback, useEffect, useState } from "react";
import { today } from "../lib/dates";
import { formatDay, formatMoney, t, useI18n } from "../lib/i18n";
import { scanItems, syncToday, type Item, type RunResult } from "../lib/sync";

const steamUrl = (name: string) => `https://steamcommunity.com/market/listings/730/${encodeURIComponent(name)}`;

const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e));

export function SteamPage({ ctx }: { ctx: AddonContext }) {
  useI18n();
  const api = ctx.api;
  const [items, setItems] = useState<Item[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [last, setLast] = useState<RunResult | null>(null);

  const reload = useCallback(async () => {
    setError(null);
    try {
      setItems(await scanItems(api));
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
    setLast(null);
    try {
      const result = await syncToday(api, items, setProgress);
      setLast(result);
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

  if (!items) {
    return (
      <Page>
        <PageHeader heading={t("addon.title")} />
        <PageContent>
          {error ? <ErrorAlert text={error} /> : <p className="text-muted-foreground">{t("page.loading")}</p>}
        </PageContent>
      </Page>
    );
  }

  const day = today();
  const stale = items.filter((item) => item.lastDay !== day).length;

  return (
    <Page>
      <PageHeader
        heading={t("addon.title")}
        text={t("page.intro")}
        actions={
          <Button disabled={busy || !items.length} onClick={() => void refresh()}>
            {busy ? t("page.working") : t("page.refresh")}
          </Button>
        }
      />
      <PageContent className="space-y-6">
        {error && <ErrorAlert text={error} />}
        {progress && <p className="text-sm text-muted-foreground">{progress}</p>}
        {last && <ResultAlert result={last} />}

        {!items.length ? (
          <Alert>
            <AlertTitle>{t("items.emptyTitle")}</AlertTitle>
            <AlertDescription>{t("items.empty")}</AlertDescription>
          </Alert>
        ) : (
          <>
            <Card>
              <CardHeader>
                <CardTitle>{t("items.title")}</CardTitle>
                {stale > 0 && <CardDescription>{t("items.stale", { count: stale })}</CardDescription>}
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("items.item")}</TableHead>
                      <TableHead className="text-right">{t("items.price")}</TableHead>
                      <TableHead className="text-right">{t("items.date")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((item) => (
                      <TableRow key={item.assetId}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <TickerAvatar
                              symbol={item.symbol}
                              instrumentType={item.instrumentType}
                              className="h-8 w-8 shrink-0"
                            />
                            <a
                              className="font-medium hover:underline"
                              href={steamUrl(item.name)}
                              target="_blank"
                              rel="noreferrer"
                            >
                              {item.name}
                            </a>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-medium tabular-nums">
                          {item.lastPrice !== undefined ? formatMoney(item.lastPrice, item.currency) : "—"}
                        </TableCell>
                        <TableCell
                          className={`text-right tabular-nums ${item.lastDay === day ? "" : "text-muted-foreground"}`}
                        >
                          {item.lastDay ? formatDay(item.lastDay) : "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            <p className="text-xs text-muted-foreground">{t("page.footer")}</p>
          </>
        )}
      </PageContent>
    </Page>
  );
}

function ResultAlert({ result }: { result: RunResult }) {
  return (
    <Alert variant={result.errors.length ? "destructive" : "default"}>
      <AlertTitle>{t("addon.quotesSaved", { count: result.written })}</AlertTitle>
      {result.errors.length > 0 && (
        <AlertDescription>
          <ul className="list-disc pl-5">
            {result.errors.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </AlertDescription>
      )}
    </Alert>
  );
}

function ErrorAlert({ text }: { text: string }) {
  return (
    <Alert variant="destructive">
      <AlertTitle>{t("addon.error")}</AlertTitle>
      <AlertDescription>{text}</AlertDescription>
    </Alert>
  );
}
