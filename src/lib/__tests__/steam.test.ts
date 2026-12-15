import { describe, expect, it } from "vitest";
import { parseMoney, roundPrice } from "../steam";

describe("parseMoney", () => {
  // Formats returned by Steam priceoverview for the currencies in STEAM_CURRENCIES.
  it.each([
    ["3,30zł", 3.3],
    ["1 234,56 zł", 1234.56],
    ["$3.77", 3.77],
    ["$1,234.56", 1234.56],
    ["£2.93", 2.93],
    ["3,50€", 3.5],
    ["1.234,56€", 1234.56],
    ["12,--€", 12],
    ["CDN$ 5.43", 5.43],
    ["313,23 руб.", 313.23],
    ["192,84 TL", 192.84],
    ["R$ 21,73", 21.73],
    ["¥ 608.96", 608.96],
    ["37,75 kr", 37.75],
    ["₩ 4,985.85", 4985.85],
    ["13.83 AED", 13.83],
    ["1 771,60₸", 1771.6],
    ["$U156,39", 156.39],
  ])("%s", (text, value) => expect(parseMoney(text)).toBe(value));

  it("rejects text without digits", () => expect(() => parseMoney("--")).toThrow());
});

describe("roundPrice", () => {
  it("rounds to two decimals without removing the fee", () => expect(roundPrice(3.304)).toBe(3.3));
});
