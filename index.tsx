import type { GloomPlugin, PaneTemplateInstanceConfig } from "gloomberb/types/plugin";
import { powerBoardCache, powerDetailCache, powerHistoryCache } from "./power/client";
import { powerHeadless } from "./power/headless";
import { PowerPane } from "./power/pane";
import { carbonHistoryCache, carbonPriceCache, powerPriceHistoryCache, powerPricesCache } from "./power/prices-client";
import { powerPricesHeadless } from "./power/prices-headless";
import { CARBON_SELECTION, CARBON_SERIES, DAY_AHEAD_SERIES, isCarbonQuery, POWER_PRICE_MARKETS, powerPriceMarket } from "./power/prices-model";
import { gasHistoryCache, gasSeasonalCache, gasStorageCache } from "./power/gas-client";
import { GAS_STORAGE_AREAS, GAS_STORAGE_SERIES, parseGasQuery } from "./power/gas-model";

const CACHES = [
  powerBoardCache, powerHistoryCache, powerDetailCache,
  powerPricesCache, powerPriceHistoryCache, carbonPriceCache, carbonHistoryCache,
  gasStorageCache, gasHistoryCache, gasSeasonalCache,
];

export const powerPlugin: GloomPlugin = {
  id: "power",
  name: "Power & Grid",
  version: "1.0.0",
  description: "Interconnection queues, European day-ahead power prices, EU carbon auctions, and gas storage.",
  homepage: "https://github.com/gloom-sh/gloom-power",
  toggleable: true,
  targets: ["cli", "tui", "desktop", "web"],
  hosts: [],
  series: [...DAY_AHEAD_SERIES, ...CARBON_SERIES, ...GAS_STORAGE_SERIES],
  setup(ctx) {
    for (const cache of CACHES) cache.attach(ctx.persistence);
  },
  dispose() {
    for (const cache of CACHES) cache.reset();
  },
  panes: [{
    id: "power",
    name: "Power & Grid",
    icon: "P",
    shareItem: { argument: true as const },
    component: PowerPane,
    defaultPosition: "right",
    defaultMode: "floating",
    identitySettings: ["tab", "symbol"],
    defaultFloatingSize: { width: 132, height: 34 },
    tableExport: true as const,
    headless: powerHeadless,
  }],
  paneTemplates: [
    {
      id: "power-pane",
      paneId: "power",
      label: "Power & Grid",
      description: "Pro: interconnection queues, historical MW and outcomes, datacenter loads, utility exposure and generation capacity, with primary evidence.",
      keywords: ["power", "electricity", "interconnection", "grid", "datacenter", "utility", "renewables", "storage", "capacity"],
      shortcut: { prefix: "POWER", argKind: "text", argOnlySelects: true, argPlaceholder: "ticker", argOptional: true },
      headless: powerHeadless,
      createInstance: (_context, options) => {
        const symbol = options?.symbol ?? options?.arg?.trim().toUpperCase() ?? "";
        return { placement: "floating", params: { symbol }, ...(symbol ? { title: `POWER ${symbol}` } : {}) };
      },
    },
    {
      id: "power-prices-pane",
      paneId: "power",
      label: "EU Power, Carbon & Gas",
      description: "Day-ahead power prices for 32 European markets in EUR/MWh, EU carbon allowance (EUA) auctions, and European gas storage.",
      keywords: ["day-ahead", "power price", "electricity price", "eur/mwh", "carbon", "eua", "eu ets", "gas storage", "agsi"],
      shortcut: {
        prefix: "EPWR",
        argKind: "text",
        argOnlySelects: true,
        argPlaceholder: "market",
        argOptional: true,
        argOptions: () => [
          { value: "EUA", label: "EU carbon allowance" },
          ...POWER_PRICE_MARKETS.map(({ code, name }) => ({ value: code, label: name })),
          ...GAS_STORAGE_AREAS.map(({ code, name }) => ({ value: code === "EU" ? "GAS" : `GAS ${code}`, label: `${name} gas storage` })),
        ],
      },
      headless: powerPricesHeadless,
      createInstance: (_context, options): PaneTemplateInstanceConfig => {
        const input = options?.arg?.trim();
        const gas = parseGasQuery(input);
        if (gas) return { placement: "floating", settings: { tab: "prices" }, params: { board: "gas", area: gas.area.code } };
        const market = powerPriceMarket(input);
        const carbon = isCarbonQuery(input);
        if (input && !market && !carbon) throw new Error("Use a market such as DE, FR, GB or Spain, EUA, or GAS for gas storage");
        return { placement: "floating", settings: { tab: "prices" }, ...(market || carbon ? { params: { market: market?.code ?? CARBON_SELECTION } } : {}) };
      },
    },
  ],
};

export default powerPlugin;
