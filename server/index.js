const express = require('express');
const fs = require('node:fs');
const path = require('node:path');
const { db } = require('./db');
const {
  hashPassword,
  verifyPassword,
  generateToken,
  parseCookies,
} = require('./auth');

const app = express();
const PORT = Number(process.env.PORT || 3001);
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7;

app.use(express.json());

function formatNow() {
  return new Date().toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function sanitizeUser(row) {
  if (!row) return null;
  const { password_hash: _ignored, ...safe } = row;
  return safe;
}

function extractToken(req) {
  const cookies = parseCookies(req.headers.cookie);
  if (cookies.ums_session) return cookies.ums_session;
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please log in to UMS.' });
  }

  const session = db
    .prepare('SELECT token, user_id, office, expires_at FROM sessions WHERE token = ?')
    .get(token);

  if (!session || new Date(session.expires_at).getTime() < Date.now()) {
    if (session) {
      db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    }
    return res.status(401).json({ error: 'Your UMS session has expired. Please log in again.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE user_id = ?').get(session.user_id);
  if (!user) {
    return res.status(401).json({ error: 'Account not found.' });
  }

  req.user = sanitizeUser(user);
  req.sessionOffice = session.office;
  req.sessionToken = token;
  next();
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'LPU UMS Replica API' });
});

app.post('/api/auth/login', (req, res) => {
  const userId = String(req.body?.userId || '').trim();
  const password = String(req.body?.password || '');
  const office = String(req.body?.office || 'HeadOffice').trim() || 'HeadOffice';

  if (!userId || !password) {
    return res.status(400).json({ error: 'User ID and Password are required.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE UPPER(user_id) = UPPER(?)').get(userId);
  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid User ID or Password. Check your UMS credentials.' });
  }

  const token = generateToken();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS);

  db.prepare(
    'INSERT INTO sessions (token, user_id, office, created_at, expires_at) VALUES (?, ?, ?, ?, ?)'
  ).run(token, user.user_id, office, now.toISOString(), expiresAt.toISOString());

  db.prepare('UPDATE users SET office = ? WHERE user_id = ?').run(office, user.user_id);

  res.cookie('ums_session', token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_MS,
  });

  res.json({
    user: { ...sanitizeUser(user), office },
    office,
  });
});

app.post('/api/auth/logout', (req, res) => {
  const token = extractToken(req);
  if (token) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
  }
  res.clearCookie('ums_session', { path: '/' });
  res.json({ ok: true });
});

app.get('/api/auth/session', (req, res) => {
  const token = extractToken(req);
  if (!token) {
    return res.json({ authenticated: false, user: null });
  }
  const session = db
    .prepare('SELECT token, user_id, office, expires_at FROM sessions WHERE token = ?')
    .get(token);

  if (!session || new Date(session.expires_at).getTime() < Date.now()) {
    if (session) db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    return res.json({ authenticated: false, user: null });
  }

  const user = db.prepare('SELECT * FROM users WHERE user_id = ?').get(session.user_id);
  if (!user) {
    return res.json({ authenticated: false, user: null });
  }

  return res.json({
    authenticated: true,
    user: { ...sanitizeUser(user), office: session.office || user.office },
  });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: { ...req.user, office: req.sessionOffice || req.user.office } });
});

app.post('/api/auth/forgot-password/request', (req, res) => {
  const userId = String(req.body?.userId || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();

  if (!userId || !email) {
    return res.status(400).json({ error: 'Enter both your User ID and Registered Email.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE UPPER(user_id) = UPPER(?)').get(userId);
  if (!user || user.email.toLowerCase() !== email) {
    return res.status(404).json({ error: 'No UMS account matched that User ID and Email.' });
  }

  const otp = String(Math.floor(100000 + Math.random() * 900000));
  const expiresAt = new Date(Date.now() + 1000 * 60 * 10).toISOString();

  db.prepare(`
    INSERT INTO password_resets (user_id, otp, expires_at)
    VALUES (?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET otp = excluded.otp, expires_at = excluded.expires_at
  `).run(user.user_id, otp, expiresAt);

  res.json({
    message: 'Verification OTP generated for your local demo account.',
    demoOtp: otp,
    userId: user.user_id,
  });
});

app.post('/api/auth/forgot-password/reset', (req, res) => {
  const userId = String(req.body?.userId || '').trim();
  const otp = String(req.body?.otp || '').trim();
  const newPassword = String(req.body?.newPassword || '');

  if (!userId || !otp || newPassword.length < 6) {
    return res.status(400).json({ error: 'Valid User ID, 6-digit OTP, and password (min 6 chars) are required.' });
  }

  const resetRow = db
    .prepare('SELECT * FROM password_resets WHERE UPPER(user_id) = UPPER(?)')
    .get(userId);

  if (!resetRow || resetRow.otp !== otp || new Date(resetRow.expires_at).getTime() < Date.now()) {
    return res.status(400).json({ error: 'Invalid or expired OTP code.' });
  }

  const newHash = hashPassword(newPassword);
  db.prepare('UPDATE users SET password_hash = ? WHERE user_id = ?').run(newHash, resetRow.user_id);
  db.prepare('DELETE FROM password_resets WHERE user_id = ?').run(resetRow.user_id);

  res.json({ message: 'Password updated successfully. You can now log in.' });
});

app.post('/api/auth/change-password', requireAuth, (req, res) => {
  const currentPassword = String(req.body?.currentPassword || '');
  const newPassword = String(req.body?.newPassword || '');

  if (!currentPassword || newPassword.length < 6) {
    return res.status(400).json({ error: 'Current password and a new password (min 6 chars) are required.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE user_id = ?').get(req.user.user_id);
  if (!user || !verifyPassword(currentPassword, user.password_hash)) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }

  db.prepare('UPDATE users SET password_hash = ? WHERE user_id = ?').run(
    hashPassword(newPassword),
    req.user.user_id
  );
  res.json({ message: 'Password updated successfully.' });
});

app.get('/api/dashboard/summary', requireAuth, (req, res) => {
  const userId = req.user.user_id;
  const courses = db.prepare('SELECT * FROM courses WHERE user_id = ?').all(userId);

  const totalDelivered = courses.reduce((sum, c) => sum + c.classes_delivered, 0);
  const totalAttended = courses.reduce((sum, c) => sum + c.classes_attended + c.duty_leave, 0);
  const overallAttendance = totalDelivered > 0
    ? Math.min(100, Math.round((totalAttended / totalDelivered) * 1000) / 10)
    : 100;

  const lowAttendanceCourses = courses.filter((c) => {
    const pct = c.classes_delivered > 0 ? ((c.classes_attended + c.duty_leave) / c.classes_delivered) * 100 : 100;
    return pct < 75;
  });

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const todayShort = dayNames[new Date().getDay()];
  const scheduleDay = todayShort === 'Sun' ? 'Mon' : todayShort;
  const todayClasses = db
    .prepare('SELECT * FROM timetable_slots WHERE user_id = ? AND day = ? ORDER BY id ASC')
    .all(userId, scheduleDay);

  const pendingFeesRow = db
    .prepare("SELECT COALESCE(SUM(amount), 0) AS total FROM fees WHERE user_id = ? AND status = 'Pending'")
    .get(userId);

  const openRmsRow = db
    .prepare("SELECT COUNT(*) AS cnt FROM rms_tickets WHERE user_id = ? AND status != 'Resolved'")
    .get(userId);

  const announcements = db
    .prepare(`
      SELECT a.*, CASE WHEN ar.announcement_id IS NOT NULL THEN 1 ELSE 0 END AS is_read
      FROM announcements a
      LEFT JOIN announcement_reads ar ON ar.announcement_id = a.id AND ar.user_id = ?
      ORDER BY a.is_pinned DESC, a.id ASC
    `)
    .all(userId);

  const unreadAnnouncements = announcements.filter((a) => !a.is_read).length;
  const upcomingExams = db
    .prepare('SELECT * FROM exam_seating WHERE user_id = ? ORDER BY exam_date ASC LIMIT 2')
    .all(userId);

  res.json({
    overallAttendance,
    totalCourses: courses.length,
    totalCredits: courses.reduce((s, c) => s + c.credits, 0),
    lowAttendanceCount: lowAttendanceCourses.length,
    lowAttendanceCourses: lowAttendanceCourses.map((c) => ({
      id: c.id,
      code: c.code,
      title: c.title,
      percentage: Math.round(((c.classes_attended + c.duty_leave) / Math.max(1, c.classes_delivered)) * 1000) / 10,
    })),
    scheduleDay,
    isSundayFallback: todayShort === 'Sun',
    todayClasses,
    pendingFeesTotal: pendingFeesRow.total,
    openRmsCount: openRmsRow.cnt,
    unreadAnnouncements,
    latestAnnouncements: announcements.slice(0, 4),
    upcomingExams,
  });
});

app.get('/api/timetable', requireAuth, (req, res) => {
  const slots = db
    .prepare('SELECT * FROM timetable_slots WHERE user_id = ? ORDER BY id ASC')
    .all(req.user.user_id);
  res.json({ slots });
});

app.get('/api/attendance', requireAuth, (req, res) => {
  const courses = db
    .prepare('SELECT * FROM courses WHERE user_id = ? ORDER BY id ASC')
    .all(req.user.user_id)
    .map((c) => {
      const effectiveAttended = Math.min(c.classes_delivered, c.classes_attended + c.duty_leave);
      const percentage = c.classes_delivered > 0
        ? Math.round((effectiveAttended / c.classes_delivered) * 1000) / 10
        : 100;
      return {
        ...c,
        effective_attended: effectiveAttended,
        percentage,
      };
    });
  res.json({ courses });
});

app.post('/api/attendance/:courseId/mark', requireAuth, (req, res) => {
  const courseId = Number(req.params.courseId);
  const status = String(req.body?.status || '');
  if (!['present', 'absent', 'duty_leave'].includes(status)) {
    return res.status(400).json({ error: 'Invalid attendance status.' });
  }

  const course = db
    .prepare('SELECT * FROM courses WHERE id = ? AND user_id = ?')
    .get(courseId, req.user.user_id);

  if (!course) {
    return res.status(404).json({ error: 'Course not found.' });
  }

  let delivered = course.classes_delivered + 1;
  let attended = course.classes_attended;
  let dutyLeave = course.duty_leave;

  if (status === 'present') {
    attended += 1;
  } else if (status === 'duty_leave') {
    dutyLeave += 1;
  }

  db.prepare(
    'UPDATE courses SET classes_delivered = ?, classes_attended = ?, duty_leave = ? WHERE id = ? AND user_id = ?'
  ).run(delivered, attended, dutyLeave, courseId, req.user.user_id);

  const updated = db.prepare('SELECT * FROM courses WHERE id = ?').get(courseId);
  const effectiveAttended = Math.min(updated.classes_delivered, updated.classes_attended + updated.duty_leave);
  const percentage = Math.round((effectiveAttended / Math.max(1, updated.classes_delivered)) * 1000) / 10;

  res.json({
    course: {
      ...updated,
      effective_attended: effectiveAttended,
      percentage,
    },
  });
});

app.get('/api/courses', requireAuth, (req, res) => {
  const rows = db
    .prepare('SELECT * FROM courses WHERE user_id = ? ORDER BY id ASC')
    .all(req.user.user_id);

  const courses = rows.map((c) => ({
    ...c,
    syllabus_units: JSON.parse(c.syllabus_units_json || '[]'),
  }));
  res.json({ courses });
});

app.patch('/api/courses/:courseId/syllabus', requireAuth, (req, res) => {
  const courseId = Number(req.params.courseId);
  const unitIndex = Number(req.body?.unitIndex);
  const completed = Boolean(req.body?.completed);

  const course = db
    .prepare('SELECT * FROM courses WHERE id = ? AND user_id = ?')
    .get(courseId, req.user.user_id);

  if (!course) {
    return res.status(404).json({ error: 'Course not found.' });
  }

  const units = JSON.parse(course.syllabus_units_json || '[]');
  if (!Number.isInteger(unitIndex) || unitIndex < 0 || unitIndex >= units.length) {
    return res.status(400).json({ error: 'Invalid syllabus unit index.' });
  }

  units[unitIndex].completed = completed;
  db.prepare('UPDATE courses SET syllabus_units_json = ? WHERE id = ? AND user_id = ?').run(
    JSON.stringify(units),
    courseId,
    req.user.user_id
  );

  res.json({ courseId, syllabus_units: units });
});

app.get('/api/marks', requireAuth, (req, res) => {
  const records = db
    .prepare('SELECT * FROM marks_records WHERE user_id = ? ORDER BY semester_num DESC, id ASC')
    .all(req.user.user_id);
  res.json({ records, cgpa: req.user.cgpa });
});

app.get('/api/fees', requireAuth, (req, res) => {
  const fees = db
    .prepare('SELECT * FROM fees WHERE user_id = ? ORDER BY status DESC, id ASC')
    .all(req.user.user_id);
  res.json({ fees });
});

app.post('/api/fees/:feeId/pay', requireAuth, (req, res) => {
  const feeId = Number(req.params.feeId);
  const paymentMode = String(req.body?.paymentMode || 'UPI / NetBanking').trim();

  const fee = db
    .prepare('SELECT * FROM fees WHERE id = ? AND user_id = ?')
    .get(feeId, req.user.user_id);

  if (!fee) {
    return res.status(404).json({ error: 'Fee record not found.' });
  }
  if (fee.status === 'Paid') {
    return res.status(400).json({ error: 'This fee installment is already paid.' });
  }

  const receiptNo = `LPU-RCP-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`;
  const paidAt = formatNow();

  db.prepare(
    "UPDATE fees SET status = 'Paid', receipt_no = ?, paid_at = ?, payment_mode = ? WHERE id = ? AND user_id = ?"
  ).run(receiptNo, paidAt, paymentMode, feeId, req.user.user_id);

  const updated = db.prepare('SELECT * FROM fees WHERE id = ?').get(feeId);
  res.json({ fee: updated });
});

app.get('/api/rms', requireAuth, (req, res) => {
  const tickets = db
    .prepare('SELECT * FROM rms_tickets WHERE user_id = ? ORDER BY id DESC')
    .all(req.user.user_id);

  const replyStmt = db.prepare('SELECT * FROM rms_replies WHERE ticket_id = ? ORDER BY id ASC');
  const enriched = tickets.map((t) => ({
    ...t,
    replies: replyStmt.all(t.id),
  }));

  res.json({ tickets: enriched });
});

app.post('/api/rms', requireAuth, (req, res) => {
  const category = String(req.body?.category || '').trim();
  const subject = String(req.body?.subject || '').trim();
  const description = String(req.body?.description || '').trim();
  const priority = ['Normal', 'High'].includes(req.body?.priority) ? req.body.priority : 'Normal';

  if (!category || !subject || !description) {
    return res.status(400).json({ error: 'Category, subject, and description are required.' });
  }

  const nowStr = formatNow();
  const ticketNo = `RMS-${new Date().getFullYear()}-${Math.floor(45000 + Math.random() * 50000)}`;

  const result = db
    .prepare(`
      INSERT INTO rms_tickets (
        ticket_no, user_id, category, subject, description, status, priority, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, 'Open', ?, ?, ?)
    `)
    .run(ticketNo, req.user.user_id, category, subject, description, priority, nowStr, nowStr);

  const ticketId = Number(result.lastInsertRowid);

  db.prepare(
    'INSERT INTO rms_replies (ticket_id, author_name, author_role, message, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(ticketId, req.user.name, req.user.role === 'faculty' ? 'Faculty' : 'Student', description, nowStr);

  db.prepare(
    'INSERT INTO rms_replies (ticket_id, author_name, author_role, message, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(
    ticketId,
    'UMS Relationship Desk',
    'UMS Support',
    `Ticket ${ticketNo} has been logged under ${category} and routed to the concerned department.`,
    nowStr
  );

  const ticket = db.prepare('SELECT * FROM rms_tickets WHERE id = ?').get(ticketId);
  const replies = db.prepare('SELECT * FROM rms_replies WHERE ticket_id = ? ORDER BY id ASC').all(ticketId);

  res.status(201).json({ ticket: { ...ticket, replies } });
});

app.post('/api/rms/:ticketId/replies', requireAuth, (req, res) => {
  const ticketId = Number(req.params.ticketId);
  const message = String(req.body?.message || '').trim();

  if (!message) {
    return res.status(400).json({ error: 'Reply message cannot be empty.' });
  }

  const ticket = db
    .prepare('SELECT * FROM rms_tickets WHERE id = ? AND user_id = ?')
    .get(ticketId, req.user.user_id);

  if (!ticket) {
    return res.status(404).json({ error: 'RMS ticket not found.' });
  }

  const nowStr = formatNow();
  db.prepare(
    'INSERT INTO rms_replies (ticket_id, author_name, author_role, message, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(ticketId, req.user.name, req.user.role === 'faculty' ? 'Faculty' : 'Student', message, nowStr);

  db.prepare('UPDATE rms_tickets SET updated_at = ? WHERE id = ?').run(nowStr, ticketId);

  const updated = db.prepare('SELECT * FROM rms_tickets WHERE id = ?').get(ticketId);
  const replies = db.prepare('SELECT * FROM rms_replies WHERE ticket_id = ? ORDER BY id ASC').all(ticketId);

  res.json({ ticket: { ...updated, replies } });
});

app.patch('/api/rms/:ticketId/status', requireAuth, (req, res) => {
  const ticketId = Number(req.params.ticketId);
  const status = String(req.body?.status || '');
  if (!['Open', 'In Progress', 'Resolved'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }

  const ticket = db
    .prepare('SELECT * FROM rms_tickets WHERE id = ? AND user_id = ?')
    .get(ticketId, req.user.user_id);

  if (!ticket) {
    return res.status(404).json({ error: 'RMS ticket not found.' });
  }

  const nowStr = formatNow();
  db.prepare('UPDATE rms_tickets SET status = ?, updated_at = ? WHERE id = ?').run(
    status,
    nowStr,
    ticketId
  );

  const updated = db.prepare('SELECT * FROM rms_tickets WHERE id = ?').get(ticketId);
  const replies = db.prepare('SELECT * FROM rms_replies WHERE ticket_id = ? ORDER BY id ASC').all(ticketId);
  res.json({ ticket: { ...updated, replies } });
});

app.get('/api/announcements', requireAuth, (req, res) => {
  const rows = db
    .prepare(`
      SELECT a.*, CASE WHEN ar.announcement_id IS NOT NULL THEN 1 ELSE 0 END AS is_read
      FROM announcements a
      LEFT JOIN announcement_reads ar ON ar.announcement_id = a.id AND ar.user_id = ?
      ORDER BY a.is_pinned DESC, a.id ASC
    `)
    .all(req.user.user_id);
  res.json({ announcements: rows });
});

app.post('/api/announcements/:id/read', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const announcement = db.prepare('SELECT id FROM announcements WHERE id = ?').get(id);
  if (!announcement) {
    return res.status(404).json({ error: 'Announcement not found.' });
  }

  const existing = db
    .prepare('SELECT 1 FROM announcement_reads WHERE user_id = ? AND announcement_id = ?')
    .get(req.user.user_id, id);

  if (req.body?.read === false) {
    db.prepare('DELETE FROM announcement_reads WHERE user_id = ? AND announcement_id = ?').run(
      req.user.user_id,
      id
    );
    return res.json({ id, is_read: 0 });
  }

  if (!existing) {
    db.prepare('INSERT INTO announcement_reads (user_id, announcement_id) VALUES (?, ?)').run(
      req.user.user_id,
      id
    );
  }
  res.json({ id, is_read: 1 });
});

app.get('/api/exams', requireAuth, (req, res) => {
  const exams = db
    .prepare('SELECT * FROM exam_seating WHERE user_id = ? ORDER BY exam_date ASC')
    .all(req.user.user_id);
  res.json({ exams });
});

app.patch('/api/profile', requireAuth, (req, res) => {
  const phone = String(req.body?.phone || '').trim();
  const email = String(req.body?.email || '').trim();
  const address = String(req.body?.address || '').trim();

  if (!phone || !email || !address) {
    return res.status(400).json({ error: 'Phone, email, and address are required.' });
  }

  db.prepare('UPDATE users SET phone = ?, email = ?, address = ? WHERE user_id = ?').run(
    phone,
    email,
    address,
    req.user.user_id
  );

  const updated = db.prepare('SELECT * FROM users WHERE user_id = ?').get(req.user.user_id);
  res.json({ user: sanitizeUser(updated) });
});

const distDir = path.resolve(__dirname, '../dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir, { dotfiles: 'allow' }));
  app.use((req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/assets')) return next();
    res.sendFile('index.html', { root: distDir });
  });
}

app.listen(PORT, () => {
  console.log(`LPU UMS Replica API listening on http://localhost:${PORT}`);
});
