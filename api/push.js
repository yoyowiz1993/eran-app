// Sends Web Push notifications. Called only by the database (pg_net) with the subscriptions,
// the message and the app's VAPID keys, so no secrets live in Vercel.
// GET /api/push?op=keys returns a fresh VAPID key pair (used once, by the database, at setup).
import webpush from 'web-push';

const PUSH_HOSTS = [/(^|\.)fcm\.googleapis\.com$/, /(^|\.)push\.services\.mozilla\.com$/, /(^|\.)push\.apple\.com$/, /(^|\.)notify\.windows\.com$/, /(^|\.)android\.googleapis\.com$/];
const okEndpoint = u => { try { const h = new URL(u); return h.protocol === 'https:' && PUSH_HOSTS.some(r => r.test(h.hostname)); } catch { return false; } };

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET' && req.query.op === 'keys') return res.status(200).json(webpush.generateVAPIDKeys());
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { return res.status(400).json({ error: 'json' }); } }
  const { vapid, subs, payload } = b || {};
  if (!vapid || !vapid.publicKey || !vapid.privateKey || !Array.isArray(subs) || !payload) return res.status(400).json({ error: 'bad request' });
  const list = subs.filter(s => s && okEndpoint(s.endpoint) && s.p256dh && s.auth).slice(0, 50);
  const body = JSON.stringify({ title: String(payload.title || '').slice(0, 120), body: String(payload.body || '').slice(0, 300), url: String(payload.url || '/').slice(0, 200), tag: String(payload.tag || '').slice(0, 60) });
  const opts = { vapidDetails: { subject: 'https://eran-app-nine.vercel.app', publicKey: vapid.publicKey, privateKey: vapid.privateKey }, TTL: 86400, urgency: 'high' };
  const gone = [];
  let sent = 0;
  await Promise.all(list.map(s => webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, body, opts)
    .then(() => { sent++; })
    .catch(e => { if (e && (e.statusCode === 404 || e.statusCode === 410)) gone.push(s.endpoint); })));
  return res.status(200).json({ sent, gone });
}
