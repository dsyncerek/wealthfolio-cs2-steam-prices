/** UI texts: Polish when the app runs in Polish, English otherwise. */
export type Lang = "en" | "pl";

export const lang: Lang =
  typeof navigator !== "undefined" && navigator.language?.toLowerCase().startsWith("pl") ? "pl" : "en";

const en = {
  title: "CS2 prices",
  intro:
    "Steam Community Market prices, as shown on Steam (before the market fee), saved as manual (MANUAL) quotes. Nothing is fetched on its own — only when you click the button.",
  refresh: "Refresh today's prices",
  working: "Working…",
  loading: "Loading…",
  error: "Error",
  noItemsTitle: "No items",
  noItemsText:
    "The addon looks for positions on active accounts whose name contains “Steam” or “CS2”. The asset name must be the item's exact name on the Steam market (market_hash_name), e.g. “Chroma 2 Case”.",
  itemsTitle: "Items",
  stale: (n: number) => `Without today's price: ${n}`,
  colItem: "Item",
  colPrice: "Price",
  colDate: "Price date",
  footer:
    "Only today's price is saved. Steam serves price history only to signed-in users, which an addon cannot do, so a day without a refresh stays without a quote.",
  result: (n: number) => `Quotes saved: ${n}`,
  waiting: (s: number) => `Steam: too many requests, waiting ${s} s…`,
  unsupportedCurrency: (c: string) => `Steam has no prices in ${c}`,
  noPrice: "Steam returned no price (no sales or listings)",
};

const pl: typeof en = {
  title: "Ceny CS2",
  intro:
    "Ceny z rynku Steam, tak jak na Steam (bez odliczania prowizji), zapisywane jako kurs ręczny (MANUAL). Nic nie pobiera się samo — tylko po kliknięciu przycisku.",
  refresh: "Odśwież dzisiejsze ceny",
  working: "Trwa…",
  loading: "Wczytywanie…",
  error: "Błąd",
  noItemsTitle: "Brak przedmiotów",
  noItemsText:
    "Dodatek szuka pozycji na aktywnych kontach, których nazwa zawiera „Steam” albo „CS2”. Nazwa aktywa musi być dokładnie nazwą przedmiotu na rynku Steam (market_hash_name), np. „Chroma 2 Case”.",
  itemsTitle: "Przedmioty",
  stale: (n: number) => `Bez dzisiejszej ceny: ${n}`,
  colItem: "Przedmiot",
  colPrice: "Cena",
  colDate: "Data ceny",
  footer:
    "Zapisywana jest tylko dzisiejsza cena. Historię cen Steam udostępnia tylko zalogowanym, a dodatek nie może się zalogować, więc dzień bez odświeżenia zostaje bez kursu.",
  result: (n: number) => `Zapisano kursów: ${n}`,
  waiting: (s: number) => `Steam: za dużo zapytań, czekam ${s} s…`,
  unsupportedCurrency: (c: string) => `Steam nie podaje cen w ${c}`,
  noPrice: "Steam nie podał ceny (brak sprzedaży i ofert)",
};

export const t = lang === "pl" ? pl : en;
