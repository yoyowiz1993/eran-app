// Short-lived relay (TURN) credentials for in-app calls. Needs a signed-in user (verify_jwt on).
// Secrets: TURN_KEY_ID and TURN_KEY_API_TOKEN from Cloudflare (Realtime > TURN Server). Without them, STUN only.
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, GET, OPTIONS" };
const STUN = [{ urls: ["stun:stun.cloudflare.com:3478", "stun:stun.l.google.com:19302"] }];
const json = (b: unknown) => new Response(JSON.stringify(b), { headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  const id = Deno.env.get("TURN_KEY_ID"), tok = Deno.env.get("TURN_KEY_API_TOKEN");
  if (!id || !tok) return json({ iceServers: STUN, relay: false });
  try {
    const r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${id}/credentials/generate-ice-servers`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tok}`, "Content-Type": "application/json" },
      body: JSON.stringify({ ttl: 6 * 3600 }),
    });
    if (!r.ok) return json({ iceServers: STUN, relay: false, error: r.status });
    const d = await r.json();
    return json({ iceServers: d.iceServers, relay: true });
  } catch {
    return json({ iceServers: STUN, relay: false });
  }
});
