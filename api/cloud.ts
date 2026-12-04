import { cloudRequest } from "gloomberb/cloud";
import type { PowerBoard, PowerDetail, PowerFilter, PowerHistory } from "./power";
import type { CarbonBoard, CarbonHistory, EuropePowerBoard, EuropePowerHistory, GasStorageBoard, GasStorageHistory, GasStorageSeasonal } from "./europe-energy";

function queryPath(base: string, params: Record<string, unknown>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null) continue;
    sp.set(k, String(v));
  }
  const qs = sp.toString();
  return qs ? `${base}?${qs}` : base;
}
function timeoutInit(ms: number, signal?: AbortSignal): RequestInit {
  const timeout = AbortSignal.timeout(ms);
  return { signal: signal ? AbortSignal.any([signal, timeout]) : timeout };
}

export const powerApi = {
  getCloudPowerBoard: (query: PowerFilter = {}, signal?: AbortSignal) => cloudRequest<PowerBoard>(queryPath("/cloud/power/board", query as Record<string, unknown>), signal ? { signal } : undefined),
  getCloudPowerHistory: (query: PowerFilter = {}) => cloudRequest<PowerHistory>(queryPath("/cloud/power/history", query as Record<string, unknown>)),
  getCloudPowerProject: (id: string, query: Pick<PowerFilter, "offset" | "limit"> = {}, signal?: AbortSignal) => cloudRequest<PowerDetail>(queryPath(`/cloud/power/projects/${encodeURIComponent(id)}`, query as Record<string, unknown>), signal ? { signal } : undefined),
  getCloudEuropePower: () => cloudRequest<EuropePowerBoard>("/cloud/europe-energy/power", timeoutInit(30_000)),
  getCloudEuropePowerHistory: (code: string, from?: string | null) => cloudRequest<EuropePowerHistory>(queryPath(`/cloud/europe-energy/power/${encodeURIComponent(code)}/history`, { from: from || undefined }), timeoutInit(30_000)),
  getCloudEuropeCarbon: () => cloudRequest<CarbonBoard>("/cloud/europe-energy/carbon", timeoutInit(30_000)),
  getCloudEuropeCarbonHistory: (from?: string | null) => cloudRequest<CarbonHistory>(queryPath("/cloud/europe-energy/carbon/history", { from: from || undefined }), timeoutInit(30_000)),
  getCloudEuropeGas: () => cloudRequest<GasStorageBoard>("/cloud/europe-energy/gas", timeoutInit(30_000)),
  getCloudEuropeGasHistory: (code: string, from?: string | null) => cloudRequest<GasStorageHistory>(queryPath(`/cloud/europe-energy/gas/${encodeURIComponent(code)}/history`, { from: from || undefined }), timeoutInit(30_000)),
  getCloudEuropeGasSeasonal: (code: string) => cloudRequest<GasStorageSeasonal>(`/cloud/europe-energy/gas/${encodeURIComponent(code)}/seasonal`, timeoutInit(30_000)),
};
