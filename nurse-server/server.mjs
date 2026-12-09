// The nurse app's own server (separate from the Cradlewell app). Start: `npm start` in this folder.
// The nurse app (EXPO_PUBLIC_CRADLEWELL_URL) calls:
//   POST /api/app/nurse/link    { token, phone }   her sign-in on the nurse app's sign-in server -> { nurse: { nurseId, name, token } }
//   GET  /api/app/nurse/visits                     her visits (yesterday to 2 weeks ahead)
//   GET  /api/app/nurse/month?month=YYYY-MM        one month of visits and leaves (Schedule, Attendance)
//   POST /api/app/nurse/check   { bookingId, date, step, pin }   check in / out with the family's PIN
//   POST /api/app/nurse/device  { pushToken }      her phone, for notifications
// Visits come from the Cradlewell database (nurse_shifts), so a booking, a backup nurse or a date change made in the
// Cradlewell dashboard shows in the nurse app within seconds.
import { createServer } from 'node:http';
import { db, setup, now, mobile10, nurseKey, nurseToken, nurseClaim, nurseTokenValid } from './lib.mjs';
import { nurseVisits, nurseMonth, verifyPin, alertPass, validPushToken, testPushes } from './visits.mjs';

const PORT = Number(process.env.PORT || 5180);
const NURSE_BACKEND = (process.env.NURSE_BACKEND_URL || 'https://prod.cradlewell.com').replace(/\/$/, '');
const fail = (status, message) => Object.assign(new Error(message), { status });

// --- the signed-in nurse ----------------------------------------------------------------------------------------------
async function nurseOnly(req) {
  const claim = nurseClaim(/^Bearer (\S+)$/.exec(req.headers.authorization ?? '')?.[1]);
  if (claim) {
    const [[n]] = await db().query(`SELECT p.id, p.name, p.phone, p.email, l.state FROM professionals p
      LEFT JOIN nurse_app_links l ON l.nurse_id = p.id WHERE p.id = ? AND p.kind = 'nurse' AND p.active = 1`, [claim.id]);
    if (n?.state === 'approved' && mobile10(n.phone).length === 10 && nurseTokenValid(claim, nurseKey(n))) return n;
  }
  throw fail(401, 'Please sign in again.');
}

// Sign-in attempts per address: 30 an hour.
const hits = new Map();
function rateLimit(ip) {
  const t = Date.now(), h = (hits.get(ip) ?? []).filter((x) => x > t - 3600e3);
  if (h.length >= 30) throw fail(429, 'Too many tries. Please wait a while and try again.');
  hits.set(ip, [...h, t]);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((x) => x > t - 3600e3)) hits.delete(k);
}

// Approval is decided on the nurse app's sign-in server: its profile field NURSE_APPROVAL_FIELD, else the first of these it has.
const APPROVAL_FIELDS = process.env.NURSE_APPROVAL_FIELD ? [process.env.NURSE_APPROVAL_FIELD]
  : ['isApproved', 'approved', 'isVerified', 'verified', 'approvalStatus', 'profileStatus', 'status'];
function approvedThere(pr) {
  const f = APPROVAL_FIELDS.find((k) => pr[k] !== undefined && pr[k] !== null);
  if (!f) { console.log('Nurse link: no approval field in the sign-in server profile. Fields:', Object.keys(pr).join(', ')); return false; }
  return pr[f] === true || /^(true|1|approved|active|verified|accepted)$/i.test(String(pr[f]));
}
const lowEmail = (v) => String(v ?? '').trim().toLowerCase();

// Her sign-in on the nurse app's sign-in server (mobile number checked there with a text code) becomes a sign-in here when
// her mobile number and email are those of one active nurse in the Cradlewell dashboard and her account is approved there.
// 403 while she waits for approval; 404 when nothing matches.
async function link(req, body) {
  rateLimit(req.socket.remoteAddress ?? '');
  const token = String(body?.token ?? '');
  if (!token || token.length > 4000) throw fail(400, 'token is required.');
  let r;
  try {
    r = await fetch(`${NURSE_BACKEND}/nurse/get-nurse`, { signal: AbortSignal.timeout(10000), headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } });
  } catch { throw fail(503, 'Could not reach the sign-in server. Please try again.'); }
  if (r.status !== 200) throw fail(401, 'Please sign in again.');
  const data = await r.json().catch(() => ({}));
  const pr = { ...data, ...(data?.profile ?? data?.nurse) };
  const mobile = mobile10(pr.phoneNumber ?? pr.phone ?? pr.mobile ?? pr.mobileNumber ?? body?.phone);
  const email = lowEmail(pr.email ?? pr.emailId);
  // Testing only (NURSE_LINK_TRUST_APP=1): no approval needed, and with no email the match is by mobile alone.
  // That mobile may come from the app itself, so never turn this on for real nurses.
  const trustApp = process.env.NURSE_LINK_TRUST_APP === '1';
  if (mobile.length !== 10 || (!email && !trustApp)) {
    console.log('Nurse link: no mobile number or email in the sign-in server profile. Fields:', Object.keys(pr).join(', '));
    throw fail(404, 'Your mobile number or email could not be read. Please add them to your profile or contact the care team.');
  }
  const [rows] = await db().query("SELECT id, name, email, phone FROM professionals WHERE kind = 'nurse' AND active = 1");
  const n = rows.find((x) => mobile10(x.phone) === mobile && ((trustApp && !email) || lowEmail(x.email) === email));
  if (!n) {
    await db().query(`INSERT INTO nurse_app_unmatched (k, name, email, phone, tried_at) VALUES (?,?,?,?,NOW())
      ON DUPLICATE KEY UPDATE name = VALUES(name), tried_at = NOW()`,
    [`${email}|${mobile}`.slice(0, 200), String(pr.fullName ?? pr.name ?? '').slice(0, 120) || null, email.slice(0, 160), mobile]);
    await db().query('DELETE FROM nurse_app_unmatched WHERE tried_at < NOW() - INTERVAL 30 DAY');
    throw fail(404, 'Your mobile number and email do not match a Cradlewell nurse. Please ask the care team to check them.');
  }
  const state = trustApp || approvedThere(pr) ? 'approved' : 'pending';
  await db().query('INSERT INTO nurse_app_links (nurse_id, state, linked_at) VALUES (?,?,NOW()) ON DUPLICATE KEY UPDATE state = VALUES(state), linked_at = NOW()', [n.id, state]);
  if (state !== 'approved') throw fail(403, 'Your account is waiting for approval. You can use the app once the care team approves it.');
  return { nurse: { nurseId: n.id, name: n.name, token: nurseToken(n.id, nurseKey(n)) } };
}

// --- routes -------------------------------------------------------------------------------------------------------------
const routes = {
  'GET /api/health': async () => ({ ok: true }),
  'POST /api/app/nurse/link': ({ req, body }) => link(req, body),
  'GET /api/app/nurse/visits': async ({ req }) => {
    const n = await nurseOnly(req);
    const t = now();
    const [[{ done }]] = await db().query('SELECT COUNT(*) AS done FROM shift_checks WHERE checked_out_by = ?', [n.id]);
    return { nurse: { id: n.id, name: n.name, phone: n.phone ?? '', email: n.email }, now: t, done: Number(done), visits: await nurseVisits(n.id, t) };
  },
  'GET /api/app/nurse/month': async ({ req, query }) => {
    const n = await nurseOnly(req);
    const t = now();
    const month = query.get('month') || t.date.slice(0, 7);
    if (!/^20\d\d-(0[1-9]|1[0-2])$/.test(month)) throw fail(400, 'month must be YYYY-MM.');
    return { now: t, ...await nurseMonth(n.id, month) };
  },
  'POST /api/app/nurse/check': async ({ req, body }) => {
    const n = await nurseOnly(req);
    return verifyPin({ ...(body ?? {}), nurseId: n.id }, now());
  },
  'POST /api/app/nurse/device': async ({ req, body }) => {
    const n = await nurseOnly(req);
    const t = String(body?.pushToken ?? '');
    if (!validPushToken(t)) throw fail(400, 'pushToken must be an Expo push token.');
    await db().query('INSERT INTO nurse_devices (token, nurse_id, updated_at) VALUES (?,?,NOW()) ON DUPLICATE KEY UPDATE nurse_id = VALUES(nurse_id), updated_at = NOW()', [t, n.id]);
    return { ok: true };
  },
};
// Tests only (NURSE_PUSH_TEST=1): run the notification check now; answers what was "sent" to one phone.
if (process.env.NURSE_PUSH_TEST === '1') {
  routes['POST /api/test/nurse-alerts'] = async ({ query }) => {
    await alertPass(now());
    return { sent: testPushes.filter((m) => m.to === query.get('to')) };
  };
}

async function readJson(req) {
  let size = 0;
  const chunks = [];
  for await (const c of req) {
    size += c.length;
    if (size > 64 * 1024) throw fail(413, 'Request too large.');
    chunks.push(c);
  }
  if (!chunks.length) return {};
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { throw fail(400, 'Request body must be JSON.'); }
}

const server = createServer(async (req, res) => {
  const send = (status, body) => {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(body));
  };
  const url = new URL(req.url, 'http://x');
  const handler = routes[`${req.method} ${url.pathname}`];
  if (!handler) return send(404, { error: 'Not found.' });
  try {
    const body = req.method === 'POST' ? await readJson(req) : undefined;
    send(200, await handler({ req, body, query: url.searchParams }));
  } catch (e) {
    if (!e.status) console.error(e);
    send(e.status ?? 500, { error: e.status ? e.message : 'Something went wrong. Please try again.' });
  }
});

await setup();
server.listen(PORT, () => console.log(`Nurse server on http://localhost:${PORT}`));

// Notifications (new visits, check-in and check-out reminders), once a minute.
let alerting = false;
setInterval(async () => {
  if (alerting) return;
  alerting = true;
  try { await alertPass(now()); } catch (e) { console.log('Nurse notifications failed:', e.message); } finally { alerting = false; }
}, Number(process.env.NURSE_ALERT_TICK_MS ?? 60000)).unref();
