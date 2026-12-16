# Changelog

All notable changes to this addon are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.0.0/) and the project follows
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.2.0] - 2026-12-16

### Changed

- Addon page laid out the same way in both addons: header with title, short subtitle and actions;
  the table on its own; last refresh and other details under the table.
- Positions show logo, symbol and name, and open the holding in Wealthfolio when clicked, instead of
  an external Steam link that did not open. The table also shows the quantity.
- The time of the last refresh is saved and shown under the table.

## [1.1.0] - 2026-12-15

### Added

- Polish README (`README.pl.md`), shipped in the zip together with the licence.

### Changed

- Translations moved to `src/locales/*.json`. The language now follows Wealthfolio's setting
  instead of the system language, without a restart. Wealthfolio has no Polish interface yet, so
  the addon shows English until it does.
- README rewritten: setup, permissions, troubleshooting, development.

## [1.0.0] - 2026-12-15

### Added

- Refresh button that reads today's Steam Community Market price (24-hour median, or the lowest
  listing) of every item on accounts named “Steam” or “CS2” and saves it as a manual quote.
- Prices in the asset's currency, for 23 Steam wallet currencies.
- Addon page listing each item with its latest price and price date.
- English and Polish interface.

[Unreleased]: https://github.com/dsyncerek/wealthfolio-cs2-steam-prices/compare/v1.2.0...HEAD
[1.2.0]: https://github.com/dsyncerek/wealthfolio-cs2-steam-prices/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/dsyncerek/wealthfolio-cs2-steam-prices/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/dsyncerek/wealthfolio-cs2-steam-prices/releases/tag/v1.0.0
