// Apple Health sync: an iPhone Shortcut posts the day's totals here with the client's personal key.
// POST JSON { key?, date?, steps?, active?, exercise?, sleep? }  (key may also come as x-health-key or Authorization: Bearer)
// or { key?, days: [ {date, steps, active, exercise, sleep}, ... ] }
import { createClient } from "npm:@supabase/supabase-js@2";

const SB = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, x-health-key, authorization", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const out = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json; charset=utf-8" } });

const sha = async (s: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))).map((b) => b.toString(16).padStart(2, "0")).join("");
const ilDay = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem" }).format(d);

// Shortcuts may send numbers as text: "8,123", "8123.0", "512 kcal", "7:12", "7 hr 12 min", "7 שע׳ 12 דק׳", or seconds
function num(v: unknown): number | null {
  if (v == null || v === "") return null;
  if (typeof v === "number") return isFinite(v) ? v : null;
  if (Array.isArray(v)) { const xs = v.map(num).filter((x): x is number => x != null); return xs.length ? xs.reduce((a, b) => a + b, 0) : null; }
  const s = String(v).replace(/[\u200e\u200f]/g, "").replace(/(\d),(\d{3})(?!\d)/g, "$1$2").replace(/,/g, ".");
  const m = s.match(/-?\d+(\.\d+)?/);
  return m ? +m[0] : null;
}
function minutes(v: unknown): number | null {
  if (v == null || v === "") return null;
  if (typeof v === "string") {
    const s = v.replace(/[\u200e\u200f]/g, "");
    const hm = s.match(/(\d+):(\d{1,2})(?::(\d{1,2}))?/);
    if (hm) return +hm[1] * 60 + +hm[2] + (hm[3] ? +hm[3] / 60 : 0);
    const ns = s.match(/\d+(\.\d+)?/g);
    if (ns && ns.length >= 2) return +ns[0] * 60 + +ns[1]; // "7 hr 12 min"
  }
  const n = num(v);
  if (n == null) return null;
  if (n > 1440) return n / 60;     // seconds
  if (n <= 24) return n * 60;      // hours
  return n;                        // minutes
}
const clamp = (n: number | null, max: number) => (n == null || n < 0 ? null : Math.min(max, Math.round(n)));

function dayOf(v: unknown): string | null {
  const today = ilDay(), yest = ilDay(new Date(Date.now() - 864e5));
  if (v == null || v === "") return today;
  const s = String(v).trim();
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  let d = m ? `${m[1]}-${m[2]}-${m[3]}` : null;
  if (!d) { m = s.match(/^(\d{1,2})[./](\d{1,2})[./](\d{2,4})/); if (m) d = `${m[3].length === 2 ? "20" + m[3] : m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`; }
  if (!d) { const t = Date.parse(s); if (!isNaN(t)) d = ilDay(new Date(t)); }
  return d === today || d === yest ? d : null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return out(405, { ok: false, message: "POST only" });
  let body: any = {};
  try {
    const t = await req.text();
    if (t.length > 20000) return out(413, { ok: false, message: "too big" });
    body = t ? JSON.parse(t) : {};
  } catch { return out(400, { ok: false, message: "בקשה לא תקינה (JSON)" }); }
  const key = String(req.headers.get("x-health-key") || (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "") || body.key || "").trim();
  if (!/^hk_[0-9a-f]{48}$/.test(key)) return out(401, { ok: false, message: "מפתח חסר או לא תקין. העתיקו מפתח חדש מהאפליקציה." });
  const { data: hk } = await SB.from("health_keys").select("client_id").eq("key_hash", await sha(key)).maybeSingle();
  if (!hk) return out(401, { ok: false, message: "המפתח לא מוכר. ייתכן שנוצר מפתח חדש באפליקציה." });

  const items = Array.isArray(body.days) ? body.days.slice(0, 3) : [body];
  const saved: string[] = [];
  for (const it of items) {
    const day = dayOf(it.date ?? it.day);
    if (!day) continue;
    const row = {
      steps: clamp(num(it.steps), 100000),
      active_kcal: clamp(num(it.active ?? it.active_kcal), 6000),
      exercise_min: clamp(num(it.exercise ?? it.exercise_min), 1440),
      sleep_min: clamp(minutes(it.sleep ?? it.sleep_min), 1440),
    };
    if (Object.values(row).every((v) => v == null)) continue;
    // keep the larger value: today's totals only grow, and a partial read never lowers them
    const { data: old } = await SB.from("health_days").select("steps,active_kcal,exercise_min,sleep_min").eq("client_id", hk.client_id).eq("day", day).maybeSingle();
    const mx = (a: number | null, b: number | null) => (a == null ? b : b == null ? a : Math.max(a, b));
    const merged = {
      client_id: hk.client_id, day, synced_at: new Date().toISOString(),
      steps: mx(row.steps, old?.steps ?? null), active_kcal: mx(row.active_kcal, old?.active_kcal ?? null),
      exercise_min: mx(row.exercise_min, old?.exercise_min ?? null), sleep_min: mx(row.sleep_min, old?.sleep_min ?? null),
    };
    const { error } = await SB.from("health_days").upsert(merged, { onConflict: "client_id,day" });
    if (error) return out(500, { ok: false, message: "שגיאה בשמירה" });
    saved.push(`${day}: ${merged.steps ?? 0} צעדים, ${merged.active_kcal ?? 0} קק״ל פעילות, ${merged.exercise_min ?? 0} דק׳ אימון, ${merged.sleep_min ? (merged.sleep_min / 60).toFixed(1) : 0} שעות שינה`);
  }
  await SB.from("health_keys").update({ last_used_at: new Date().toISOString() }).eq("client_id", hk.client_id);
  if (!saved.length) return out(400, { ok: false, message: "לא התקבלו נתונים להיום או לאתמול." });
  return out(200, { ok: true, message: "נשמר ✓ " + saved.join(" | ") });
});
