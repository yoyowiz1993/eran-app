// in-memory stand-in for supabase-js, just enough for the Muse connector tests
const seed = JSON.parse(Deno.readTextFileSync(Deno.env.get("MOCK_SEED")!));
const D: Record<string, any[]> = seed;
(globalThis as any).__D = D;
const uuid = () => crypto.randomUUID();
const defaults: Record<string, () => any> = {
  ext_logs: () => ({ id: uuid(), status: "ok", source: "muse", data: {}, created_at: new Date(Date.now() + (globalThis.__n = (globalThis.__n || 0) + 1)).toISOString() }),
  checkins: () => ({ id: uuid(), photos: {}, created_at: new Date().toISOString() }),
  workout_logs: () => ({ id: uuid() }),
  notifications: () => ({ id: uuid(), read: false, created_at: new Date().toISOString() }),
  activity_days: () => ({ steps: 0, items: [], water_ml: 0 }),
};
class Q {
  f: ((r: any) => boolean)[] = []; op = "select"; vals: any = null; ord: [string, boolean] | null = null; lim = 1e9; one = 0; ret = false;
  constructor(public t: string) { D[t] = D[t] || []; }
  select() { if (this.op !== "select") this.ret = true; return this; }
  eq(k: string, v: any) { this.f.push((r) => r[k] === v); return this; }
  neq(k: string, v: any) { this.f.push((r) => r[k] !== v); return this; }
  in(k: string, v: any[]) { this.f.push((r) => v.includes(r[k])); return this; }
  is(k: string, v: any) { this.f.push((r) => (r[k] ?? null) === v); return this; }
  gte(k: string, v: any) { this.f.push((r) => String(r[k]) >= String(v)); return this; }
  lte(k: string, v: any) { this.f.push((r) => String(r[k]) <= String(v)); return this; }
  lt(k: string, v: any) { this.f.push((r) => String(r[k]) < String(v)); return this; }
  order(k: string, o: any = {}) { this.ord = [k, o.ascending !== false]; return this; }
  limit(n: number) { this.lim = n; return this; }
  maybeSingle() { this.one = 1; return this; }
  single() { this.one = 2; return this; }
  insert(v: any) { this.op = "insert"; this.vals = v; return this; }
  update(v: any) { this.op = "update"; this.vals = v; return this; }
  run() {
    const T = D[this.t];
    if (this.op === "insert") {
      const rows = (Array.isArray(this.vals) ? this.vals : [this.vals]).map((v: any) => ({ ...(defaults[this.t]?.() || {}), ...v }));
      for (const r of rows) {
        if (this.t === "ext_logs" && r.source_ref && T.some((x) => x.source === r.source && x.source_ref === r.source_ref)) return { data: null, error: { code: "23505", message: "dup" } };
        if (this.t === "messages" && r.wa_ref && T.some((x) => x.wa_ref === r.wa_ref)) return { data: null, error: { code: "23505", message: "dup" } };
        if (this.t === "messages") r.created_at = r.created_at || new Date().toISOString();
        if (this.t === "checkins" && T.some((x) => x.client_id === r.client_id && x.day === r.day)) return { data: null, error: { code: "23505", message: "dup" } };
        if (this.t === "checkins" && (r.weight < 20 || r.weight > 400)) return { data: null, error: { code: "23514", message: "check" } };
        T.push(r);
      }
      return { data: this.one ? rows[0] : rows, error: null };
    }
    let rows = T.filter((r) => this.f.every((f) => f(r)));
    if (this.op === "update") { rows.forEach((r) => Object.assign(r, this.vals)); return { data: rows, error: null }; }
    if (this.ord) { const [k, a] = this.ord; rows = [...rows].sort((x, y) => (String(x[k]) < String(y[k]) ? -1 : 1) * (a ? 1 : -1)); }
    rows = rows.slice(0, this.lim);
    if (this.one) return rows.length ? { data: rows[0], error: null } : this.one === 2 ? { data: null, error: { message: "no rows" } } : { data: null, error: null };
    return { data: rows, error: null };
  }
  then(res: any, rej: any) { try { res(this.run()); } catch (e) { rej(e); } }
}
export function createClient() {
  return {
    from: (t: string) => new Q(t),
    rpc: async (fn: string, a: any) => {
      if (fn !== "_ext_undo") return { error: { message: "no fn" } };
      const l = D.ext_logs.find((x) => x.id === a.p_id);
      if (!l) return { data: null, error: { message: "not found" } };
      if (l.status !== "undone") {
        const t = l.link?.table;
        if (t === "checkins") { l.status = "undone"; const c = D.checkins.find((x) => x.id === l.link.id); const same = D.ext_logs.filter((x) => x.client_id === l.client_id && x.day === l.day && x.kind === "weight"); const live = same.filter((x) => x.status !== "undone").sort((a, b) => a.created_at < b.created_at ? 1 : -1)[0]; if (live) c.weight = live.data.weight; else { const first = same.sort((a, b) => a.created_at < b.created_at ? -1 : 1)[0]; if (first.link.prev) c.weight = first.link.prev.weight; else D.checkins.splice(D.checkins.indexOf(c), 1); } }
        if (t === "workout_logs") D.workout_logs = D.workout_logs.filter((x) => x.id !== l.link.id);
        if (t === "activity_days") { const d = D.activity_days.find((x) => x.client_id === l.client_id && x.day === l.day); if (d) d.water_ml = Math.max(0, d.water_ml - l.data.ml); }
        l.status = "undone";
      }
      return { data: { id: l.id, status: "undone" }, error: null };
    },
    storage: { from: (b: string) => ({ upload: async (p: string, bytes: Uint8Array) => { (D.files = D.files || []).push({ b, p, n: bytes.length }); return { error: null }; }, createSignedUrl: async (p: string) => ({ data: { signedUrl: `https://signed/${b}/${p}` } }) }) },
  };
}
// a debug endpoint to read the in-memory data in tests
Deno.serve({ port: 8001 }, () => new Response(JSON.stringify(D)));
