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
import { lang, t } from "../lib/i18n";
import { scanItems, syncToday, type Item, type RunResult } from "../lib/sync";

const locale = lang === "pl" ? "pl-PL" : undefined;
const steamUrl = (name: string) => `https://steamcommunity.com/market/listings/730/${encodeURIComponent(name)}`;

function formatPrice(value: number, currency: string) {
  try {
    return value.toLocaleString(locale, { style: "currency", currency });
  } catch {
    return `${value.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;
  }
}

function formatDay(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(locale);
}

const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e));

export function SteamPage({ ctx }: { ctx: AddonContext }) {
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
      if (result.written) api.toast.success(`${t.title}: ${t.result(result.written)}`);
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
        <PageHeader heading={t.title} />
        <PageContent>
          {error ? <ErrorAlert text={error} /> : <p className="text-muted-foreground">{t.loading}</p>}
        </PageContent>
      </Page>
    );
  }

  const day = today();
  const stale = items.filter((item) => item.lastDay !== day).length;

  return (
    <Page>
      <PageHeader
        heading={t.title}
        text={t.intro}
        actions={
          <Button disabled={busy || !items.length} onClick={() => void refresh()}>
            {busy ? t.working : t.refresh}
          </Button>
        }
      />
      <PageContent className="space-y-6">
        {error && <ErrorAlert text={error} />}
        {progress && <p className="text-sm text-muted-foreground">{progress}</p>}
        {last && <ResultAlert result={last} />}

        {!items.length ? (
          <Alert>
            <AlertTitle>{t.noItemsTitle}</AlertTitle>
            <AlertDescription>{t.noItemsText}</AlertDescription>
          </Alert>
        ) : (
          <>
            <Card>
              <CardHeader>
                <CardTitle>{t.itemsTitle}</CardTitle>
                {stale > 0 && <CardDescription>{t.stale(stale)}</CardDescription>}
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t.colItem}</TableHead>
                      <TableHead className="text-right">{t.colPrice}</TableHead>
                      <TableHead className="text-right">{t.colDate}</TableHead>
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
                          {item.lastPrice !== undefined ? formatPrice(item.lastPrice, item.currency) : "—"}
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
            <p className="text-xs text-muted-foreground">{t.footer}</p>
          </>
        )}
      </PageContent>
    </Page>
  );
}

function ResultAlert({ result }: { result: RunResult }) {
  return (
    <Alert variant={result.errors.length ? "destructive" : "default"}>
      <AlertTitle>{t.result(result.written)}</AlertTitle>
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
      <AlertTitle>{t.error}</AlertTitle>
      <AlertDescription>{text}</AlertDescription>
    </Alert>
  );
}
