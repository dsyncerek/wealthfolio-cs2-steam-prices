# CS2 Steam Prices — Wealthfolio addon

Keeps the value of your Counter-Strike 2 cases, stickers and skins up to date in
[Wealthfolio](https://wealthfolio.app). With one click the addon reads today's price of every item
from the Steam Community Market and stores it as a manual quote, so the item shows up in your net
worth, charts and performance like any other holding.

_Polski opis poniżej._

## How it works

- **Finds your items** on active accounts whose name contains **“Steam”** or **“CS2”**
  (case-insensitive). Each position is one item.
- **On demand only.** Nothing runs in the background. Open _CS2 prices_ in the sidebar and click
  **Refresh today's prices**.
- **Reads today's price** from Steam's `priceoverview` (the 24-hour median, or the lowest listing
  when there were no sales), in the asset's currency.
- **Saves it as a `MANUAL` quote** for today, in the same format Wealthfolio uses when you enter a
  price by hand. Clicking again on the same day overwrites today's quote.

The price is the market price as shown on Steam, **before** the 15% market fee (5% Steam + 10%
CS2). What you would receive after selling is about price / 1.15.

The page lists every item with its latest price and the date of that price; items without a price
for today are greyed out.

## Setting up your items

1. Create an account named e.g. `Steam` or `CS2 inventory`.
2. Add each item as a holding on it (for example with a holdings snapshot), with:
   - **name** = the item's exact market name (`market_hash_name`), the part after `/730/` in its
     Steam Market link, decoded: `Chroma 2 Case`, `Sticker | Titan (Foil) | Katowice 2015`,
     `AK-47 | Redline (Field-Tested)`;
   - **currency** = one supported by the Steam wallet: USD, EUR, GBP, PLN, CHF, RUB, BRL, JPY, NOK,
     SGD, KRW, TRY, CAD, AUD, NZD, CNY, INR, ZAR, HKD, AED, ILS, KZT, UYU;
   - **manual pricing**, so Wealthfolio does not try to fetch the price from another provider.

## Limitations

- **No price history.** Steam serves daily history (`pricehistory`) only to signed-in users, and
  Wealthfolio does not pass cookies from addon requests. Only days on which you click _Refresh_
  get a quote; Wealthfolio carries the last quote forward in between.
- **Rate limit.** Steam allows about 20 market requests a minute, so the addon waits ~3.5 s between
  items (about a minute for 20 items) and backs off when Steam answers “too many requests”.
- Steam prices for thin markets can jump; a large inventory would not sell at the median price.

This addon is not affiliated with Valve or Steam.

## Install

Download the zip from the [releases](https://github.com/dsyncerek/wealthfolio-cs2-steam-prices/releases)
and install it in Wealthfolio under _Settings → Addons_. Wealthfolio 3.13 or newer is required.
When installing, approve the permissions (accounts, holdings, quotes) and network access to
`steamcommunity.com`.

## Develop

```bash
pnpm install
pnpm test        # unit tests (price parsing)
pnpm type-check
pnpm format      # Prettier (CI runs format:check)
pnpm bundle      # dist/<name>-<version>.zip
pnpm dev:server  # live reload into a running Wealthfolio (see the Wealthfolio addon docs)
```

---

## Po polsku

Dodatek do Wealthfolio, który na żądanie zapisuje dzisiejsze ceny przedmiotów z CS2 (skrzynki,
naklejki, skórki) z rynku Steam jako kursy ręczne (MANUAL).

- Przedmioty to pozycje na aktywnych kontach, których nazwa zawiera „Steam” albo „CS2”.
- Nazwa aktywa musi być dokładnie nazwą przedmiotu na rynku Steam (`market_hash_name`), np.
  `Chroma 2 Case`; waluta aktywa — jedna z obsługiwanych przez portfel Steam (m.in. PLN, EUR, USD).
- Nic nie dzieje się samo: na stronie _Ceny CS2_ przycisk **Odśwież dzisiejsze ceny** pobiera
  medianę z ostatnich 24 h (albo najniższą ofertę) i zapisuje ją jako dzisiejszy kurs.
- Cena jest taka jak na Steam, przed prowizją 15% (sprzedający dostaje ok. cena / 1,15).
- Historii cen dodatek nie pobiera: Steam udostępnia ją tylko zalogowanym, a Wealthfolio nie
  przekazuje ciasteczek z dodatków. Kurs mają tylko dni, w które klikniesz przycisk.
- Interfejs jest po polsku, gdy aplikacja działa po polsku, w innym przypadku po angielsku.

## License

MIT
