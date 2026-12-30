// One-off: copy the free ExerciseDB catalog (names, muscles, equipment, GIF links) into exdb_ref,
// so exercises without Eran's own video can be matched to an animation. Reads only that public API.
import { createClient } from "npm:@supabase/supabase-js@2";
const SB = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

Deno.serve(async () => {
  let cursor = "", pages = 0, n = 0;
  const t0 = Date.now();
  while (pages < 80 && Date.now() - t0 < 120000) {
    const r = await fetch("https://oss.exercisedb.dev/api/v1/exercises?limit=25" + (cursor ? "&cursor=" + encodeURIComponent(cursor) : ""));
    if (!r.ok) return new Response(JSON.stringify({ ok: false, status: r.status, pages, n }), { status: 502 });
    const j = await r.json();
    const rows = (j.data || []).map((e: any) => ({ id: e.exerciseId, name: e.name, body: e.bodyParts || [], eq: e.equipments || [], target: e.targetMuscles || [], gif: e.gifUrl }));
    if (rows.length) { const { error } = await SB.from("exdb_ref").upsert(rows); if (error) return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 }); }
    n += rows.length; pages++;
    cursor = j.meta?.nextCursor || "";
    if (!j.meta?.hasNextPage || !cursor) break;
  }
  return new Response(JSON.stringify({ ok: true, pages, n }), { headers: { "Content-Type": "application/json" } });
});
