const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { hashPassword } = require('./auth');

const DB_PATH = process.env.UMS_DB_PATH || path.join(__dirname, 'ums.db');
const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL,
      office TEXT NOT NULL DEFAULT 'HeadOffice',
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      program TEXT NOT NULL,
      batch TEXT NOT NULL,
      section TEXT NOT NULL,
      semester INTEGER NOT NULL,
      cgpa REAL NOT NULL,
      hostel TEXT NOT NULL,
      mentor_name TEXT NOT NULL,
      mentor_uid TEXT NOT NULL,
      mentor_email TEXT NOT NULL,
      avatar_initials TEXT NOT NULL,
      dob TEXT NOT NULL,
      address TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      office TEXT NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS password_resets (
      user_id TEXT PRIMARY KEY,
      otp TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      term TEXT NOT NULL,
      code TEXT NOT NULL,
      title TEXT NOT NULL,
      course_type TEXT NOT NULL,
      credits REAL NOT NULL,
      faculty_name TEXT NOT NULL,
      faculty_uid TEXT NOT NULL,
      room TEXT NOT NULL,
      classes_delivered INTEGER NOT NULL,
      classes_attended INTEGER NOT NULL,
      duty_leave INTEGER NOT NULL DEFAULT 0,
      syllabus_units_json TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS timetable_slots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      day TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      course_code TEXT NOT NULL,
      course_title TEXT NOT NULL,
      slot_type TEXT NOT NULL,
      room TEXT NOT NULL,
      faculty_name TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS marks_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      term TEXT NOT NULL,
      semester_num INTEGER NOT NULL,
      course_code TEXT NOT NULL,
      course_title TEXT NOT NULL,
      credits REAL NOT NULL,
      ca_score REAL NOT NULL,
      ca_max REAL NOT NULL,
      mte_score REAL NOT NULL,
      mte_max REAL NOT NULL,
      ete_score REAL NOT NULL,
      ete_max REAL NOT NULL,
      grade TEXT NOT NULL,
      grade_point REAL NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS fees (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      term TEXT NOT NULL,
      category TEXT NOT NULL,
      amount INTEGER NOT NULL,
      due_date TEXT NOT NULL,
      status TEXT NOT NULL,
      receipt_no TEXT,
      paid_at TEXT,
      payment_mode TEXT,
      FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS rms_tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_no TEXT UNIQUE NOT NULL,
      user_id TEXT NOT NULL,
      category TEXT NOT NULL,
      subject TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL,
      priority TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS rms_replies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_id INTEGER NOT NULL,
      author_name TEXT NOT NULL,
      author_role TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (ticket_id) REFERENCES rms_tickets(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS announcements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      issued_by TEXT NOT NULL,
      published_at TEXT NOT NULL,
      summary TEXT NOT NULL,
      body TEXT NOT NULL,
      is_pinned INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS announcement_reads (
      user_id TEXT NOT NULL,
      announcement_id INTEGER NOT NULL,
      PRIMARY KEY (user_id, announcement_id),
      FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
      FOREIGN KEY (announcement_id) REFERENCES announcements(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS exam_seating (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      exam_name TEXT NOT NULL,
      course_code TEXT NOT NULL,
      course_title TEXT NOT NULL,
      exam_date TEXT NOT NULL,
      reporting_time TEXT NOT NULL,
      exam_time TEXT NOT NULL,
      block_room TEXT NOT NULL,
      seat_no TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
    );
  `);
}

function seedIfEmpty() {
  const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM users').get();
  if (countRow.cnt > 0) return;

  const insertUser = db.prepare(`
    INSERT INTO users (
      user_id, password_hash, role, office, name, email, phone,
      program, batch, section, semester, cgpa, hostel,
      mentor_name, mentor_uid, mentor_email, avatar_initials, dob, address
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const studentPass = hashPassword('Student@123');
  const facultyPass = hashPassword('Faculty@123');

  insertUser.run(
    '12214567', studentPass, 'student', 'HeadOffice',
    'Aarav Sharma', 'aarav.12214567@lpu.in', '+91 98765-43210',
    'P132 :: B.Tech. (Computer Science and Engineering)', '2022 - 2026', 'K22FG', 7, 8.64,
    'BH-5 • Floor 4 • Room 412',
    'Dr. Rajinder Singh Gill', '24819', 'rajinder.24819@lpu.co.in',
    'AS', '2004-08-14', 'Sector 21, Chandigarh, India'
  );

  insertUser.run(
    '12308912', studentPass, 'student', 'HeadOffice',
    'Priya Verma', 'priya.12308912@lpu.in', '+91 98123-77410',
    'P124 :: Bachelor of Business Administration (BBA)', '2023 - 2026', 'Q23AB', 5, 8.91,
    'GH-3 • Floor 2 • Room 208',
    'Prof. Meenakshi Malhotra', '27104', 'meenakshi.27104@lpu.co.in',
    'PV', '2005-02-22', 'Model Town, Ludhiana, Punjab'
  );

  insertUser.run(
    'F10421', facultyPass, 'faculty', 'HeadOffice',
    'Dr. Vikramjit Singh', 'vikramjit.10421@lpu.co.in', '+91 99155-12098',
    'School of Computer Science & Engineering (SCSE)', 'Faculty • Regular', 'CSE-FAC', 1, 9.4,
    'Faculty Block 34 • Cabin 308',
    'Head of School (SCSE)', '11002', 'hos.scse@lpu.co.in',
    'VS', '1986-11-05', 'Jalandhar Cantt, Punjab'
  );

  const insertCourse = db.prepare(`
    INSERT INTO courses (
      user_id, term, code, title, course_type, credits,
      faculty_name, faculty_uid, room, classes_delivered, classes_attended, duty_leave, syllabus_units_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const units = (topics) => JSON.stringify(topics.map((t, i) => ({
    unit: `Unit ${i + 1}`,
    title: t,
    completed: i < 4,
  })));

  const aaravCourses = [
    ['2026-27 Autumn', 'CSE316', 'Operating Systems', 'Lecture', 3, 'Dr. Vikramjit Singh', '10421', '34-402', 42, 37, 2, units([
      'OS Structures & System Calls', 'Process Scheduling & Threads', 'Synchronization & Deadlocks',
      'Memory Management & Paging', 'Virtual Memory & Page Replacement', 'File Systems & Disk I/O'
    ])],
    ['2026-27 Autumn', 'CSE325', 'Operating Systems Laboratory', 'Practical', 1, 'Er. Harmanpreet Kaur', '26402', '38-604', 18, 16, 0, units([
      'Linux Shell Scripting', 'Process Creation with fork()', 'CPU Scheduling Simulators',
      'POSIX Threads & Semaphores', 'Banker Algorithm Implementation', 'Disk Scheduling Lab'
    ])],
    ['2026-27 Autumn', 'CSE322', 'Formal Languages & Automata Theory', 'Lecture', 3, 'Dr. Neha Sharma', '22918', '34-305', 40, 28, 1, units([
      'Deterministic Finite Automata', 'NFA & Regular Expressions', 'Context-Free Grammars',
      'Pushdown Automata', 'Turing Machines', 'Decidability & Complexity'
    ])],
    ['2026-27 Autumn', 'CSE310', 'Programming in Java', 'Lecture', 4, 'Prof. Ankur Gupta', '19450', '33-201', 46, 41, 1, units([
      'OOP & JVM Internals', 'Inheritance & Interfaces', 'Exceptions & File Streams',
      'Collections & Generics', 'Multithreading & Concurrency', 'JDBC & Network Sockets'
    ])],
    ['2026-27 Autumn', 'PEA305', 'Analytical Skills - I', 'Tutorial', 2, 'Mr. Rohit Khanna', '29811', '27-108', 24, 21, 0, units([
      'Quantitative Aptitude Basics', 'Permutations & Probability', 'Time, Speed & Work',
      'Data Interpretation Sets', 'Logical Deduction & Puzzles', 'Campus Placement Mock Drill'
    ])],
    ['2026-27 Autumn', 'INT404', 'Artificial Intelligence', 'Lecture', 3, 'Dr. Simranjit Kaur', '25319', '34-509', 36, 33, 2, units([
      'Intelligent Agents & Search', 'Heuristic Search & A*', 'Adversarial Games & CSP',
      'Propositional & First-Order Logic', 'Probabilistic Reasoning & Bayes Nets', 'Introduction to Planning'
    ])],
  ];

  for (const c of aaravCourses) {
    insertCourse.run('12214567', ...c);
  }

  const priyaCourses = [
    ['2026-27 Autumn', 'MKT301', 'Consumer Behaviour', 'Lecture', 4, 'Dr. Kavita Mehta', '21304', '14-202', 38, 35, 1, units([
      'Introduction to Consumer Research', 'Perception & Learning', 'Attitude Formation',
      'Group Dynamics & Culture', 'Purchase Decision Process', 'Digital Buyer Journeys'
    ])],
    ['2026-27 Autumn', 'FIN312', 'Corporate Finance', 'Lecture', 4, 'Prof. Sandeep Goyal', '18842', '14-305', 40, 32, 0, units([
      'Time Value of Money', 'Capital Budgeting & NPV', 'Cost of Capital',
      'Capital Structure Theories', 'Dividend Policy', 'Working Capital Management'
    ])],
    ['2026-27 Autumn', 'HRM204', 'Talent Acquisition & HR Analytics', 'Lecture', 3, 'Dr. Sonia Bansal', '24115', '14-109', 32, 29, 2, units([
      'Workforce Planning', 'Competency Mapping', 'Structured Interviewing',
      'Onboarding Metrics', 'HR Dashboards & KPIs', 'Retention Forecasting'
    ])],
  ];

  for (const c of priyaCourses) {
    insertCourse.run('12308912', ...c);
  }

  const facultyCourses = [
    ['2026-27 Autumn', 'CSE316', 'Operating Systems (Section K22FG)', 'Lecture', 3, 'Dr. Vikramjit Singh', '10421', '34-402', 42, 42, 0, units([
      'OS Structures & System Calls', 'Process Scheduling & Threads', 'Synchronization & Deadlocks',
      'Memory Management & Paging', 'Virtual Memory & Page Replacement', 'File Systems & Disk I/O'
    ])],
    ['2026-27 Autumn', 'CSE316', 'Operating Systems (Section K22EH)', 'Lecture', 3, 'Dr. Vikramjit Singh', '10421', '34-404', 40, 39, 0, units([
      'OS Structures & System Calls', 'Process Scheduling & Threads', 'Synchronization & Deadlocks',
      'Memory Management & Paging', 'Virtual Memory & Page Replacement', 'File Systems & Disk I/O'
    ])],
    ['2026-27 Autumn', 'CSE408', 'Distributed Systems', 'Lecture', 3, 'Dr. Vikramjit Singh', '10421', '34-501', 34, 34, 0, units([
      'Distributed Architectures', 'Logical Clocks & Mutual Exclusion', 'Consensus & Raft',
      'Replication & Consistency', 'Distributed Transactions', 'Fault Tolerance'
    ])],
  ];

  for (const c of facultyCourses) {
    insertCourse.run('F10421', ...c);
  }

  const insertSlot = db.prepare(`
    INSERT INTO timetable_slots (
      user_id, day, start_time, end_time, course_code, course_title, slot_type, room, faculty_name
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const aaravSlots = [
    ['Mon', '09:00 AM', '10:00 AM', 'CSE316', 'Operating Systems', 'Lecture', '34-402', 'Dr. Vikramjit Singh'],
    ['Mon', '10:00 AM', '11:00 AM', 'CSE310', 'Programming in Java', 'Lecture', '33-201', 'Prof. Ankur Gupta'],
    ['Mon', '11:00 AM', '12:00 PM', 'CSE322', 'Formal Languages & Automata Theory', 'Lecture', '34-305', 'Dr. Neha Sharma'],
    ['Mon', '02:00 PM', '04:00 PM', 'CSE325', 'Operating Systems Laboratory', 'Practical', '38-604', 'Er. Harmanpreet Kaur'],

    ['Tue', '09:00 AM', '10:00 AM', 'INT404', 'Artificial Intelligence', 'Lecture', '34-509', 'Dr. Simranjit Kaur'],
    ['Tue', '10:00 AM', '11:00 AM', 'CSE316', 'Operating Systems', 'Lecture', '34-402', 'Dr. Vikramjit Singh'],
    ['Tue', '01:00 PM', '02:00 PM', 'PEA305', 'Analytical Skills - I', 'Tutorial', '27-108', 'Mr. Rohit Khanna'],
    ['Tue', '02:00 PM', '03:00 PM', 'CSE310', 'Programming in Java', 'Lecture', '33-201', 'Prof. Ankur Gupta'],

    ['Wed', '10:00 AM', '11:00 AM', 'CSE322', 'Formal Languages & Automata Theory', 'Lecture', '34-305', 'Dr. Neha Sharma'],
    ['Wed', '11:00 AM', '12:00 PM', 'INT404', 'Artificial Intelligence', 'Lecture', '34-509', 'Dr. Simranjit Kaur'],
    ['Wed', '02:00 PM', '03:00 PM', 'CSE316', 'Operating Systems', 'Lecture', '34-402', 'Dr. Vikramjit Singh'],

    ['Thu', '09:00 AM', '10:00 AM', 'CSE310', 'Programming in Java', 'Lecture', '33-201', 'Prof. Ankur Gupta'],
    ['Thu', '11:00 AM', '12:00 PM', 'CSE322', 'Formal Languages & Automata Theory', 'Lecture', '34-305', 'Dr. Neha Sharma'],
    ['Thu', '01:00 PM', '02:00 PM', 'PEA305', 'Analytical Skills - I', 'Tutorial', '27-108', 'Mr. Rohit Khanna'],
    ['Thu', '03:00 PM', '04:00 PM', 'INT404', 'Artificial Intelligence', 'Lecture', '34-509', 'Dr. Simranjit Kaur'],

    ['Fri', '09:00 AM', '10:00 AM', 'CSE316', 'Operating Systems', 'Lecture', '34-402', 'Dr. Vikramjit Singh'],
    ['Fri', '10:00 AM', '11:00 AM', 'CSE310', 'Programming in Java', 'Lecture', '33-201', 'Prof. Ankur Gupta'],
    ['Fri', '11:00 AM', '12:00 PM', 'INT404', 'Artificial Intelligence', 'Lecture', '34-509', 'Dr. Simranjit Kaur'],

    ['Sat', '10:00 AM', '11:00 AM', 'PEA305', 'Analytical Skills - I', 'Tutorial', '27-108', 'Mr. Rohit Khanna'],
  ];

  for (const s of aaravSlots) insertSlot.run('12214567', ...s);

  const priyaSlots = [
    ['Mon', '09:00 AM', '10:00 AM', 'MKT301', 'Consumer Behaviour', 'Lecture', '14-202', 'Dr. Kavita Mehta'],
    ['Mon', '11:00 AM', '12:00 PM', 'FIN312', 'Corporate Finance', 'Lecture', '14-305', 'Prof. Sandeep Goyal'],
    ['Tue', '10:00 AM', '11:00 AM', 'HRM204', 'Talent Acquisition & HR Analytics', 'Lecture', '14-109', 'Dr. Sonia Bansal'],
    ['Wed', '09:00 AM', '10:00 AM', 'MKT301', 'Consumer Behaviour', 'Lecture', '14-202', 'Dr. Kavita Mehta'],
    ['Thu', '11:00 AM', '12:00 PM', 'FIN312', 'Corporate Finance', 'Lecture', '14-305', 'Prof. Sandeep Goyal'],
    ['Fri', '10:00 AM', '11:00 AM', 'HRM204', 'Talent Acquisition & HR Analytics', 'Lecture', '14-109', 'Dr. Sonia Bansal'],
  ];
  for (const s of priyaSlots) insertSlot.run('12308912', ...s);

  const facultySlots = [
    ['Mon', '09:00 AM', '10:00 AM', 'CSE316', 'Operating Systems (K22FG)', 'Lecture', '34-402', 'Dr. Vikramjit Singh'],
    ['Mon', '11:00 AM', '12:00 PM', 'CSE408', 'Distributed Systems', 'Lecture', '34-501', 'Dr. Vikramjit Singh'],
    ['Tue', '10:00 AM', '11:00 AM', 'CSE316', 'Operating Systems (K22FG)', 'Lecture', '34-402', 'Dr. Vikramjit Singh'],
    ['Wed', '02:00 PM', '03:00 PM', 'CSE316', 'Operating Systems (K22FG)', 'Lecture', '34-402', 'Dr. Vikramjit Singh'],
    ['Thu', '03:00 PM', '04:00 PM', 'CSE316', 'Operating Systems (K22EH)', 'Lecture', '34-404', 'Dr. Vikramjit Singh'],
    ['Fri', '09:00 AM', '10:00 AM', 'CSE316', 'Operating Systems (K22FG)', 'Lecture', '34-402', 'Dr. Vikramjit Singh'],
  ];
  for (const s of facultySlots) insertSlot.run('F10421', ...s);

  const insertMark = db.prepare(`
    INSERT INTO marks_records (
      user_id, term, semester_num, course_code, course_title, credits,
      ca_score, ca_max, mte_score, mte_max, ete_score, ete_max, grade, grade_point
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const aaravMarks = [
    ['2025-26 Spring', 6, 'CSE306', 'Computer Networks', 3, 27, 30, 17, 20, 44, 50, 'A+', 9],
    ['2025-26 Spring', 6, 'CSE307', 'Internetworking Essentials Lab', 1, 46, 50, 0, 0, 45, 50, 'O', 10],
    ['2025-26 Spring', 6, 'CSE320', 'Software Engineering', 3, 24, 30, 15, 20, 39, 50, 'A', 8],
    ['2025-26 Spring', 6, 'CSE408', 'Design & Analysis of Algorithms', 4, 26, 30, 16, 20, 42, 50, 'A+', 9],
    ['2025-26 Spring', 6, 'PEV107', 'Verbal Ability - II', 2, 25, 30, 16, 20, 40, 50, 'A', 8],

    ['2025-26 Autumn', 5, 'CSE205', 'Data Structures & Algorithms', 4, 28, 30, 18, 20, 45, 50, 'O', 10],
    ['2025-26 Autumn', 5, 'CSE211', 'Computer Organization & Design', 4, 24, 30, 14, 20, 38, 50, 'A', 8],
    ['2025-26 Autumn', 5, 'INT306', 'Database Management Systems', 4, 26, 30, 17, 20, 41, 50, 'A+', 9],
    ['2025-26 Autumn', 5, 'MTH302', 'Probability & Statistics', 4, 22, 30, 14, 20, 36, 50, 'B+', 7],

    ['2026-27 Autumn', 7, 'CSE316', 'Operating Systems', 3, 26, 30, 17, 20, 0, 50, 'In Progress', 0],
    ['2026-27 Autumn', 7, 'CSE310', 'Programming in Java', 4, 25, 30, 16, 20, 0, 50, 'In Progress', 0],
    ['2026-27 Autumn', 7, 'CSE322', 'Formal Languages & Automata Theory', 3, 21, 30, 13, 20, 0, 50, 'In Progress', 0],
    ['2026-27 Autumn', 7, 'INT404', 'Artificial Intelligence', 3, 28, 30, 18, 20, 0, 50, 'In Progress', 0],
  ];
  for (const m of aaravMarks) insertMark.run('12214567', ...m);

  const priyaMarks = [
    ['2025-26 Spring', 4, 'MKT201', 'Marketing Management', 4, 27, 30, 18, 20, 43, 50, 'A+', 9],
    ['2025-26 Spring', 4, 'FIN202', 'Financial Accounting', 4, 28, 30, 17, 20, 45, 50, 'O', 10],
    ['2025-26 Spring', 4, 'ECO210', 'Macroeconomics', 3, 24, 30, 15, 20, 40, 50, 'A', 8],
  ];
  for (const m of priyaMarks) insertMark.run('12308912', ...m);

  const insertFee = db.prepare(`
    INSERT INTO fees (
      user_id, term, category, amount, due_date, status, receipt_no, paid_at, payment_mode
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertFee.run('12214567', '2026-27 Autumn', 'Academic Tuition Fee (Sem VII)', 84500, '2026-07-20', 'Paid', 'LPU-RCP-2026-88412', '2026-07-14 11:22 AM', 'UPI / NetBanking');
  insertFee.run('12214567', '2026-27 Autumn', 'Hostel Residential Fee (BH-5 Standard AC)', 48000, '2026-07-25', 'Paid', 'LPU-RCP-2026-89105', '2026-07-19 04:08 PM', 'Debit Card');
  insertFee.run('12214567', '2026-27 Autumn', 'End-Term Examination & Certification Fee', 2500, '2026-12-15', 'Pending', null, null, null);
  insertFee.run('12214567', '2026-27 Spring', 'Academic Tuition Fee (Sem VIII Installment)', 84500, '2027-01-10', 'Pending', null, null, null);

  insertFee.run('12308912', '2026-27 Autumn', 'Academic Tuition Fee (Sem V)', 62000, '2026-07-20', 'Paid', 'LPU-RCP-2026-77319', '2026-07-15 10:12 AM', 'NetBanking');
  insertFee.run('12308912', '2026-27 Autumn', 'End-Term Examination Fee', 2000, '2026-12-15', 'Pending', null, null, null);

  const insertTicket = db.prepare(`
    INSERT INTO rms_tickets (
      ticket_no, user_id, category, subject, description, status, priority, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertReply = db.prepare(`
    INSERT INTO rms_replies (ticket_id, author_name, author_role, message, created_at)
    VALUES (?, ?, ?, ?, ?)
  `);

  const t1 = insertTicket.run(
    'RMS-2026-44109', '12214567', 'Academics / Attendance',
    'Duty Leave approval for Smart India Hackathon regional round',
    'Submitted official participation certificate from Block 32 Innovation Cell for 24–25 Nov. Requesting Duty Leave credit for CSE316 & CSE322.',
    'In Progress', 'High', '2026-11-26 10:15 AM', '2026-11-28 03:40 PM'
  );
  insertReply.run(t1.lastInsertRowid, 'Aarav Sharma', 'Student', 'Uploaded signed mentor endorsement PDF with hackathon badge.', '2026-11-26 10:15 AM');
  insertReply.run(t1.lastInsertRowid, 'Division of Academic Affairs', 'UMS Support', 'Forwarded to HOD SCSE for final Duty Leave endorsement in UMS.', '2026-11-28 03:40 PM');

  const t2 = insertTicket.run(
    'RMS-2026-42871', '12214567', 'Hostel & Residential',
    'Wi-Fi access point signal drop in BH-5 Floor 4',
    'Room 412 experiences intermittent 5GHz packet loss after 9 PM. Requesting Lovely Infotech network inspection.',
    'Resolved', 'Normal', '2026-11-12 08:20 PM', '2026-11-14 02:10 PM'
  );
  insertReply.run(t2.lastInsertRowid, 'Aarav Sharma', 'Student', 'MAC address registered on MyCampus portal, issue persists in corridor east wing.', '2026-11-12 08:20 PM');
  insertReply.run(t2.lastInsertRowid, 'Lovely Infotech (Block 30-405)', 'UMS Support', 'Access Point AP-BH5-F4-E2 firmware updated and channel interference cleared. Marked resolved.', '2026-11-14 02:10 PM');

  const t3 = insertTicket.run(
    'RMS-2026-45002', '12308912', 'Examination',
    'Clarification on MTE marks re-evaluation window',
    'Checking deadline for submitting MTE paper review request for FIN312.',
    'Open', 'Normal', '2026-12-01 11:30 AM', '2026-12-01 11:30 AM'
  );
  insertReply.run(t3.lastInsertRowid, 'Priya Verma', 'Student', 'Kindly confirm the closing date on the Examination portal.', '2026-12-01 11:30 AM');

  const insertAnnouncement = db.prepare(`
    INSERT INTO announcements (
      title, category, issued_by, published_at, summary, body, is_pinned
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  insertAnnouncement.run(
    'End-Term Examination Seating Plan & Admit Card Released (Autumn 2026-27)',
    'Examination',
    'Controller of Examinations',
    '2026-12-02 04:30 PM',
    'Students can now view their Block, Room Number, and Seat Number under the Exam Seating section of UMS.',
    'All regular and backlog students appearing in the Autumn Term 2026-27 End-Term Examinations are advised to verify their Exam Seating Plan on UMS at least 48 hours prior to the examination. Carrying the printed UMS Admit Card and LPU Student ID Card to the examination hall is mandatory. Electronic gadgets and smartwatches remain strictly prohibited.',
    1
  );
  insertAnnouncement.run(
    'Minimum 75% Attendance Advisory Before ETE Eligibility Lock',
    'Academic',
    'Division of Academic Affairs',
    '2026-12-01 11:00 AM',
    'Final attendance calculation closes on 10 Dec 2026. Submit pending Duty/Medical Leave proofs via RMS immediately.',
    'Please review your course-wise attendance percentage in the Attendance Tracker tab. Students falling below the 75% threshold in any registered course are reminded to attend remaining remedial classes and submit any pending Duty Leave or Medical Leave documentation through RMS before the attendance lock date.',
    1
  );
  insertAnnouncement.run(
    'Campus Placement Drive: Cloud & Full-Stack Engineering Roles (2026 Batch)',
    'Placement',
    'Division of Career Services',
    '2026-11-29 05:15 PM',
    'Eligible B.Tech CSE/IT students with CGPA >= 7.50 may confirm participation before 6 Dec 2026.',
    'Pre-placement talks and online technical assessments via OAS (Online Assessment System) are scheduled next week at Shanti Devi Mittal Auditorium and Block 38 labs. Ensure your resume and verified academic transcripts are updated in your placement profile.',
    0
  );
  insertAnnouncement.run(
    'LPU Ranked 1st in India & 23rd Globally in Sustainability Impact Ratings 2026',
    'Events',
    'Office of the Registrar',
    '2026-11-25 09:45 AM',
    'Celebrating LPU’s global milestone in the Times Higher Education Impact Ratings 2026.',
    'Lovely Professional University has been ranked 1st in India among both government and private universities and 23rd globally in the Sustainability Impact Ratings 2026. Students and faculty are invited to join the sustainability innovation showcase at Baldev Raj Mittal Unipolis.',
    0
  );
  insertAnnouncement.run(
    'Winter Break Hostel Check-Out & Extension Form Open',
    'Hostel',
    'Department of Residential Services',
    '2026-11-24 02:00 PM',
    'Residents staying on campus after 22 Dec must submit the Winter Extension request on UMS.',
    'Students vacating hostels for winter break should complete room inventory clearance with their respective Hostel Warden. Students enrolled in winter training or research projects may apply for residential extension directly through RMS -> Hostel & Residential.',
    0
  );

  const insertExam = db.prepare(`
    INSERT INTO exam_seating (
      user_id, exam_name, course_code, course_title, exam_date, reporting_time, exam_time, block_room, seat_no
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const aaravExams = [
    ['End-Term Theory', 'CSE316', 'Operating Systems', '2026-12-14', '09:00 AM', '09:30 AM - 12:30 PM', 'Block 34 • Room 204', 'B34-204-R3-S04'],
    ['End-Term Theory', 'CSE310', 'Programming in Java', '2026-12-16', '09:00 AM', '09:30 AM - 12:30 PM', 'Block 33 • Room 301', 'B33-301-R2-S07'],
    ['End-Term Theory', 'CSE322', 'Formal Languages & Automata Theory', '2026-12-18', '01:00 PM', '01:30 PM - 04:30 PM', 'Block 34 • Room 408', 'B34-408-R5-S02'],
    ['End-Term Theory', 'INT404', 'Artificial Intelligence', '2026-12-21', '09:00 AM', '09:30 AM - 12:30 PM', 'Block 38 • Room 112', 'B38-112-R1-S11'],
  ];
  for (const e of aaravExams) insertExam.run('12214567', ...e);

  insertExam.run('12308912', 'End-Term Theory', 'MKT301', 'Consumer Behaviour', '2026-12-15', '09:00 AM', '09:30 AM - 12:30 PM', 'Block 14 • Room 206', 'B14-206-R2-S09');
  insertExam.run('12308912', 'End-Term Theory', 'FIN312', 'Corporate Finance', '2026-12-17', '01:00 PM', '01:30 PM - 04:30 PM', 'Block 14 • Room 310', 'B14-310-R4-S03');
}

initSchema();
seedIfEmpty();

module.exports = { db };
