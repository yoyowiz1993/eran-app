// Muse connector for "מתחזקים עם ערן פלג" — an MCP server (Streamable HTTP, JSON responses).
// Muse calls it with Eran's API key; every action is checked and saved here, never by Muse directly.
import { createClient } from "jsr:@supabase/supabase-js@2";

const SB = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});
const SERVER = { name: "mitchazkim", title: "מתחזקים עם ערן פלג", version: "1.1.0" };
const VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"];
const MAX_PHOTO = 6 * 1024 * 1024;

const json = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", ...extra },
  });

// ---------- helpers ----------
const todayIL = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jerusalem" });
const isDate = (s: unknown) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s));
function dayOf(d: unknown): string {
  if (d === undefined || d === null || d === "") return todayIL();
  if (!isDate(d)) throw new UserError("date must be YYYY-MM-DD");
  const t = todayIL();
  if ((d as string) > t) throw new UserError("date is in the future");
  const min = new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10);
  if ((d as string) < min) throw new UserError("date is more than 60 days ago");
  return d as string;
}
const num = (v: unknown, lo: number, hi: number, name: string, opt = false): number | null => {
  if (v === undefined || v === null || v === "") {
    if (opt) return null;
    throw new UserError(`${name} is required`);
  }
  const n = typeof v === "string" ? parseFloat(v.replace(",", ".")) : Number(v);
  if (!isFinite(n) || n < lo || n > hi) throw new UserError(`${name} must be between ${lo} and ${hi}`);
  return n;
};
const str = (v: unknown, max: number, name: string, opt = false): string | null => {
  if (v === undefined || v === null || String(v).trim() === "") {
    if (opt) return null;
    throw new UserError(`${name} is required`);
  }
  const s = String(v).trim();
  if (s.length > max) throw new UserError(`${name} is too long (max ${max})`);
  return s;
};
const normPhone = (p: string) => p.replace(/[^0-9]/g, "").replace(/^972/, "").replace(/^0/, "");
const norm = (s: string) => s.toLowerCase().replace(/[\s·\-_|×x]+/g, " ").replace(/[^\p{L}\p{N} ]/gu, "").trim();
class UserError extends Error {}

async function sha256(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

async function auth(req: Request) {
  const h = req.headers.get("authorization") || "";
  const key = (h.match(/^Bearer\s+(.+)$/i)?.[1] || req.headers.get("x-api-key") || "").trim();
  if (!/^mtz_[0-9a-f]{48}$/.test(key)) return null;
  const { data } = await SB.from("api_keys").select("id,trainer_id,revoked_at").eq("key_hash", await sha256(key)).maybeSingle();
  if (!data || data.revoked_at) return null;
  const { data: p } = await SB.from("profiles").select("role").eq("id", data.trainer_id).maybeSingle();
  if (!p || p.role !== "trainer") return null;
  SB.from("api_keys").update({ last_used_at: new Date().toISOString() }).eq("id", data.id).then(() => {});
  return data.trainer_id as string;
}

type Client = { id: string; name: string; wa_phone: string | null; wa_group: string | null; wa_only: boolean; questionnaire: any; approved_at: string | null; plans: any; targets: any };
async function allClients(): Promise<Client[]> {
  const { data, error } = await SB.from("clients").select("id,name,wa_phone,wa_group,wa_only,questionnaire,approved_at,plans,targets").order("name");
  if (error) throw error;
  return data as Client[];
}
// "client" can be the app id, a WhatsApp number, the WhatsApp group name, or the client's name
async function resolveClient(ref: unknown): Promise<Client> {
  const r = str(ref, 120, "client")!;
  const cs = await allClients();
  let hit = cs.filter((c) => c.id === r);
  if (!hit.length && /^[+\d][\d\s\-()]{6,}$/.test(r)) hit = cs.filter((c) => c.wa_phone && normPhone(c.wa_phone) === normPhone(r));
  if (!hit.length) hit = cs.filter((c) => c.wa_group && norm(c.wa_group) === norm(r));
  if (!hit.length) hit = cs.filter((c) => norm(c.name) === norm(r));
  if (!hit.length) hit = cs.filter((c) => norm(c.name).split(" ")[0] === norm(r) || norm(c.name).includes(norm(r)));
  if (hit.length === 1) return hit[0];
  if (!hit.length) throw new UserError(`no client matches "${r}". Call list_clients and pass the client id.`);
  throw new UserError(`"${r}" matches ${hit.length} clients: ${hit.map((c) => `${c.name} (${c.id})`).join(", ")}. Pass the client id.`);
}

async function existing(ref: string | null) {
  if (!ref) return null;
  const { data } = await SB.from("ext_logs").select("*").eq("source", "muse").eq("source_ref", ref).maybeSingle();
  return data;
}
async function addLog(row: Record<string, unknown>) {
  const { data, error } = await SB.from("ext_logs").insert(row).select().single();
  if (error) {
    if (error.code === "23505") return await existing(row.source_ref as string);
    throw error;
  }
  return data;
}
async function notify(clientId: string, logId: string, text: string) {
  await SB.from("notifications").insert({ client_id: clientId, type: "muse", ref: logId, text: text.slice(0, 300) });
}
const done = (msg: string, extra: Record<string, unknown> = {}) => ({ ok: true, message: msg, ...extra });

async function savePhoto(clientId: string, a: any): Promise<string | null> {
  let bytes: Uint8Array | null = null, mime = "image/jpeg";
  if (a.photo_base64) {
    const raw = String(a.photo_base64).replace(/^data:([^;]+);base64,/, (_m, t) => ((mime = t), ""));
    if (raw.length > MAX_PHOTO * 1.4) throw new UserError("photo is too big (max 6MB)");
    bytes = Uint8Array.from(atob(raw), (c) => c.charCodeAt(0));
    if (a.photo_mime) mime = String(a.photo_mime);
  } else if (a.photo_url) {
    const u = new URL(String(a.photo_url));
    if (u.protocol !== "https:") throw new UserError("photo_url must be https");
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 10000);
    const r = await fetch(u, { signal: ctl.signal }).finally(() => clearTimeout(t));
    if (!r.ok) throw new UserError(`could not download the photo (${r.status})`);
    mime = (r.headers.get("content-type") || "image/jpeg").split(";")[0];
    const buf = new Uint8Array(await r.arrayBuffer());
    if (buf.length > MAX_PHOTO) throw new UserError("photo is too big (max 6MB)");
    bytes = buf;
  } else return null;
  if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(mime)) throw new UserError("photo must be jpeg, png, webp or heic");
  const ext = mime.split("/")[1].replace("jpeg", "jpg");
  const path = `${clientId}/muse-${crypto.randomUUID()}.${ext}`;
  const { error } = await SB.storage.from("photos").upload(path, bytes!, { contentType: mime, cacheControl: "31536000" });
  if (error) throw error;
  return path;
}


// download a base64 or https file for the chat (photos and voice notes)
async function fetchFile(b64: unknown, url: unknown, mimeIn: unknown, max: number, what: string, dflt: string) {
  let bytes: Uint8Array, mime = String(mimeIn || "");
  if (b64) {
    const raw = String(b64).replace(/^data:([^;]+);base64,/, (_m, t) => ((mime = mime || t), ""));
    if (raw.length > max * 1.4) throw new UserError(`${what} is too big`);
    bytes = Uint8Array.from(atob(raw), (c) => c.charCodeAt(0));
  } else if (url) {
    const u = new URL(String(url));
    if (u.protocol !== "https:") throw new UserError(`${what} link must be https`);
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 15000);
    const r = await fetch(u, { signal: ctl.signal }).finally(() => clearTimeout(t));
    if (!r.ok) throw new UserError(`could not download the ${what} (${r.status})`);
    mime = mime || (r.headers.get("content-type") || "").split(";")[0];
    bytes = new Uint8Array(await r.arrayBuffer());
    if (bytes.length > max) throw new UserError(`${what} is too big`);
  } else return null;
  return { bytes, mime: (mime.split(";")[0].trim().toLowerCase() || dflt) };
}
const squash = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();
const sameText = (a: string, b: string) => {
  const x = squash(a), y = squash(b);
  return !!x && (x === y || (x.length >= 12 && y.length >= 12 && (x.includes(y) || y.includes(x))));
};
const msgText = (m: any) => {
  if (m.ref) return [`📎 ${m.ref.t || ""}`, m.ref.s || "", m.body || ""].filter(Boolean).join("\n");
  return m.body || "";
};

// ---------- tools ----------
const S = (props: Record<string, unknown>, required: string[] = []) => ({ type: "object", properties: props, required, additionalProperties: false });
const P = {
  client: { type: "string", description: "Who this is about: the client id from list_clients (best), or their WhatsApp number, WhatsApp group name or name." },
  date: { type: "string", description: "Day it happened, YYYY-MM-DD (Israel time). Leave out for today." },
  source_ref: { type: "string", description: "A unique id of the WhatsApp message (or group name + message time). The same source_ref is never logged twice, so retries are safe." },
};
const TOOLS = [
  {
    name: "list_clients",
    title: "List clients",
    description: "List Eran's clients with their id, name, WhatsApp number and group name, goal and when they last reported. Use the id in the other tools.",
    inputSchema: S({ search: { type: "string", description: "Optional part of a name, number or group name." } }),
    annotations: { readOnlyHint: true },
  },
  {
    name: "log_weight",
    title: "Log weight",
    description: "Log a client's body weight in kg (e.g. 'שקלתי 82.4'). One weight per day; a new one for the same day replaces it.",
    inputSchema: S({ client: P.client, weight_kg: { type: "number", minimum: 25, maximum: 350 }, date: P.date, source_ref: P.source_ref, note: { type: "string" } }, ["client", "weight_kg"]),
  },
  {
    name: "log_meal",
    title: "Log meal",
    description: "Log what a client ate, from text and/or a photo. Give your best estimate of calories and macros if you can. Set confidence to 'low' when unsure; Eran will review it.",
    inputSchema: S({
      client: P.client,
      description: { type: "string", description: "What was eaten, in Hebrew, e.g. 'חזה עוף, אורז וסלט'." },
      meal_name: { type: "string", description: "בוקר / צהריים / ערב / ביניים, if known." },
      kcal: { type: "number", minimum: 0, maximum: 5000 },
      protein_g: { type: "number", minimum: 0, maximum: 400 },
      carbs_g: { type: "number", minimum: 0, maximum: 800 },
      fat_g: { type: "number", minimum: 0, maximum: 400 },
      photo_base64: { type: "string", description: "The meal photo as base64 (optional)." },
      photo_mime: { type: "string", description: "e.g. image/jpeg" },
      photo_url: { type: "string", description: "Or an https link to the photo." },
      confidence: { type: "string", enum: ["high", "low"] },
      date: P.date,
      source_ref: P.source_ref,
    }, ["client", "description"]),
  },
  {
    name: "log_workout",
    title: "Log workout",
    description: "Log a workout a client did. Give exercises with sets when they were reported (e.g. 'סקוואט 3×8 ב-60' = 3 sets of 8 reps at 60 kg).",
    inputSchema: S({
      client: P.client,
      summary: { type: "string", description: "Short description in Hebrew, e.g. 'אימון רגליים'." },
      exercises: {
        type: "array",
        items: S({
          name: { type: "string" },
          sets: { type: "array", items: S({ weight_kg: { type: "number", minimum: 0, maximum: 500 }, reps: { type: "number", minimum: 0, maximum: 200 } }) },
        }, ["name"]),
      },
      date: P.date,
      source_ref: P.source_ref,
    }, ["client", "summary"]),
  },
  {
    name: "log_water",
    title: "Log water",
    description: "Add water a client drank, in ml (1 liter = 1000).",
    inputSchema: S({ client: P.client, ml: { type: "number", minimum: 50, maximum: 5000 }, date: P.date, source_ref: P.source_ref }, ["client", "ml"]),
  },
  {
    name: "add_note",
    title: "Add note",
    description: "Save a note about a client. Set needs_attention for pain, injury, medical issues, wanting to stop, or anything Eran should personally see.",
    inputSchema: S({ client: P.client, text: { type: "string" }, needs_attention: { type: "boolean" }, date: P.date, source_ref: P.source_ref }, ["client", "text"]),
  },
  {
    name: "who_hasnt_reported",
    title: "Who hasn't reported",
    description: "For a day (default today), which clients have not reported meals, a workout or water, and who has not weighed in during the last 7 days.",
    inputSchema: S({ date: P.date }),
    annotations: { readOnlyHint: true },
  },
  {
    name: "client_summary",
    title: "Client summary",
    description: "A client's recent progress: weights, workouts, meals and notes over the last days.",
    inputSchema: S({ client: P.client, days: { type: "number", minimum: 1, maximum: 60 } }, ["client"]),
    annotations: { readOnlyHint: true },
  },
  {
    name: "undo_log",
    title: "Undo a log",
    description: "Undo something logged by mistake, using the log_id returned when it was logged.",
    inputSchema: S({ log_id: { type: "string" } }, ["log_id"]),
    annotations: { destructiveHint: true },
  },
  {
    name: "relay_message",
    title: "Copy a WhatsApp message into the app chat",
    description: "Copy one message from a client's WhatsApp group into the app chat, so Eran sees the whole conversation in the app. Call it for EVERY message the client writes in the group (text, photo, voice note), and for every message Eran writes there himself (from='eran'). Never for your own messages. Still also log weights, meals, workouts and water with the log_* tools as usual.",
    inputSchema: S({
      client: P.client,
      from: { type: "string", enum: ["client", "eran"], description: "Who wrote it in the group." },
      text: { type: "string", description: "The message text exactly as written (or the photo caption)." },
      photo_base64: { type: "string", description: "A photo in the message, as base64 (optional)." },
      photo_mime: { type: "string", description: "e.g. image/jpeg" },
      photo_url: { type: "string", description: "Or an https link to the photo." },
      voice_base64: { type: "string", description: "A voice note, as base64 (optional)." },
      voice_mime: { type: "string", description: "e.g. audio/ogg, audio/mp4" },
      voice_url: { type: "string", description: "Or an https link to the voice note." },
      voice_seconds: { type: "number", minimum: 0, maximum: 600 },
      transcript: { type: "string", description: "What was said in the voice note, in Hebrew." },
      message_id: { type: "string", description: "The WhatsApp message id (or group name + message time). The same message is never copied twice." },
    }, ["client", "from", "message_id"]),
  },
  {
    name: "get_outbox",
    title: "Messages waiting to go to WhatsApp",
    description: "Messages Eran wrote in the app that have not reached the client's WhatsApp group yet. Post each one in its group as yourself, starting with 'ערן: ', with its photo or voice note if it has one; then call mark_posted with their ids. Check this after you handle any group message, and on the hourly scheduled task.",
    inputSchema: S({ include_recent: { type: "boolean", description: "Also return text messages from the last 10 minutes. Leave out: Eran may still be sending those himself." } }),
    annotations: { readOnlyHint: true },
  },
  {
    name: "mark_posted",
    title: "Mark messages as posted",
    description: "After posting messages from get_outbox in their WhatsApp groups, mark them so they are not posted again.",
    inputSchema: S({ ids: { type: "array", items: { type: "string" }, maxItems: 50 } }, ["ids"]),
  },
];

async function lastReports(): Promise<Record<string, string>> {
  const since = new Date(Date.now() - 60 * 864e5).toISOString();
  const out: Record<string, string> = {};
  const upd = (id: string, t: string) => { if (!out[id] || out[id] < t) out[id] = t; };
  const [a, b, c, d] = await Promise.all([
    SB.from("ext_logs").select("client_id,created_at").neq("status", "undone").gte("created_at", since),
    SB.from("meal_logs").select("client_id,created_at").gte("created_at", since),
    SB.from("workout_logs").select("client_id,ended_at").gte("ended_at", since),
    SB.from("checkins").select("client_id,created_at").gte("created_at", since),
  ]);
  (a.data || []).forEach((r: any) => upd(r.client_id, r.created_at));
  (b.data || []).forEach((r: any) => upd(r.client_id, r.created_at));
  (c.data || []).forEach((r: any) => upd(r.client_id, r.ended_at));
  (d.data || []).forEach((r: any) => upd(r.client_id, r.created_at));
  return out;
}

async function matchExercises(list: any[]) {
  const { data } = await SB.from("exercises").select("id,name").limit(2000);
  const bank = (data || []) as { id: string; name: string }[];
  const entries: any[] = [], unmatched: string[] = [];
  for (const e of list || []) {
    const n = norm(String(e.name || ""));
    if (!n) continue;
    const hit = bank.find((b) => norm(b.name) === n) || bank.find((b) => norm(b.name).includes(n) || n.includes(norm(b.name)));
    const sets = (e.sets || []).map((s: any) => ({ w: s.weight_kg ?? "", r: s.reps ?? "", done: true })).filter((s: any) => +s.r > 0);
    if (hit && sets.length) entries.push({ ex: hit.id, sets });
    else unmatched.push(String(e.name));
  }
  return { entries, unmatched };
}

async function callTool(name: string, a: any, trainer: string) {
  switch (name) {
    case "list_clients": {
      const [cs, last] = await Promise.all([allClients(), lastReports()]);
      const q = a?.search ? norm(String(a.search)) : "";
      return cs
        .filter((c) => !q || norm(c.name).includes(q) || (c.wa_group && norm(c.wa_group).includes(q)) || (c.wa_phone && normPhone(c.wa_phone).includes(normPhone(q) || "#")))
        .map((c) => ({ id: c.id, name: c.name, whatsapp_number: c.wa_phone, whatsapp_group: c.wa_group, whatsapp_only: c.wa_only, goal: c.questionnaire?.goal || null, last_report: last[c.id] || null }));
    }
    case "log_weight": {
      const c = await resolveClient(a.client);
      const w = Math.round(num(a.weight_kg, 25, 350, "weight_kg")! * 10) / 10;
      const day = dayOf(a.date), ref = str(a.source_ref, 200, "source_ref", true);
      const ex = await existing(ref);
      if (ex) return done(`already logged (${ex.kind})`, { log_id: ex.id, duplicate: true });
      const { data: prev } = await SB.from("checkins").select("id,weight").eq("client_id", c.id).eq("day", day).maybeSingle();
      let ckId: string;
      if (prev) {
        const { error } = await SB.from("checkins").update({ weight: w }).eq("id", prev.id);
        if (error) throw error;
        ckId = prev.id;
      } else {
        const { data, error } = await SB.from("checkins").insert({ client_id: c.id, day, weight: w }).select("id").single();
        if (error) throw error;
        ckId = data.id;
      }
      const { data: before } = await SB.from("checkins").select("weight,day").eq("client_id", c.id).lt("day", day).order("day", { ascending: false }).limit(1).maybeSingle();
      const diff = before ? Math.round((w - Number(before.weight)) * 10) / 10 : null;
      const log = await addLog({ client_id: c.id, kind: "weight", day, data: { weight: w, note: str(a.note, 300, "note", true) }, source_ref: ref, link: { table: "checkins", id: ckId, prev: prev ? { weight: prev.weight } : null } });
      return done(`saved ${w} kg for ${c.name} on ${day}`, { log_id: log.id, change_since_last_kg: diff, last_weight: before ? { kg: Number(before.weight), date: before.day } : null });
    }
    case "log_meal": {
      const c = await resolveClient(a.client);
      const day = dayOf(a.date), ref = str(a.source_ref, 200, "source_ref", true);
      const ex = await existing(ref);
      if (ex) return done("already logged", { log_id: ex.id, duplicate: true });
      const desc = str(a.description, 500, "description")!;
      const photo = await savePhoto(c.id, a);
      const data = {
        desc, meal: str(a.meal_name, 40, "meal_name", true),
        kcal: num(a.kcal, 0, 5000, "kcal", true), p: num(a.protein_g, 0, 400, "protein_g", true),
        c: num(a.carbs_g, 0, 800, "carbs_g", true), f: num(a.fat_g, 0, 400, "fat_g", true),
        photos: photo ? [photo] : [],
      };
      const review = a.confidence === "low";
      const log = await addLog({ client_id: c.id, kind: "meal", day, data, status: review ? "review" : "ok", source_ref: ref });
      if (review) await notify(c.id, log.id, `${c.name} · ארוחה לבדיקה (Muse): ${desc}`);
      return done(`meal saved for ${c.name}${review ? " (waiting for Eran's review)" : ""}`, { log_id: log.id, photo_saved: !!photo });
    }
    case "log_workout": {
      const c = await resolveClient(a.client);
      const day = dayOf(a.date), ref = str(a.source_ref, 200, "source_ref", true);
      const ex = await existing(ref);
      if (ex) return done("already logged", { log_id: ex.id, duplicate: true });
      const summary = str(a.summary, 200, "summary")!;
      if (a.exercises && (!Array.isArray(a.exercises) || a.exercises.length > 30)) throw new UserError("exercises must be a list of up to 30");
      const { entries, unmatched } = await matchExercises(a.exercises || []);
      const end = day === todayIL() ? new Date() : new Date(`${day}T18:00:00+02:00`);
      const { data: wl, error } = await SB.from("workout_logs").insert({ client_id: c.id, plan_id: "whatsapp", plan_name: summary, started_at: new Date(end.getTime() - 3600e3).toISOString(), ended_at: end.toISOString(), entries }).select("id").single();
      if (error) throw error;
      const log = await addLog({ client_id: c.id, kind: "workout", day, data: { summary, exercises: a.exercises || [], unmatched }, source_ref: ref, link: { table: "workout_logs", id: wl.id } });
      return done(`workout saved for ${c.name}`, { log_id: log.id, exercises_in_history: entries.length, exercises_not_in_bank: unmatched });
    }
    case "log_water": {
      const c = await resolveClient(a.client);
      const ml = Math.round(num(a.ml, 50, 5000, "ml")!);
      const day = dayOf(a.date), ref = str(a.source_ref, 200, "source_ref", true);
      const ex = await existing(ref);
      if (ex) return done("already logged", { log_id: ex.id, duplicate: true });
      const { data: cur } = await SB.from("activity_days").select("water_ml").eq("client_id", c.id).eq("day", day).maybeSingle();
      const total = Math.min(15000, (cur?.water_ml || 0) + ml);
      const { error } = cur
        ? await SB.from("activity_days").update({ water_ml: total, updated_at: new Date().toISOString() }).eq("client_id", c.id).eq("day", day)
        : await SB.from("activity_days").insert({ client_id: c.id, day, water_ml: total });
      if (error) throw error;
      const log = await addLog({ client_id: c.id, kind: "water", day, data: { ml }, source_ref: ref, link: { table: "activity_days" } });
      return done(`added ${ml} ml for ${c.name}`, { log_id: log.id, total_today_ml: total });
    }
    case "add_note": {
      const c = await resolveClient(a.client);
      const day = dayOf(a.date), ref = str(a.source_ref, 200, "source_ref", true);
      const ex = await existing(ref);
      if (ex) return done("already logged", { log_id: ex.id, duplicate: true });
      const text = str(a.text, 1000, "text")!, flag = !!a.needs_attention;
      const log = await addLog({ client_id: c.id, kind: "note", day, data: { text, flag }, status: flag ? "review" : "ok", source_ref: ref });
      if (flag) await notify(c.id, log.id, `${c.name} · לתשומת לבך (Muse): ${text}`);
      return done(`note saved for ${c.name}${flag ? " and Eran was alerted" : ""}`, { log_id: log.id });
    }
    case "who_hasnt_reported": {
      const day = dayOf(a?.date);
      const wk = new Date(new Date(day).getTime() - 6 * 864e5).toISOString().slice(0, 10);
      const cs = (await allClients()).filter((c) => c.approved_at || c.wa_only);
      const [ext, ml, fl, wl, ck, ad] = await Promise.all([
        SB.from("ext_logs").select("client_id,kind").eq("day", day).neq("status", "undone"),
        SB.from("meal_logs").select("client_id").eq("day", day),
        SB.from("food_logs").select("client_id").eq("day", day),
        SB.from("workout_logs").select("client_id,ended_at").gte("ended_at", `${day}T00:00:00+02:00`).lte("ended_at", `${day}T23:59:59+02:00`),
        SB.from("checkins").select("client_id").gte("day", wk).lte("day", day),
        SB.from("activity_days").select("client_id,water_ml").eq("day", day),
      ]);
      const has = (rows: any, f = (_: any) => true) => new Set((rows.data || []).filter(f).map((r: any) => r.client_id));
      const meals = new Set([...has(ml), ...has(fl), ...has(ext, (r: any) => r.kind === "meal")]);
      const work = new Set([...has(wl), ...has(ext, (r: any) => r.kind === "workout")]);
      const water = has(ad, (r: any) => r.water_ml > 0), weigh = has(ck);
      const pick = (s: Set<unknown>) => cs.filter((c) => !s.has(c.id)).map((c) => c.name);
      return { date: day, clients: cs.length, no_meals: pick(meals), no_workout: pick(work), no_water: pick(water), no_weigh_in_last_7_days: pick(weigh), reported_nothing_today: cs.filter((c) => !meals.has(c.id) && !work.has(c.id) && !water.has(c.id)).map((c) => c.name) };
    }
    case "client_summary": {
      const c = await resolveClient(a.client);
      const days = Math.round(num(a.days, 1, 60, "days", true) ?? 14);
      const from = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10);
      const [ck, wl, ext] = await Promise.all([
        SB.from("checkins").select("day,weight").eq("client_id", c.id).order("day", { ascending: false }).limit(20),
        SB.from("workout_logs").select("plan_name,ended_at").eq("client_id", c.id).gte("ended_at", from).order("ended_at", { ascending: false }),
        SB.from("ext_logs").select("kind,day,data,status").eq("client_id", c.id).gte("day", from).neq("status", "undone").order("created_at", { ascending: false }).limit(60),
      ]);
      const ws = (ck.data || []) as any[];
      return {
        client: { id: c.id, name: c.name, goal: c.questionnaire?.goal || null, targets: c.targets || null },
        weights: ws.map((w) => ({ date: w.day, kg: Number(w.weight) })),
        change_kg: ws.length > 1 ? Math.round((Number(ws[0].weight) - Number(ws[ws.length - 1].weight)) * 10) / 10 : null,
        workouts: (wl.data || []).map((w: any) => ({ date: String(w.ended_at).slice(0, 10), name: w.plan_name })),
        meals_logged: (ext.data || []).filter((e: any) => e.kind === "meal").map((e: any) => ({ date: e.day, what: e.data.desc, kcal: e.data.kcal })),
        notes: (ext.data || []).filter((e: any) => e.kind === "note").map((e: any) => ({ date: e.day, text: e.data.text, flagged: !!e.data.flag })),
      };
    }
    case "relay_message": {
      const c = await resolveClient(a.client);
      if (a.from !== "client" && a.from !== "eran") throw new UserError("from must be 'client' or 'eran'");
      const ref = str(a.message_id, 200, "message_id")!;
      const { data: dup } = await SB.from("messages").select("id").eq("wa_ref", ref).maybeSingle();
      if (dup) return done("already in the app chat", { message_id: dup.id, duplicate: true });
      const text = str(a.text, 2000, "text", true) || "";
      const transcript = str(a.transcript, 2000, "transcript", true);
      const sender = a.from === "client" ? c.id : trainer;
      // Eran's own message in the group: if he wrote it in the app first, just mark it as sent
      if (a.from === "eran" && text) {
        const since = new Date(Date.now() - 12 * 3600e3).toISOString();
        const { data: mine } = await SB.from("messages").select("id,body,wa").eq("client_id", c.id).eq("sender", trainer)
          .in("wa", ["wait", "eran", "muse"]).is("deleted_at", null).gte("created_at", since).order("created_at", { ascending: false }).limit(30);
        const hit = (mine || []).find((m: any) => sameText(m.body, text));
        if (hit) {
          if (hit.wa === "wait") await SB.from("messages").update({ wa: "eran", wa_at: new Date().toISOString(), wa_ref: ref }).eq("id", hit.id).eq("wa", "wait");
          return done("this message is already in the app chat (Eran wrote it there first)", { message_id: hit.id, duplicate: true });
        }
      }
      const id = crypto.randomUUID();
      const row: Record<string, unknown> = { id, client_id: c.id, sender, body: "", wa: "in", wa_ref: ref, wa_at: new Date().toISOString() };
      const ph = await fetchFile(a.photo_base64, a.photo_url, a.photo_mime, MAX_PHOTO, "photo", "image/jpeg");
      if (ph) {
        if (!/^image\/(jpeg|png|webp|gif)$/.test(ph.mime)) throw new UserError("photo must be jpeg, png, webp or gif");
        const path = `${c.id}/${id}.${ph.mime.split("/")[1].replace("jpeg", "jpg")}`;
        const { error } = await SB.storage.from("chat").upload(path, ph.bytes, { contentType: ph.mime, cacheControl: "31536000" });
        if (error) throw error;
        row.media_path = path; row.media_kind = "image";
      }
      const vo = await fetchFile(a.voice_base64, a.voice_url, a.voice_mime, 7 * 1024 * 1024, "voice note", "audio/ogg");
      if (vo) {
        if (!/^audio\//.test(vo.mime)) throw new UserError("voice note must be audio (e.g. audio/ogg)");
        const ext = /mp4|m4a|aac/.test(vo.mime) ? "m4a" : /ogg|opus/.test(vo.mime) ? "ogg" : /mpeg|mp3/.test(vo.mime) ? "mp3" : "webm";
        const path = `${c.id}/${id}.${ext}`;
        const { error } = await SB.storage.from("voice").upload(path, vo.bytes, { contentType: vo.mime, cacheControl: "31536000" });
        if (error) throw error;
        row.audio_path = path; row.dur = Math.round(num(a.voice_seconds, 0, 600, "voice_seconds", true) ?? 0);
      }
      row.body = (vo && transcript ? transcript : [text, !vo && transcript ? `🎤 ${transcript}` : ""].filter(Boolean).join("\n")).slice(0, 2000);
      if (!row.body && !row.media_path && !row.audio_path) throw new UserError("the message has no text, photo or voice note");
      const { error } = await SB.from("messages").insert(row);
      if (error) {
        if (error.code === "23505") return done("already in the app chat", { duplicate: true });
        throw error;
      }
      return done(`copied into the app chat with ${c.name}`, { message_id: id });
    }
    case "get_outbox": {
      const { data, error } = await SB.from("messages").select("id,client_id,body,audio_path,dur,media_path,media_kind,ref,created_at")
        .eq("wa", "wait").is("deleted_at", null).gte("created_at", new Date(Date.now() - 3 * 864e5).toISOString()).order("created_at").limit(50);
      if (error) throw error;
      const cut = Date.now() - 10 * 60e3;
      const rows = (data || []).filter((m: any) => a?.include_recent || m.audio_path || m.media_path || Date.parse(m.created_at) < cut);
      if (!rows.length) return { messages: [], note: "nothing waiting" };
      const cs = new Map((await allClients()).map((c) => [c.id, c]));
      const sign = async (bucket: string, path: string) => (await SB.storage.from(bucket).createSignedUrl(path, 3600)).data?.signedUrl || null;
      const out = [];
      for (const m of rows as any[]) {
        const c = cs.get(m.client_id);
        if (!c) continue;
        out.push({
          id: m.id, client_id: c.id, client: c.name, whatsapp_group: c.wa_group, whatsapp_number: c.wa_phone,
          post_text: msgText(m) ? `ערן: ${msgText(m)}` : m.audio_path ? "ערן שלח הודעה קולית 🎤" : m.media_kind === "video" ? "ערן שלח סרטון 🎥" : "ערן שלח תמונה 📷",
          photo_url: m.media_kind === "image" ? await sign("chat", m.media_path) : null,
          video_url: m.media_kind === "video" ? await sign("chat", m.media_path) : null,
          voice_url: m.audio_path ? await sign("voice", m.audio_path) : null,
          voice_seconds: m.audio_path ? m.dur : null,
          written_at: m.created_at,
        });
      }
      return { messages: out, note: "Post each in its WhatsApp group (match whatsapp_group), in order, then call mark_posted with the ids. Links work for 1 hour." };
    }
    case "mark_posted": {
      if (!Array.isArray(a.ids) || !a.ids.length || a.ids.length > 50) throw new UserError("ids must be a list of 1 to 50 ids");
      const ids = a.ids.map(String).filter((x: string) => /^[0-9a-f-]{36}$/.test(x));
      if (!ids.length) throw new UserError("no valid ids");
      const { data, error } = await SB.from("messages").update({ wa: "muse", wa_at: new Date().toISOString() }).in("id", ids).eq("wa", "wait").select("id");
      if (error) throw error;
      return done(`marked ${data?.length || 0} as posted`, { marked: (data || []).map((r: any) => r.id) });
    }
    case "undo_log": {
      const id = str(a.log_id, 60, "log_id")!;
      if (!/^[0-9a-f-]{36}$/.test(id)) throw new UserError("log_id is not valid");
      const { data, error } = await SB.rpc("_ext_undo", { p_id: id });
      if (error) throw new UserError(error.message === "not found" ? "no log with that id" : error.message);
      return done("undone", data);
    }
  }
  throw new UserError(`unknown tool ${name}`);
}

// ---------- MCP over HTTP ----------
async function handle(msg: any, trainer: string) {
  const { id, method, params } = msg || {};
  const reply = (result: unknown) => ({ jsonrpc: "2.0", id, result });
  const fail = (code: number, message: string) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });
  if (!method) return fail(-32600, "invalid request");
  if (id === undefined || id === null) return null; // notification
  switch (method) {
    case "initialize": {
      const v = VERSIONS.includes(params?.protocolVersion) ? params.protocolVersion : VERSIONS[0];
      return reply({
        protocolVersion: v,
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER,
        instructions:
          "This connects to Eran Peleg's coaching app. Log clients' WhatsApp updates with the log_* tools: weights, meals (with photo), workouts, water and notes. Pass the client id from list_clients when you can. Always pass source_ref (message id or group+time) so nothing is logged twice. Flag pain, injury or medical issues with add_note needs_attention=true. Use confidence='low' on meals you are unsure about. Never guess a client: if unsure, ask Eran. Reply to Eran in Hebrew. Chat bridge: copy every message the client writes in their group into the app with relay_message (from='client'), and every message Eran writes in the group (from='eran'); never your own messages. After handling any group message, and on the hourly scheduled task, call get_outbox, post each waiting message in its group as yourself (post_text, plus its photo or voice note), then mark_posted.",
      });
    }
    case "ping":
      return reply({});
    case "tools/list":
      return reply({ tools: TOOLS });
    case "tools/call": {
      const name = params?.name, args = params?.arguments || {};
      if (!TOOLS.some((t) => t.name === name)) return fail(-32602, `unknown tool ${name}`);
      try {
        const out = await callTool(name, args, trainer);
        return reply({ content: [{ type: "text", text: JSON.stringify(out) }], structuredContent: Array.isArray(out) ? { items: out } : out, isError: false });
      } catch (e) {
        const user = e instanceof UserError;
        if (!user) console.error(name, e);
        return reply({ content: [{ type: "text", text: user ? (e as Error).message : "server error, try again" }], isError: true });
      }
    }
    case "resources/list":
      return reply({ resources: [] });
    case "prompts/list":
      return reply({ prompts: [] });
  }
  return fail(-32601, `method not found: ${method}`);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-api-key, content-type, mcp-protocol-version, mcp-session-id", "Access-Control-Allow-Methods": "POST, GET, OPTIONS" } });
  if (req.method === "GET") return json({ error: "use POST (MCP streamable HTTP)" }, 405, { Allow: "POST" });
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);
  const trainer = await auth(req);
  if (!trainer) return json({ jsonrpc: "2.0", id: null, error: { code: -32001, message: "missing or invalid API key" } }, 401, { "WWW-Authenticate": 'Bearer realm="mitchazkim"' });
  const len = Number(req.headers.get("content-length") || 0);
  if (len > 10 * 1024 * 1024) return json({ error: "request too large" }, 413);
  let body: any;
  try { body = await req.json(); } catch { return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "parse error" } }, 400); }
  if (Array.isArray(body)) {
    const out = (await Promise.all(body.map((m: any) => handle(m, trainer)))).filter(Boolean);
    return out.length ? json(out) : new Response(null, { status: 202 });
  }
  const out = await handle(body, trainer);
  return out ? json(out) : new Response(null, { status: 202 });
});
