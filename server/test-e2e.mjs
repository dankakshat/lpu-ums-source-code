import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEST_PORT = 3099;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;
const TMP_DB = path.join(os.tmpdir(), `lpu-ums-test-${Date.now()}.db`);

async function waitForServer(timeoutMs = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${BASE_URL}/api/health`);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('Server did not become ready in time');
}

function extractCookie(setCookieHeader) {
  if (!setCookieHeader) return '';
  return setCookieHeader.split(';')[0];
}

async function runTests() {
  const serverProc = spawn('node', ['--no-warnings', path.join(__dirname, 'index.js')], {
    env: { ...process.env, PORT: String(TEST_PORT), UMS_DB_PATH: TMP_DB },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let stderrLog = '';
  serverProc.stderr.on('data', (chunk) => {
    stderrLog += chunk.toString();
  });

  try {
    await waitForServer();

    // 1. SPA routes must all return HTTP 200 with built HTML (no dotfile 404 regression)
    for (const route of ['/', '/lpuums', '/forgot-password', '/portal/econnect', '/dashboard']) {
      const res = await fetch(`${BASE_URL}${route}`);
      assert.equal(res.status, 200, `Expected 200 for SPA route ${route}, got ${res.status}`);
      const html = await res.text();
      assert.ok(html.includes('<div id="root"></div>'), `Missing React root on ${route}`);
    }

    // 2. Unauthenticated session check returns 200 authenticated:false
    const sessUnauth = await fetch(`${BASE_URL}/api/auth/session`).then((r) => r.json());
    assert.equal(sessUnauth.authenticated, false);
    assert.equal(sessUnauth.user, null);

    // 3. Protected endpoint rejects unauthenticated access with 401
    const unauthDash = await fetch(`${BASE_URL}/api/dashboard/summary`);
    assert.equal(unauthDash.status, 401);

    // 4. Invalid login returns 401
    const badLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: '12214567', password: 'WrongPassword', office: 'HeadOffice' }),
    });
    assert.equal(badLogin.status, 401);

    // 5. Valid Student login returns 200 + session cookie
    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: '12214567', password: 'Student@123', office: 'Punjab_CA1' }),
    });
    assert.equal(loginRes.status, 200);
    const cookie = extractCookie(loginRes.headers.get('set-cookie'));
    assert.ok(cookie.startsWith('ums_session='), 'Expected ums_session cookie');
    const loginData = await loginRes.json();
    assert.equal(loginData.user.user_id, '12214567');
    assert.equal(loginData.user.office, 'Punjab_CA1');

    const authHeaders = { 'Content-Type': 'application/json', Cookie: cookie };

    // 6. Session endpoint now authenticates
    const sessAuth = await fetch(`${BASE_URL}/api/auth/session`, { headers: authHeaders }).then((r) =>
      r.json()
    );
    assert.equal(sessAuth.authenticated, true);
    assert.equal(sessAuth.user.name, 'Aarav Sharma');

    // 7. Dashboard summary aggregates seeded data
    const summary = await fetch(`${BASE_URL}/api/dashboard/summary`, { headers: authHeaders }).then(
      (r) => r.json()
    );
    assert.equal(summary.totalCourses, 6);
    assert.ok(summary.lowAttendanceCount >= 1);
    assert.equal(summary.pendingFeesTotal, 87000);

    // 8. Attendance mark updates SQLite & persists across reads
    const attBefore = await fetch(`${BASE_URL}/api/attendance`, { headers: authHeaders }).then((r) =>
      r.json()
    );
    const cse322 = attBefore.courses.find((c) => c.code === 'CSE322');
    assert.ok(cse322);
    const markRes = await fetch(`${BASE_URL}/api/attendance/${cse322.id}/mark`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ status: 'present' }),
    });
    assert.equal(markRes.status, 200);
    const attAfter = await fetch(`${BASE_URL}/api/attendance`, { headers: authHeaders }).then((r) =>
      r.json()
    );
    const cse322After = attAfter.courses.find((c) => c.code === 'CSE322');
    assert.equal(cse322After.classes_delivered, cse322.classes_delivered + 1);
    assert.equal(cse322After.classes_attended, cse322.classes_attended + 1);

    // 9. Syllabus toggle persists
    const coursesRes = await fetch(`${BASE_URL}/api/courses`, { headers: authHeaders }).then((r) =>
      r.json()
    );
    const firstCourse = coursesRes.courses[0];
    const unitToggle = await fetch(`${BASE_URL}/api/courses/${firstCourse.id}/syllabus`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ unitIndex: 5, completed: true }),
    }).then((r) => r.json());
    assert.equal(unitToggle.syllabus_units[5].completed, true);

    // 10. Timetable, Marks, Exams load cleanly
    const timetable = await fetch(`${BASE_URL}/api/timetable`, { headers: authHeaders }).then((r) =>
      r.json()
    );
    assert.ok(timetable.slots.length > 10);
    const marks = await fetch(`${BASE_URL}/api/marks`, { headers: authHeaders }).then((r) =>
      r.json()
    );
    assert.ok(marks.records.length > 5);
    const exams = await fetch(`${BASE_URL}/api/exams`, { headers: authHeaders }).then((r) =>
      r.json()
    );
    assert.ok(exams.exams.length >= 4);

    // 11. Fee payment updates status & generates receipt
    const feesBefore = await fetch(`${BASE_URL}/api/fees`, { headers: authHeaders }).then((r) =>
      r.json()
    );
    const pendingFee = feesBefore.fees.find((f) => f.status === 'Pending');
    assert.ok(pendingFee);
    const payRes = await fetch(`${BASE_URL}/api/fees/${pendingFee.id}/pay`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ paymentMode: 'UPI / NetBanking' }),
    }).then((r) => r.json());
    assert.equal(payRes.fee.status, 'Paid');
    assert.ok(payRes.fee.receipt_no.startsWith('LPU-RCP-'));

    // 12. RMS create ticket, post reply, resolve ticket
    const rmsCreated = await fetch(`${BASE_URL}/api/rms`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        category: 'Academics / Attendance',
        subject: 'E2E Test Ticket',
        description: 'Testing persistent RMS workflow',
        priority: 'High',
      }),
    }).then((r) => r.json());
    assert.equal(rmsCreated.ticket.status, 'Open');
    assert.equal(rmsCreated.ticket.replies.length, 2);

    const rmsReply = await fetch(`${BASE_URL}/api/rms/${rmsCreated.ticket.id}/replies`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ message: 'Student follow-up note' }),
    }).then((r) => r.json());
    assert.equal(rmsReply.ticket.replies.length, 3);

    const rmsResolve = await fetch(`${BASE_URL}/api/rms/${rmsCreated.ticket.id}/status`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ status: 'Resolved' }),
    }).then((r) => r.json());
    assert.equal(rmsResolve.ticket.status, 'Resolved');

    // 13. Announcements read toggle & Profile update
    const anns = await fetch(`${BASE_URL}/api/announcements`, { headers: authHeaders }).then((r) =>
      r.json()
    );
    assert.ok(anns.announcements.length >= 5);
    const readRes = await fetch(`${BASE_URL}/api/announcements/${anns.announcements[0].id}/read`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ read: true }),
    }).then((r) => r.json());
    assert.equal(readRes.is_read, 1);

    const profRes = await fetch(`${BASE_URL}/api/profile`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({
        phone: '+91 98765-00001',
        email: 'aarav.12214567@lpu.in',
        address: 'Phagwara, Punjab',
      }),
    }).then((r) => r.json());
    assert.equal(profRes.user.phone, '+91 98765-00001');

    // 14. Forgot password OTP + reset + login with new password
    const otpReq = await fetch(`${BASE_URL}/api/auth/forgot-password/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: '12308912', email: 'priya.12308912@lpu.in' }),
    }).then((r) => r.json());
    assert.ok(/^\d{6}$/.test(otpReq.demoOtp));

    const resetRes = await fetch(`${BASE_URL}/api/auth/forgot-password/reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: '12308912',
        otp: otpReq.demoOtp,
        newPassword: 'NewPass@456',
      }),
    });
    assert.equal(resetRes.status, 200);

    const loginReset = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: '12308912', password: 'NewPass@456' }),
    });
    assert.equal(loginReset.status, 200);

    // 15. Faculty login + logout clears session
    const facLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'F10421', password: 'Faculty@123' }),
    });
    assert.equal(facLogin.status, 200);

    await fetch(`${BASE_URL}/api/auth/logout`, { method: 'POST', headers: authHeaders });
    const afterLogout = await fetch(`${BASE_URL}/api/dashboard/summary`, { headers: authHeaders });
    assert.equal(afterLogout.status, 401);

    console.log('ALL 15 END-TO-END API, AUTH, SPA & SQLITE PERSISTENCE CHECKS PASSED.');
  } finally {
    serverProc.kill();
    for (const ext of ['', '-wal', '-shm']) {
      try {
        fs.unlinkSync(`${TMP_DB}${ext}`);
      } catch {
        // ignore
      }
    }
    if (stderrLog.trim()) {
      console.error('Server stderr:', stderrLog);
    }
  }
}

runTests().catch((err) => {
  console.error('E2E Test Failed:', err);
  process.exit(1);
});
