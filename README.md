# LPU UMS Full-Stack Replica (`ums.lpu.in`)

Built from scratch using **React + Vite + TypeScript + CSS** on the frontend and **Express + Node.js (`node:sqlite`)** on the backend with real session authentication and persistent SQLite storage.

## Included Modules

1. **Portal Directory (`/`)** — Replica of `https://ums.lpu.in/` featuring the LPU + NAAC A++ header, 2 featured portal cards (UMS & eConnect), 8 service tiles (LPU Live, My Class, OAS, Freshmen Induction, OMS, Dashboards, LPU.in, LPUDE.in), and fixed footer.
2. **UMS Split-Screen Login (`/lpuums`)** — Replica of `https://ums.lpu.in/lpuums/` with a 2-slide showcase carousel, `#fbf1f1` login surface, circular LPU seal + UMS wordmark, Campus/Office dropdown, password visibility toggle, Student Mail dialog, and Forgot Password recovery (`/forgot-password`).
3. **Interactive UMS Dashboard (`/dashboard/*`)** — Backed by `server/ums.db`:
   - **Overview**: KPI cards, `<75%` attendance alerts, today's schedule, pinned notices, upcoming exam seating, and mentor details.
   - **Timetable**: Full Mon–Sat class grid with block/room codes and type filters.
   - **Attendance Tracker**: Course-wise percentages, live `+1 Present / +1 Duty Leave / +1 Absent` SQLite mutations, and an interactive 75% What-If calculator.
   - **Marks & CGPA**: Term-wise CA/MTE/ETE scores, TGPA/CGPA summary, and Target CGPA planner.
   - **Courses & Syllabus**: Interactive unit completion checklist persisted to SQLite.
   - **Fee & Accounts**: Pending dues, simulated checkout generating persistent official receipts (`LPU-RCP-...`), and printable receipt view.
   - **RMS Support**: Create tickets, filter by status, post conversation replies, and toggle resolution.
   - **Announcements**: Searchable circulars with read/unread persistence.
   - **Exam Seating Plan**: Date sheet, block/room/seat assignments, and printable provisional admit card.
   - **Profile**: Update phone/email/address and change password in SQLite.

## Demo Accounts

| Role | User ID | Password |
| :--- | :--- | :--- |
| Student (B.Tech CSE) | `12214567` | `Student@123` |
| Student (BBA) | `12308912` | `Student@123` |
| Faculty (SCSE) | `F10421` | `Faculty@123` |

## Running Locally

```bash
npm.cmd install
npm.cmd run dev
```

- Frontend Dev Server: `http://localhost:5173`
- Backend API Server: `http://localhost:3001`
- Production Build: `npm.cmd run build && npm.cmd start`
