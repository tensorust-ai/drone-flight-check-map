import { test } from "node:test";
import assert from "node:assert/strict";
import { tfrCheck, validPoint } from "../lib/tfr.ts";

test("validPoint bounds", () => {
  assert.deepEqual(validPoint("38.9", "-77", undefined), { lat: 38.9, lon: -77, radius_nm: 30 });
  assert.equal(validPoint("91", "0", 10), null);
  assert.equal(validPoint("0", "0", 500), null);
});

test("tfrCheck keeps one row per NOTAM, inside first", async () => {
  const payload = { lat: 1, lon: 2, radius_nm: 30, verdict: "near", tfrs: [
    { notam_id: "6/1", distance_nm: 12, inside: false, active: true },
    { notam_id: "4/9", distance_nm: 0, inside: true, active: true, area: "A" },
    { notam_id: "4/9", distance_nm: 0, inside: true, active: true, area: "B" },
  ] };
  const orig = globalThis.fetch;
  globalThis.fetch = (async () => Response.json({ jsonrpc: "2.0", id: 1, result: { content: [{ type: "text", text: JSON.stringify(payload) }] } })) as typeof fetch;
  try {
    const r = await tfrCheck(1, 2, 30);
    assert.deepEqual(r.tfrs.map((t) => t.notam_id), ["4/9", "6/1"]);
  } finally {
    globalThis.fetch = orig;
  }
});
