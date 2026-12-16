# CS2 Steam Prices for Wealthfolio

[![CI](https://github.com/dsyncerek/wealthfolio-cs2-steam-prices/actions/workflows/ci.yml/badge.svg)](https://github.com/dsyncerek/wealthfolio-cs2-steam-prices/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/dsyncerek/wealthfolio-cs2-steam-prices)](https://github.com/dsyncerek/wealthfolio-cs2-steam-prices/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Wealthfolio 3.13+](https://img.shields.io/badge/Wealthfolio-3.13%2B-informational)

Keeps the value of your Counter-Strike 2 cases, stickers and skins up to date in
[Wealthfolio](https://wealthfolio.app). With one click the addon reads today's price of every item
from the Steam Community Market and saves it as a manual quote, so your items count in net worth,
charts and performance like any other holding.

🇵🇱 [Polska wersja](README.pl.md)

## Features

- **One-click refresh** of today's price for every item.
- **Steam market price**: the 24-hour median, or the lowest listing when nothing sold.
- **In the asset's currency**: any of the 23 Steam wallet currencies (USD, EUR, PLN, GBP, …).
- **Saved as a manual quote**, the same as a price you enter by hand.
- **Addon page** with each item, its latest price and the date of that price.
- **English and Polish** interface.

## Requirements

- Wealthfolio **3.13** or newer.
- An account whose name contains **“Steam”** or **“CS2”** that holds your items (see below).

## Installation

1. Download `wealthfolio-cs2-steam-prices-addon-<version>.zip` from the
   [latest release](https://github.com/dsyncerek/wealthfolio-cs2-steam-prices/releases/latest).
2. In Wealthfolio, open **Settings → Addons** and install the zip file.
3. Approve the permissions and network access to `steamcommunity.com` (see
   [Permissions and privacy](#permissions-and-privacy)).

To update the addon, install the zip of a newer release the same way.

## Setting up your items

1. Create an account named e.g. `Steam` or `CS2 inventory` (the name must contain “Steam” or
   “CS2”, in any case).
2. Add each item as a holding on it, for example with a holdings snapshot, with:
   - **name** = the item's exact market name (`market_hash_name`): the end of its Steam Market link
     after `/730/`, decoded.

     | Steam Market link ends with                     | Asset name                                 |
     | ----------------------------------------------- | ------------------------------------------ |
     | `/730/Chroma%202%20Case`                        | `Chroma 2 Case`                            |
     | `/730/Sticker%20%7C%20Titan%20(Foil)%20%7C%20…` | `Sticker \| Titan (Foil) \| Katowice 2015` |
     | `/730/AK-47%20%7C%20Redline%20(Field-Tested)`   | `AK-47 \| Redline (Field-Tested)`          |

   - **currency** = a Steam wallet currency: USD, EUR, GBP, PLN, CHF, RUB, BRL, JPY, NOK, SGD,
     KRW, TRY, CAD, AUD, NZD, CNY, INR, ZAR, HKD, AED, ILS, KZT, UYU;
   - **manual pricing**, so Wealthfolio does not look for the price elsewhere.

Each position is one item; the same item on several accounts gets one price.

## Using the addon

Nothing runs in the background. Open **CS2 prices** in the sidebar and click **Refresh today's
prices**. The addon goes through the items one by one (about a minute for 20 items, see
[Limitations](#limitations)) and saves today's price of each. Clicking again on the same day
overwrites today's quote.

The page lists every item (click it to open the holding in Wealthfolio) with its quantity, latest
price and the date of that price; dates other than today are greyed out. Errors (e.g. an
unsupported currency or a misspelled name) are listed after the refresh, and the time of the last
refresh is shown under the table.

## How the price is calculated

The addon reads Steam's `priceoverview` for the item in the asset's currency and takes the median
price of the last 24 hours, or the lowest listing when there were no sales.

The price is the market price as shown on Steam, **before** the 15% market fee (5% Steam + 10%
CS2). What you would receive after selling is about price / 1.15.

## Permissions and privacy

| Permission                         | Used for                                          |
| ---------------------------------- | ------------------------------------------------- |
| Accounts: read                     | find accounts named “Steam” or “CS2”              |
| Portfolio: holdings                | read the items held on those accounts             |
| Quotes: read and write             | show the latest manual price and save today's one |
| Network: `steamcommunity.com` only | read today's prices from the Steam market         |

The addon sends nothing about your portfolio anywhere: each request to Steam contains only an
item name and a currency. It does not use your Steam account or cookies.

## Language

The interface follows Wealthfolio's language setting. The addon is translated into English and
Polish; other languages fall back to English. Wealthfolio has no Polish interface yet, so for now
the addon shows English, and switches to Polish once Wealthfolio offers it.

## Limitations

- **No price history.** Steam serves daily history (`pricehistory`) only to signed-in users, and
  Wealthfolio does not pass cookies from addon requests. Only days on which you click _Refresh_
  get a quote; Wealthfolio carries the last quote forward in between.
- **Rate limit.** Steam allows about 20 market requests a minute, so the addon waits ~3.5 s between
  items and backs off when Steam answers “too many requests”.
- Prices of thin markets can jump, and a large inventory would not sell at the median price.

## Troubleshooting

| Message                      | What to do                                                      |
| ---------------------------- | --------------------------------------------------------------- |
| _No items_                   | Check the account name contains “Steam” or “CS2” and is active. |
| _Steam has no prices in XXX_ | Change the asset currency to a Steam wallet currency.           |
| _Steam returned no price_    | Check the asset name against the Steam Market link.             |
| _Steam: too many requests_   | Nothing: the addon waits and retries. Try later if it persists. |

## Development

```bash
pnpm install
pnpm test          # unit tests (price parsing, translations)
pnpm type-check
pnpm format        # Prettier (CI runs format:check)
pnpm bundle        # dist/<name>-<version>.zip
pnpm dev:server    # live reload into a running Wealthfolio (see the Wealthfolio addon docs)
```

```
src/
  addon.tsx          entry point: route and sidebar item
  pages/SteamPage.tsx
  lib/steam.ts       Steam market client and price parsing
  lib/sync.ts        scanning items and writing quotes
  lib/i18n.ts        translations and formatting
  locales/           en.json, pl.json
```

**Translations** live in `src/locales/<language>.json`. To add a language, copy `en.json`,
translate it and add it to `bundles` in `src/lib/i18n.ts`. A test checks that every language has
the same keys and placeholders as English.

### Releasing

1. Bump `version` in `package.json` and `manifest.json`.
2. Move the _Unreleased_ entries in `CHANGELOG.md` under the new version.
3. Push a tag `vX.Y.Z`. GitHub Actions checks the versions, runs the tests, builds the zip and
   publishes the release with the changelog section as notes.

## Disclaimer

This addon is not affiliated with Valve or Steam. Prices are read for tracking purposes. Not
investment advice.

## License

[MIT](LICENSE)
