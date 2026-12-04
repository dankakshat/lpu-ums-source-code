import { useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Award,
  Bell,
  BookOpen,
  CalendarDays,
  CheckSquare,
  CreditCard,
  ExternalLink,
  FileSpreadsheet,
  Home,
  LogOut,
  Menu,
  MessageSquareMore,
  Search,
  UserCircle2,
  X,
} from 'lucide-react';
import { useAuth } from './AuthContext';
import { LpuSealSvg } from './BrandLogos';
import '../styles/dashboard.css';

interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
  end?: boolean;
  badge?: number;
}

export default function DashboardLayout({
  children,
  unreadCount = 0,
  openRmsCount = 0,
}: {
  children: ReactNode;
  unreadCount?: number;
  openRmsCount?: number;
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const academicItems: NavItem[] = [
    { to: '/dashboard', label: 'Dashboard Home', icon: <Home size={17} />, end: true },
    { to: '/dashboard/timetable', label: 'Timetable', icon: <CalendarDays size={17} /> },
    { to: '/dashboard/attendance', label: 'Attendance', icon: <CheckSquare size={17} /> },
    { to: '/dashboard/marks', label: 'Marks & CGPA', icon: <Award size={17} /> },
    { to: '/dashboard/courses', label: 'Courses & Syllabus', icon: <BookOpen size={17} /> },
    { to: '/dashboard/exams', label: 'Exam Seating Plan', icon: <FileSpreadsheet size={17} /> },
  ];

  const campusItems: NavItem[] = [
    { to: '/dashboard/fees', label: 'Fee & Accounts', icon: <CreditCard size={17} /> },
    {
      to: '/dashboard/rms',
      label: 'RMS Support',
      icon: <MessageSquareMore size={17} />,
      badge: openRmsCount > 0 ? openRmsCount : undefined,
    },
    {
      to: '/dashboard/announcements',
      label: 'Announcements',
      icon: <Bell size={17} />,
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
    { to: '/dashboard/profile', label: 'My Profile', icon: <UserCircle2 size={17} /> },
  ];

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;
    if (q.includes('attend')) navigate('/dashboard/attendance');
    else if (q.includes('time') || q.includes('class') || q.includes('sched'))
      navigate('/dashboard/timetable');
    else if (q.includes('mark') || q.includes('grade') || q.includes('cgpa'))
      navigate('/dashboard/marks');
    else if (q.includes('fee') || q.includes('pay') || q.includes('receipt'))
      navigate('/dashboard/fees');
    else if (q.includes('rms') || q.includes('ticket') || q.includes('help'))
      navigate('/dashboard/rms');
    else if (q.includes('exam') || q.includes('seat')) navigate('/dashboard/exams');
    else if (q.includes('course') || q.includes('syllab')) navigate('/dashboard/courses');
    else if (q.includes('prof') || q.includes('hostel')) navigate('/dashboard/profile');
    else navigate(`/dashboard/announcements?q=${encodeURIComponent(searchQuery.trim())}`);
    setSidebarOpen(false);
  }

  async function handleLogout() {
    await logout();
    navigate('/lpuums');
  }

  return (
    <div className="dash-shell">
      <div
        className={`dash-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`dash-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="dash-brand">
          <div className="dash-brand-left">
            <LpuSealSvg size={38} />
            <div>
              <span className="dash-brand-name">LPU UMS</span>
              <span className="dash-brand-sub">
                {user?.role === 'faculty' ? 'Faculty Workspace' : 'Student Workspace'}
              </span>
            </div>
          </div>
          <button
            type="button"
            className="dash-mobile-menu-btn"
            style={{ background: 'transparent', border: 'none', color: '#cbd5e1' }}
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="dash-nav" aria-label="UMS Navigation">
          <div className="dash-nav-section">Academics</div>
          {academicItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `dash-nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="dash-nav-item-left">
                {item.icon}
                <span>{item.label}</span>
              </span>
            </NavLink>
          ))}

          <div className="dash-nav-section">Services &amp; Account</div>
          {campusItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `dash-nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="dash-nav-item-left">
                {item.icon}
                <span>{item.label}</span>
              </span>
              {item.badge !== undefined && <span className="dash-nav-badge">{item.badge}</span>}
            </NavLink>
          ))}

          <div className="dash-nav-section">University Ecosystem</div>
          <Link to="/" className="dash-nav-item" onClick={() => setSidebarOpen(false)}>
            <span className="dash-nav-item-left">
              <ExternalLink size={17} />
              <span>UMS Portal Directory</span>
            </span>
          </Link>
        </nav>

        <div className="dash-sidebar-footer">
          <div style={{ marginBottom: 10 }}>
            <div>Office: <strong style={{ color: '#fff' }}>{user?.office}</strong></div>
            <div>Section: <strong style={{ color: '#fff' }}>{user?.section}</strong></div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="ums-btn ums-btn-secondary"
            style={{ width: '100%', justifyContent: 'center' }}
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="dash-main">
        <header className="dash-topbar">
          <div className="dash-topbar-left">
            <button
              type="button"
              className="dash-mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>

            <form className="dash-search-wrap" onSubmit={handleSearchSubmit}>
              <Search size={16} className="dash-search-icon" />
              <input
                type="search"
                className="dash-search-input"
                placeholder="Jump to attendance, timetable, fees, RMS, circulars..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </form>
          </div>

          <div className="dash-topbar-right">
            <span className="dash-term-pill">Term 2026-27 • Autumn</span>

            <Link
              to="/dashboard/announcements"
              className="dash-icon-btn"
              aria-label="Announcements"
              title="View Announcements"
            >
              <Bell size={17} />
              {unreadCount > 0 && <span className="dash-notif-dot">{unreadCount}</span>}
            </Link>

            <Link
              to="/dashboard/profile"
              className="dash-user-chip"
              style={{ textDecoration: 'none' }}
            >
              <div className="dash-avatar">{user?.avatar_initials}</div>
              <div className="dash-user-meta">
                <div className="dash-user-name">{user?.name}</div>
                <div className="dash-user-id">
                  {user?.user_id} • CGPA {user?.cgpa.toFixed(2)}
                </div>
              </div>
            </Link>
          </div>
        </header>

        <main className="dash-content">{children}</main>
      </div>
    </div>
  );
}
