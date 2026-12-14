import { airspaceCheck, tfrCheck, validPoint } from "@/lib/tfr";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/check?lat=38.8977&lon=-77.0365&radius_nm=30 */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const p = validPoint(q.get("lat"), q.get("lon"), q.get("radius_nm"));
  if (!p) return Response.json({ error: "lat (-90..90), lon (-180..180) and radius_nm (1..100) are required" }, { status: 400 });
  const key = process.env.UAS_PRO_KEY;
  try {
    const [tfr, airspace] = await Promise.all([
      tfrCheck(p.lat, p.lon, p.radius_nm),
      key ? airspaceCheck(p.lat, p.lon, key).catch((e: Error) => ({ error: e.message })) : Promise.resolve(null),
    ]);
    return Response.json({ ...tfr, airspace, pro: !!key });
  } catch (e) {
    // No verdict when the check did not run: never show "clear" on a failure.
    return Response.json({ error: (e as Error).message, verdict: null }, { status: 502 });
  }
}
