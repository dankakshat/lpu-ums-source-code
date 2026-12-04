import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  MessageSquareMore,
  TrendingUp,
} from 'lucide-react';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../components/AuthContext';
import type { DashboardSummary } from '../../types/ums';

export default function OverviewTab({
  onSummaryLoad,
}: {
  onSummaryLoad?: (summary: DashboardSummary) => void;
}) {
  const { user } = useAuth();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest<DashboardSummary>('/api/dashboard/summary')
      .then((data) => {
        setSummary(data);
        onSummaryLoad?.(data);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load dashboard'));
  }, [onSummaryLoad]);

  if (error) {
    return <div className="ums-login-error">{error}</div>;
  }

  if (!summary) {
    return <div className="ums-card">Loading UMS dashboard overview...</div>;
  }

  return (
    <div>
      <div className="ums-page-header">
        <div>
          <h1 className="ums-page-title">Welcome back, {user?.name}</h1>
          <p className="ums-page-subtitle">
            {user?.program} • Reg No: <strong>{user?.user_id}</strong> • Section{' '}
            <strong>{user?.section}</strong>
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/dashboard/attendance" className="ums-btn ums-btn-secondary">
            Mark / Simulate Attendance
          </Link>
          <Link to="/dashboard/rms" className="ums-btn ums-btn-primary">
            Raise RMS Request
          </Link>
        </div>
      </div>

      {summary.lowAttendanceCount > 0 && (
        <div className="ums-alert-banner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <AlertTriangle size={20} color="#ea580c" />
            <div>
              <strong style={{ fontSize: 13.5, color: '#9a3412' }}>
                Attendance Alert ({summary.lowAttendanceCount} course below 75% threshold)
              </strong>
              <div style={{ fontSize: 12.5, color: '#7c2d12' }}>
                {summary.lowAttendanceCourses
                  .map((c) => `${c.code} (${c.percentage}%)`)
                  .join(' • ')}
              </div>
            </div>
          </div>
          <Link to="/dashboard/attendance" className="ums-btn ums-btn-primary ums-btn-sm">
            View Calculator
          </Link>
        </div>
      )}

      {/* KPI Cards */}
      <section className="ums-stat-grid">
        <div className="ums-stat-card">
          <div className="ums-stat-top">
            <span className="ums-stat-label">Aggregate Attendance</span>
            <span className="ums-stat-icon" style={{ background: '#fff7ed', color: '#f78c30' }}>
              <TrendingUp size={18} />
            </span>
          </div>
          <div className="ums-stat-value">{summary.overallAttendance}%</div>
          <div className="ums-stat-note">
            {summary.totalCourses} active courses • {summary.totalCredits} credits
          </div>
        </div>

        <div className="ums-stat-card">
          <div className="ums-stat-top">
            <span className="ums-stat-label">Cumulative CGPA</span>
            <span className="ums-stat-icon" style={{ background: '#ecfdf5', color: '#059669' }}>
              <Award size={18} />
            </span>
          </div>
          <div className="ums-stat-value">{user?.cgpa.toFixed(2)}</div>
          <div className="ums-stat-note">Semester {user?.semester} • Academic Standing Good</div>
        </div>

        <div className="ums-stat-card">
          <div className="ums-stat-top">
            <span className="ums-stat-label">Pending Fee Dues</span>
            <span className="ums-stat-icon" style={{ background: '#fef2f2', color: '#dc2626' }}>
              <CreditCard size={18} />
            </span>
          </div>
          <div className="ums-stat-value">₹{summary.pendingFeesTotal.toLocaleString('en-IN')}</div>
          <div className="ums-stat-note">
            <Link to="/dashboard/fees" style={{ color: '#e0781f', fontWeight: 600 }}>
              View Ledger &amp; Receipts →
            </Link>
          </div>
        </div>

        <div className="ums-stat-card">
          <div className="ums-stat-top">
            <span className="ums-stat-label">Active RMS &amp; Notices</span>
            <span className="ums-stat-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
              <MessageSquareMore size={18} />
            </span>
          </div>
          <div className="ums-stat-value">
            {summary.openRmsCount} / {summary.unreadAnnouncements}
          </div>
          <div className="ums-stat-note">Open tickets / Unread university circulars</div>
        </div>
      </section>

      <div className="ums-grid-2">
        {/* Today's Timetable */}
        <section className="ums-card">
          <div className="ums-card-header">
            <h2 className="ums-card-title">
              <Calendar size={16} style={{ verticalAlign: 'text-bottom', marginRight: 7 }} />
              {summary.isSundayFallback
                ? `Monday Preview Schedule (${summary.scheduleDay})`
                : `Today's Classes (${summary.scheduleDay})`}
            </h2>
            <Link to="/dashboard/timetable" className="ums-btn ums-btn-secondary ums-btn-sm">
              Full Week
            </Link>
          </div>

          {summary.todayClasses.length === 0 ? (
            <p style={{ fontSize: 13.5, color: '#6b7280' }}>No classes scheduled for this day.</p>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {summary.todayClasses.map((slot) => (
                <div
                  key={slot.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '12px 14px',
                    borderRadius: 10,
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13.5, color: '#0f172a' }}>
                      {slot.course_code} — {slot.course_title}
                    </div>
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 3 }}>
                      <Clock size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                      {slot.start_time} – {slot.end_time} • Room <strong>{slot.room}</strong> •{' '}
                      {slot.faculty_name}
                    </div>
                  </div>
                  <span
                    className={`ums-badge ${
                      slot.slot_type === 'Practical'
                        ? 'ums-badge-blue'
                        : slot.slot_type === 'Tutorial'
                          ? 'ums-badge-amber'
                          : 'ums-badge-green'
                    }`}
                  >
                    {slot.slot_type}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Latest Announcements */}
        <section className="ums-card">
          <div className="ums-card-header">
            <h2 className="ums-card-title">
              <Bell size={16} style={{ verticalAlign: 'text-bottom', marginRight: 7 }} />
              Recent Circulars &amp; Announcements
            </h2>
            <Link to="/dashboard/announcements" className="ums-btn ums-btn-secondary ums-btn-sm">
              View All
            </Link>
          </div>

          <div style={{ display: 'grid', gap: 10 }}>
            {summary.latestAnnouncements.map((item) => (
              <Link
                key={item.id}
                to="/dashboard/announcements"
                style={{
                  textDecoration: 'none',
                  color: 'inherit',
                  padding: '12px 14px',
                  borderRadius: 10,
                  background: item.is_read ? '#ffffff' : '#fffaf5',
                  border: `1px solid ${item.is_read ? '#e5e7eb' : '#fed7aa'}`,
                  display: 'block',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
                  <span className="ums-badge ums-badge-amber">{item.category}</span>
                  <span style={{ fontSize: 11.5, color: '#6b7280' }}>{item.published_at}</span>
                </div>
                <div style={{ fontWeight: 600, fontSize: 13.5, color: '#111827' }}>{item.title}</div>
                <div style={{ fontSize: 12, color: '#6b7280', marginTop: 3 }}>{item.summary}</div>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* Upcoming Exam Seating + Mentor */}
      <div className="ums-grid-2" style={{ marginTop: 18 }}>
        <section className="ums-card">
          <div className="ums-card-header">
            <h2 className="ums-card-title">
              <BookOpen size={16} style={{ verticalAlign: 'text-bottom', marginRight: 7 }} />
              Upcoming Exam Seating Plan
            </h2>
            <Link to="/dashboard/exams" className="ums-btn ums-btn-secondary ums-btn-sm">
              Admit Card
            </Link>
          </div>

          {summary.upcomingExams.length === 0 ? (
            <p style={{ fontSize: 13.5, color: '#6b7280' }}>No upcoming scheduled exams.</p>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {summary.upcomingExams.map((ex) => (
                <div
                  key={ex.id}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 10,
                    border: '1px solid #e5e7eb',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>
                      {ex.course_code} — {ex.course_title}
                    </div>
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                      {ex.exam_date} • {ex.exam_time} • {ex.block_room}
                    </div>
                  </div>
                  <span className="ums-badge ums-badge-blue">Seat {ex.seat_no}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="ums-card">
          <div className="ums-card-header">
            <h2 className="ums-card-title">
              <CheckCircle2 size={16} style={{ verticalAlign: 'text-bottom', marginRight: 7 }} />
              Mentor &amp; Residential Details
            </h2>
            <Link to="/dashboard/profile" className="ums-btn ums-btn-secondary ums-btn-sm">
              Edit Contact
            </Link>
          </div>
          <div style={{ display: 'grid', gap: 8, fontSize: 13.5 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ color: '#6b7280' }}>Assigned Mentor</span>
              <strong>{user?.mentor_name} (UID {user?.mentor_uid})</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ color: '#6b7280' }}>Mentor Email</span>
              <span>{user?.mentor_email}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ color: '#6b7280' }}>Hostel / Block</span>
              <strong>{user?.hostel}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
              <span style={{ color: '#6b7280' }}>Batch</span>
              <span>{user?.batch}</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
