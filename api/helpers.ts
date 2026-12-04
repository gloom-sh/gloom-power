import type { HeadlessPaneColumn } from "gloomberb/types/plugin";
import { MISSING_VALUE } from "gloomberb/utils";

export const isText = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;
export const isHttpsUrl = (value: unknown): value is string => typeof value === "string" && /^https:\/\//i.test(value);
type CellFormat = NonNullable<HeadlessPaneColumn["format"]>;
type UnaryCellFormat = (value: unknown) => string;
export const numCell = (format: (value: number) => string, fallback = MISSING_VALUE): UnaryCellFormat =>
  (value) => (typeof value === "number" && Number.isFinite(value) ? format(value) : fallback);
export const textCell = (fallback = MISSING_VALUE): UnaryCellFormat =>
  (value) => (typeof value === "string" && value ? value : fallback);
export function numCol(key: string, header: string, format?: CellFormat, extra?: Omit<HeadlessPaneColumn, "key" | "header" | "align" | "format">): HeadlessPaneColumn {
  return { key, header, align: "right", ...(format ? { format } : {}), ...extra };
}
