import { expect, test } from "bun:test";
import powerPlugin from "./index";

test("exports POWER and EPWR templates and series", () => {
  expect(powerPlugin.id).toBe("power");
  expect(powerPlugin.panes?.map((p) => p.id)).toEqual(["power"]);
  expect(powerPlugin.paneTemplates?.map((t) => t.id)).toEqual(["power-pane", "power-prices-pane"]);
  expect((powerPlugin.series?.length ?? 0)).toBeGreaterThan(0);
});
