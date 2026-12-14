"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as LMap, Marker, Circle } from "leaflet";
import type { AirspaceHit, TfrCheck } from "@/lib/tfr";

type Result = TfrCheck & { airspace: AirspaceHit[] | { error: string } | null; pro: boolean };

const VERDICT: Record<string, [string, string]> = {
  "inside-active": ["bad", "Inside an active TFR"],
  "inside-inactive": ["warn", "Inside a TFR that is not active now"],
  near: ["warn", "TFRs nearby"],
  clear: ["ok", "No TFRs in range"],
};
const NM = 1852;
const alt = (ft?: number | null, ref?: string | null) => (ft == null ? "?" : ft === 0 ? "surface" : `${ft.toLocaleString()} ft ${ref ?? ""}`.trim());

export default function FlightCheck({ pro, upgradeUrl }: { pro: boolean; upgradeUrl: string }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<LMap | null>(null);
  const marker = useRef<Marker | null>(null);
  const circle = useRef<Circle | null>(null);
  const [point, setPoint] = useState<{ lat: number; lon: number } | null>(null);
  const [radius, setRadius] = useState(10);
  const [res, setRes] = useState<Result | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    import("leaflet").then((L) => {
      if (cancelled || !el.current || map.current) return;
      const m = L.map(el.current).setView([39.5, -98.35], 4);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "© OpenStreetMap contributors" }).addTo(m);
      m.on("click", (e) => setPoint({ lat: +e.latlng.lat.toFixed(5), lon: +e.latlng.lng.toFixed(5) }));
      map.current = m;
    });
    return () => { cancelled = true; map.current?.remove(); map.current = null; };
  }, []);

  useEffect(() => {
    if (!point || !map.current) return;
    import("leaflet").then((L) => {
      const m = map.current!;
      const ll: [number, number] = [point.lat, point.lon];
      marker.current?.remove(); circle.current?.remove();
      marker.current = L.circleMarker(ll, { radius: 7, color: "#7cc4ff", fillOpacity: 1 }).addTo(m) as unknown as Marker;
      circle.current = L.circle(ll, { radius: radius * NM, color: "#7cc4ff", weight: 1, fillOpacity: 0.06 }).addTo(m);
      m.fitBounds(circle.current.getBounds(), { maxZoom: 12 });
    });
    check(point.lat, point.lon, radius);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [point, radius]);

  async function check(lat: number, lon: number, r: number) {
    setBusy(true); setErr(""); setRes(null);
    try {
      const resp = await fetch(`/api/check?lat=${lat}&lon=${lon}&radius_nm=${r}`);
      const j = await resp.json();
      if (!resp.ok) throw new Error(j.error || `HTTP ${resp.status}`);
      setRes(j);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function locate() {
    navigator.geolocation?.getCurrentPosition(
      (p) => setPoint({ lat: +p.coords.latitude.toFixed(5), lon: +p.coords.longitude.toFixed(5) }),
      () => setErr("Location unavailable. Click the map instead."),
    );
  }

  const v = res ? VERDICT[res.verdict] ?? ["warn", res.verdict] : null;
  const airspace = res?.airspace;

  return (
    <>
      <div className="row" style={{ marginBottom: 10 }}>
        <button className="alt" onClick={locate}>Use my location</button>
        <label className="mut small">
          Radius{" "}
          <select value={radius} onChange={(e) => setRadius(Number(e.target.value))}>
            {[3, 5, 10, 30, 50].map((r) => <option key={r} value={r}>{r} nm</option>)}
          </select>
        </label>
        {point && <span className="mut small">{point.lat}, {point.lon}</span>}
        {busy && <span className="mut small">Checking...</span>}
      </div>
      <div ref={el} style={{ height: 420, borderRadius: 10, border: "1px solid var(--line)" }} />
      {err && <p className="err">{err}</p>}

      {res && v && (
        <div className="card" style={{ marginTop: 16 }}>
          <div className="row"><span className={`badge ${v[0]}`}>{v[1]}</span><span className="mut small">within {res.radius_nm} nm</span></div>
          {res.tfrs.length > 0 && (
            <table style={{ marginTop: 10 }}>
              <thead><tr><th>TFR</th><th>Type</th><th className="num">Distance</th><th>Altitudes</th><th>Times (UTC)</th><th /></tr></thead>
              <tbody>
                {res.tfrs.map((t) => (
                  <tr key={t.notam_id}>
                    <td>{t.notam_id}<div className="mut small">{t.description}</div></td>
                    <td>{t.type}{t.active ? "" : <div className="mut small">not active now</div>}</td>
                    <td className="num">{t.inside ? "inside" : `${t.distance_nm} nm`}</td>
                    <td>{alt(t.floor_ft, t.floor_ref)} to {alt(t.ceiling_ft, t.ceiling_ref)}</td>
                    <td className="small">{t.effective_utc ?? "in effect"} to {t.expires_utc ?? "until further notice"}</td>
                    <td>{t.faa_url && <a href={t.faa_url} target="_blank" rel="noreferrer">notice</a>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p className="mut small">{res.note ?? "Not for navigation."}</p>

          {res.pro && airspace && (
            <>
              <h2>Airspace (UAS Pro)</h2>
              {"error" in airspace ? <p className="err">{airspace.error}</p> : airspace.length === 0 ? <p>No airspace restrictions at this point.</p> : (
                <ul>{airspace.map((h, i) => <li key={i}><b>{h.name ?? h.code}</b> <span className="mut small">{h.code}</span> {h.detail}</li>)}</ul>
              )}
            </>
          )}
        </div>
      )}

      {!pro && (
        <div className="card upsell">
          <h2 style={{ marginTop: 0 }}>TFRs are only part of the answer</h2>
          <p className="mut">
            This map checks Temporary Flight Restrictions. UAS Pro adds controlled airspace and LAANC ceilings, special use and
            national defense airspace, stadium restrictions, whole flight tracks, Remote ID spoof detection and Part 89 compliance
            reports. Set <code>UAS_PRO_KEY</code> and this map adds the airspace check to every click.
          </p>
          <a className="btn" href={upgradeUrl}>See UAS Pro</a>
        </div>
      )}
    </>
  );
}
