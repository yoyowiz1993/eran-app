// Creates a "WhatsApp client": a client who reports through WhatsApp and doesn't use the app.
// Every client in the database needs a login account, so this makes one with no password
// and a placeholder address, which nobody can sign in with. Only Eran (trainer) may call it.
import { createClient } from "jsr:@supabase/supabase-js@2";

const URL_ = Deno.env.get("SUPABASE_URL")!;
const admin = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: u } = await admin.auth.getUser(jwt);
  if (!u?.user) return json({ error: "not signed in" }, 401);
  const { data: me } = await admin.from("profiles").select("role").eq("id", u.user.id).maybeSingle();
  if (me?.role !== "trainer") return json({ error: "trainer only" }, 403);

  let b: any;
  try { b = await req.json(); } catch { return json({ error: "bad request" }, 400); }
  const q = b?.questionnaire && typeof b.questionnaire === "object" ? b.questionnaire : {};
  const name = String(q.name || "").trim().slice(0, 80);
  if (!name) return json({ error: "name is required" }, 400);
  let phone = String(b.phone || q.phone || "").replace(/[^0-9+]/g, "");
  if (phone && !phone.startsWith("+")) phone = "+972" + phone.replace(/^0/, "");
  if (phone && !/^\+[0-9]{8,15}$/.test(phone)) return json({ error: "phone is not valid" }, 400);
  const group = String(b.group || "").trim().slice(0, 80) || null;
  if (JSON.stringify(q).length > 20000) return json({ error: "questionnaire too large" }, 400);
  if (phone) {
    const { data: dup } = await admin.from("clients").select("id,name").eq("wa_phone", phone).maybeSingle();
    if (dup) return json({ error: `the number already belongs to ${dup.name}` }, 409);
  }

  const id = crypto.randomUUID();
  const { data: cu, error: e1 } = await admin.auth.admin.createUser({
    email: `wa-${id}@whatsapp-client.invalid`,
    email_confirm: true,
    user_metadata: { name, whatsapp_only: true },
  });
  if (e1 || !cu?.user) return json({ error: "could not create the client: " + (e1?.message || "unknown") }, 500);
  const uid = cu.user.id;
  const { error: e2 } = await admin.from("clients").insert({ id: uid, name, questionnaire: { ...q, name }, wa_phone: phone || null, wa_group: group, wa_only: true });
  if (e2) {
    await admin.auth.admin.deleteUser(uid);
    return json({ error: "could not create the client: " + e2.message }, 500);
  }
  await admin.from("notifications").insert({ client_id: uid, type: "draft", ref: uid, text: `${name} · מתאמן וואטסאפ חדש – תוכנית אוטומטית ממתינה לאישור` });
  return json({ id: uid });
});
