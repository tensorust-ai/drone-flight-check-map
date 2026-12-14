export interface Tfr {
  notam_id: string;
  type?: string;
  description?: string;
  distance_nm: number;
  inside: boolean;
  active: boolean;
  floor_ft?: number | null;
  floor_ref?: string | null;
  ceiling_ft?: number | null;
  ceiling_ref?: string | null;
  effective_utc?: string | null;
  expires_utc?: string | null;
  area?: string | null;
  faa_url?: string;
}
export interface TfrCheck {
  lat: number;
  lon: number;
  radius_nm: number;
  verdict: "inside-active" | "inside-inactive" | "near" | "clear" | string;
  tfrs: Tfr[];
  checked?: string;
  not_checked?: string;
  note?: string;
}
export interface AirspaceHit { code: string; severity?: string; name?: string; detail?: string }

const UAS = "https://uas.tensorust.com";

export function validPoint(lat: unknown, lon: unknown, radius: unknown) {
  const la = Number(lat), lo = Number(lon), r = radius == null || radius === "" ? 30 : Number(radius);
  if (!Number.isFinite(la) || la < -90 || la > 90) return null;
  if (!Number.isFinite(lo) || lo < -180 || lo > 180) return null;
  if (!Number.isFinite(r) || r < 1 || r > 100) return null;
  return { lat: la, lon: lo, radius_nm: r };
}

/** Free TFR check at a point (no key). */
export async function tfrCheck(lat: number, lon: number, radius_nm: number): Promise<TfrCheck> {
  const r = await fetch(`${UAS}/api/mcp`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "tfr_check", arguments: { lat, lon, radius_nm } } }),
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  if (!r.ok) throw new Error(`TFR service answered ${r.status}`);
  const j = (await r.json()) as { result?: { content?: { text?: string }[]; isError?: boolean }; error?: { message?: string } };
  const text = j.result?.content?.[0]?.text;
  if (j.error || j.result?.isError || !text) throw new Error(j.error?.message || text || "TFR service returned no answer");
  const out = JSON.parse(text) as TfrCheck;
  // One TFR can have several areas; show each NOTAM once, keeping its closest area.
  const by = new Map<string, Tfr>();
  for (const t of out.tfrs ?? []) {
    const k = t.notam_id;
    const prev = by.get(k);
    if (!prev || t.distance_nm < prev.distance_nm || (t.inside && !prev.inside)) by.set(k, t);
  }
  out.tfrs = [...by.values()].sort((a, b) => Number(b.inside) - Number(a.inside) || a.distance_nm - b.distance_nm);
  return out;
}

/** Full airspace check at a point (UAS Pro key): controlled airspace, LAANC ceilings, special use, stadiums and more. */
export async function airspaceCheck(lat: number, lon: number, key: string, height_m = 120): Promise<AirspaceHit[]> {
  const r = await fetch(`${UAS}/api/v1/airspace/check`, {
    method: "POST",
    headers: { "content-type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ points: [{ lat, lon, height_m, t_ms: Date.now() }] }),
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  if (r.status === 401 || r.status === 403) throw new Error("The UAS Pro key was refused. Check UAS_PRO_KEY.");
  if (!r.ok) throw new Error(`Airspace service answered ${r.status}`);
  const j = (await r.json()) as { hits?: AirspaceHit[] };
  return j.hits ?? [];
}
