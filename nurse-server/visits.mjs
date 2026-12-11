// A nurse's visits, her month, check-in / check-out with the family's PIN, and phone notifications.
import { db, addDays, absMin, pinOpensAbs, fromMin, fmtTime, fmtDateRuns, visitPin, PIN_OPENS_BEFORE_MIN, REMIND_BEFORE_MIN, OVERDUE_AFTER_MIN } from './lib.mjs';

const fail = (status, message) => Object.assign(new Error(message), { status });
const json = (v) => (typeof v === 'string' ? JSON.parse(v) : v);

// Her visits from yesterday (a night shift may still be going) to 2 weeks ahead.
// step: 'check-in' | 'check-out' | 'done'. open: the PIN can be entered now.
export async function nurseVisits(nurseId, now) {
  const [rows] = await db().query(`SELECT s.booking_id, s.date, s.start, s.end, s.shift_type, s.original_nurse_id, op.name AS cover_name,
      c.checked_in_at, c.checked_out_at, cu.name AS family, cu.mobile, b.option_label, b.data
    FROM nurse_shifts s LEFT JOIN shift_checks c ON c.booking_id = s.booking_id AND c.date = s.date
    LEFT JOIN customers cu ON cu.id = s.customer_id LEFT JOIN bookings b ON b.id = s.booking_id
    LEFT JOIN professionals op ON op.id = s.original_nurse_id
    WHERE s.nurse_id = ? AND s.date BETWEEN ? AND ? ORDER BY s.date, s.start`, [nurseId, addDays(now.date, -1), addDays(now.date, 14)]);
  const nowAbs = absMin(now.date, now.time);
  return rows.map((r) => {
    const s = { date: r.date, start: r.start, end: r.end };
    const step = r.checked_out_at ? 'done' : r.checked_in_at ? 'check-out' : 'check-in';
    const opens = step === 'done' ? null : pinOpensAbs(s, step, PIN_OPENS_BEFORE_MIN);
    const a = json(r.data)?.address;
    return {
      bookingId: r.booking_id, date: r.date, start: r.start, end: r.end, shiftType: r.shift_type,
      coverFor: r.original_nurse_id ?? null, coverForName: r.cover_name ?? null,
      family: r.family ?? 'Family', familyPhone: r.mobile ?? '', care: r.option_label ?? 'Newborn nursing',
      address: a ? [a.line1, a.area, a.city].filter(Boolean).join(', ') : '', ...spot(a),
      step, open: opens !== null && nowAbs >= opens, opensAt: opens === null ? null : fromMin(opens),
      checkedInAt: r.checked_in_at?.slice(11, 16) ?? null, checkedOutAt: r.checked_out_at?.slice(11, 16) ?? null,
      endsAbs: pinOpensAbs(s, 'check-out', 0),
    };
  })
    // Yesterday's visits only while a night shift is still going (or not yet checked out).
    .filter((v) => v.date !== addDays(now.date, -1) || v.step === 'check-out' || (v.step === 'check-in' && v.endsAbs > nowAbs))
    .map(({ endsAbs: _e, ...v }) => v);
}

// The exact spot of the family's home for Client location on Home, when the family saved it with "Use my current
// location" in the Cradlewell app; null otherwise (the map then searches the address).
function spot(a) {
  const lat = Number(a?.lat), lng = Number(a?.lng);
  const ok = a?.lat != null && a?.lng != null && Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
  return { lat: ok ? lat : null, lng: ok ? lng : null };
}

// One month (YYYY-MM) of her visits with check-in / check-out times, and her leaves.
export async function nurseMonth(nurseId, month) {
  const from = `${month}-01`;
  const to = addDays(`${addDays(from, 31).slice(0, 7)}-01`, -1);
  const [rows] = await db().query(`SELECT s.booking_id, s.date, s.start, s.end, s.original_nurse_id, op.name AS cover_name,
      c.checked_in_at, c.checked_out_at, cu.name AS family, b.option_label, b.data
    FROM nurse_shifts s LEFT JOIN shift_checks c ON c.booking_id = s.booking_id AND c.date = s.date
    LEFT JOIN customers cu ON cu.id = s.customer_id LEFT JOIN bookings b ON b.id = s.booking_id
    LEFT JOIN professionals op ON op.id = s.original_nurse_id
    WHERE s.nurse_id = ? AND s.date BETWEEN ? AND ? ORDER BY s.date, s.start`, [nurseId, from, to]);
  const [leaves] = await db().query('SELECT from_date, to_date, kind, reason FROM leaves WHERE pro_id = ? AND from_date <= ? AND to_date >= ? ORDER BY from_date',
    [nurseId, to, from]);
  return {
    month,
    visits: rows.map((r) => ({
      bookingId: r.booking_id, date: r.date, start: r.start, end: r.end, coverFor: r.original_nurse_id ?? null, coverForName: r.cover_name ?? null,
      family: r.family ?? 'Family', care: r.option_label ?? 'Newborn nursing', area: json(r.data)?.address?.area ?? '',
      checkedInAt: r.checked_in_at?.slice(11, 16) ?? null, checkedOutAt: r.checked_out_at?.slice(11, 16) ?? null,
      checkedOutOn: r.checked_out_at?.slice(0, 10) ?? null,
    })),
    leaves: leaves.map((l) => ({ from: l.from_date, to: l.to_date, kind: l.kind, reason: l.reason })),
  };
}

// Wrong PINs: 5 tries per visit and step, then 10 minutes' wait (4 digits must not be guessable).
const tries = new Map();

// Checks the PIN the family gave her and records the check-in or check-out. Only the nurse assigned to the visit now
// (usual or backup) is accepted. Answers { ok: true, ... } or { ok: false, error } for a wrong PIN.
export async function verifyPin({ bookingId, date, nurseId, pin, step = 'check-in' }, now) {
  if (!bookingId || !/^\d{4}-\d{2}-\d{2}$/.test(date ?? '')) throw fail(400, 'bookingId and date are required.');
  if (step !== 'check-in' && step !== 'check-out') throw fail(400, "step must be 'check-in' or 'check-out'.");
  const key = `${bookingId}|${date}|${step}`;
  const wait = () => fail(429, 'Too many wrong PINs. Please wait 10 minutes and try again.');
  if (tries.get(key)?.until > Date.now()) throw wait();
  const [[s]] = await db().query('SELECT * FROM nurse_shifts WHERE booking_id = ? AND date = ?', [bookingId, date]);
  if (!s) throw fail(404, 'No visit found for this booking and date.');
  if (s.nurse_id !== nurseId) throw fail(403, 'This visit is assigned to another nurse.');
  const [[c]] = await db().query('SELECT * FROM shift_checks WHERE booking_id = ? AND date = ?', [bookingId, date]);
  if (step === 'check-out' && !c?.checked_in_at) throw fail(409, 'Check in first: this visit has not started yet.');
  if (step === 'check-in' && c?.checked_out_at) throw fail(409, 'This visit is already finished.');
  const opens = pinOpensAbs(s, step, PIN_OPENS_BEFORE_MIN);
  if (absMin(now.date, now.time) < opens) {
    throw fail(409, `${step === 'check-in' ? 'Check-in' : 'Check-out'} opens at ${fmtTime(fromMin(opens))}, ${PIN_OPENS_BEFORE_MIN} minutes before the shift ${step === 'check-in' ? 'starts' : 'ends'}.`);
  }
  // Counted and compared with no waiting in between, so PINs sent at the same moment cannot all get past the limit.
  const t = tries.get(key) ?? { n: 0, until: 0 };
  if (t.until > Date.now()) throw wait();
  if (String(pin ?? '').trim() !== visitPin(bookingId, date, step)) {
    t.n += 1;
    if (t.n >= 5) { t.n = 0; t.until = Date.now() + 10 * 60e3; }
    tries.set(key, t);
    if (tries.size > 5000) for (const [k, v] of tries) if (v.until <= Date.now() && !v.n) tries.delete(k);
    return { ok: false, error: `That PIN is not right. Ask the family for the ${step} PIN shown in their Cradlewell app.` };
  }
  tries.delete(key);
  const at = `${now.date} ${now.time}:00`;
  const already = step === 'check-in' ? !!c?.checked_in_at : !!c?.checked_out_at;
  if (!already) {
    if (step === 'check-in') {
      await db().query('INSERT IGNORE INTO shift_checks (booking_id, date, checked_in_at, checked_in_by) VALUES (?,?,?,?)', [bookingId, date, at, nurseId]);
    } else {
      await db().query('UPDATE shift_checks SET checked_out_at = ?, checked_out_by = ? WHERE booking_id = ? AND date = ? AND checked_out_at IS NULL', [at, nurseId, bookingId, date]);
    }
    // The family's app reloads (it shows the next PIN), and so does the Cradlewell dashboard.
    await db().query('UPDATE customers SET version = version + 1 WHERE id = ?', [s.customer_id]);
    await db().query("INSERT INTO meta (k, v) VALUES ('profiles', 1) ON DUPLICATE KEY UPDATE v = v + 1");
  }
  const [[done]] = await db().query('SELECT * FROM shift_checks WHERE booking_id = ? AND date = ?', [bookingId, date]);
  return { ok: true, step, already, checkedInAt: done.checked_in_at, checkedOutAt: done.checked_out_at,
    visit: { bookingId, date, start: s.start, end: s.end, shiftType: s.shift_type, coverFor: s.original_nurse_id ?? null } };
}

// --- phone notifications through Expo's push service --------------------------------------------------------------------
//   'new'       a visit assigned to her that has not ended (new booking, backup or replacement)
//   'check-in'  from REMIND_BEFORE_MIN before the start until the end, while she has not checked in
//   'check-out' from REMIND_BEFORE_MIN before the end until the end, once she has checked in and not yet out
//   'overdue'   OVERDUE_AFTER_MIN after the end, when she checked in and has still not checked out
export function dueAlerts(visits, now) {
  const at = absMin(now.date, now.time);
  const due = [];
  for (const v of visits) {
    const end = pinOpensAbs(v, 'check-out', 0);
    if (v.checkedOut) continue;
    if (end <= at) {
      if (v.checkedIn && at >= end + OVERDUE_AFTER_MIN) due.push({ ...v, kind: 'overdue' });
      continue;
    }
    if (!v.checkedIn) due.push({ ...v, kind: 'new' });
    if (!v.checkedIn && at >= pinOpensAbs(v, 'check-in', REMIND_BEFORE_MIN)) due.push({ ...v, kind: 'check-in' });
    if (v.checkedIn && at >= end - REMIND_BEFORE_MIN) due.push({ ...v, kind: 'check-out' });
  }
  return due;
}

export const validPushToken = (t) => /^Expo(nent)?PushToken\[[\w-]{1,200}\]$/.test(String(t ?? ''));
export const testPushes = []; // NURSE_PUSH_TEST=1: kept here instead of sent

function message(kind, visits) {
  const v = visits[0];
  if (kind === 'new') {
    return { title: visits.length > 1 ? `${visits.length} new visits assigned` : 'New visit assigned',
      body: `${v.family}, ${fmtDateRuns(visits.map((x) => x.date))}, ${fmtTime(v.start)} – ${fmtTime(v.end)}.` };
  }
  if (kind === 'overdue') return { title: 'Visit still open', body: `Your visit with ${v.family} ended at ${fmtTime(v.end)}. Ask them for the check-out PIN and check out now.` };
  if (kind === 'check-in') return { title: `Visit at ${fmtTime(v.start)}`, body: `Ask ${v.family} for the check-in PIN and enter it in the app to start the shift.` };
  return { title: `Visit ends at ${fmtTime(v.end)}`, body: `Ask ${v.family} for the check-out PIN and enter it in the app to end the shift.` };
}

// Expo takes up to 100 messages per request. A phone that no longer takes notifications is forgotten.
export async function push(messages) {
  if (process.env.NURSE_PUSH_TEST === '1') { testPushes.push(...messages); return; }
  for (let i = 0; i < messages.length; i += 100) {
    const batch = messages.slice(i, i + 100);
    const r = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST', body: JSON.stringify(batch), signal: AbortSignal.timeout(15000),
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    });
    if (!r.ok) throw new Error(`Expo push answered ${r.status}`);
    const { data = [] } = await r.json();
    const gone = batch.filter((_, k) => data[k]?.details?.error === 'DeviceNotRegistered').map((m) => m.to);
    if (gone.length) await db().query('DELETE FROM nurse_devices WHERE token IN (?)', [gone]);
  }
}

// Sends what is due now; each alert is recorded in nurse_alerts first (unique key), so it is sent once.
export async function alertPass(now) {
  const from = addDays(now.date, -1);
  const [rows] = await db().query(`SELECT s.booking_id, s.date, s.start, s.end, s.nurse_id, cu.name AS family, c.checked_in_at, c.checked_out_at
    FROM nurse_shifts s LEFT JOIN shift_checks c ON c.booking_id = s.booking_id AND c.date = s.date LEFT JOIN customers cu ON cu.id = s.customer_id
    WHERE s.date >= ? ORDER BY s.date, s.start`, [from]);
  const due = dueAlerts(rows.map((r) => ({ bookingId: r.booking_id, date: r.date, start: r.start, end: r.end, nurseId: r.nurse_id,
    family: r.family ?? 'the family', checkedIn: !!r.checked_in_at, checkedOut: !!r.checked_out_at })), now);
  if (!due.length) return [];
  const key = (a) => `${a.bookingId}|${a.date}|${a.nurseId}|${a.kind}`;
  const [done] = await db().query('SELECT booking_id, date, nurse_id, kind FROM nurse_alerts WHERE date >= ?', [from]);
  const sent = new Set(done.map((d) => key({ bookingId: d.booking_id, date: d.date, nurseId: d.nurse_id, kind: d.kind })));
  const mine = [];
  for (const a of due.filter((x) => !sent.has(key(x)))) {
    const [r] = await db().query('INSERT IGNORE INTO nurse_alerts (booking_id, date, nurse_id, kind, sent_at) VALUES (?,?,?,?,NOW())', [a.bookingId, a.date, a.nurseId, a.kind]);
    if (r.affectedRows === 1) mine.push(a);
  }
  if (!mine.length) return [];
  const [devices] = await db().query("SELECT d.token, d.nurse_id FROM nurse_devices d JOIN nurse_app_links l ON l.nurse_id = d.nurse_id AND l.state = 'approved' WHERE d.nurse_id IN (?)",
    [[...new Set(mine.map((a) => a.nurseId))]]);
  // New visits of one booking go in one message; reminders are one per visit.
  const groups = new Map();
  for (const a of mine) {
    const g = `${a.nurseId}|${a.kind}|${a.bookingId}|${a.kind === 'new' ? '' : a.date}`;
    groups.set(g, [...(groups.get(g) ?? []), a]);
  }
  const messages = [...groups.values()].flatMap((vs) => devices.filter((d) => d.nurse_id === vs[0].nurseId).map((d) => ({
    to: d.token, ...message(vs[0].kind, vs), sound: 'default', channelId: 'default', priority: 'high',
    data: { kind: vs[0].kind, bookingId: vs[0].bookingId, date: vs[0].date },
  })));
  try {
    if (messages.length) await push(messages);
  } catch (e) { // not sent: tried again next minute
    for (const a of mine) await db().query('DELETE FROM nurse_alerts WHERE booking_id = ? AND date = ? AND nurse_id = ? AND kind = ?', [a.bookingId, a.date, a.nurseId, a.kind]);
    throw e;
  }
  await db().query('DELETE FROM nurse_alerts WHERE date < ?', [addDays(now.date, -30)]);
  return messages;
}
