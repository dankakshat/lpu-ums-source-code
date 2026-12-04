import { useEffect, useState } from 'react';
import { Calculator, Check, PlusCircle, ShieldCheck, X } from 'lucide-react';
import { apiRequest } from '../../api/client';
import type { CourseItem } from '../../types/ums';

function getBunkAdvisor(attended: number, delivered: number) {
  if (delivered === 0) return { status: 'safe', text: 'No classes recorded yet.' };
  const pct = (attended / delivered) * 100;
  if (pct >= 75) {
    const canSkip = Math.floor(attended / 0.75 - delivered);
    return {
      status: 'safe',
      text:
        canSkip > 0
          ? `Safe: can miss up to ${canSkip} upcoming ${canSkip === 1 ? 'class' : 'classes'} and stay >= 75%.`
          : 'On the 75% edge: attend the next class to maintain margin.',
    };
  }
  const mustAttend = Math.ceil((0.75 * delivered - attended) / 0.25);
  return {
    status: 'danger',
    text: `Shortage: attend next ${mustAttend} consecutive ${mustAttend === 1 ? 'class' : 'classes'} to reach 75%.`,
  };
}

export default function AttendanceTab() {
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [simAttended, setSimAttended] = useState(32);
  const [simDelivered, setSimDelivered] = useState(40);

  useEffect(() => {
    apiRequest<{ courses: CourseItem[] }>('/api/attendance')
      .then((res) => setCourses(res.courses))
      .finally(() => setLoading(false));
  }, []);

  async function markClass(courseId: number, status: 'present' | 'absent' | 'duty_leave') {
    setBusyId(courseId);
    try {
      const res = await apiRequest<{ course: CourseItem }>(`/api/attendance/${courseId}/mark`, {
        method: 'POST',
        body: JSON.stringify({ status }),
      });
      setCourses((prev) => prev.map((c) => (c.id === courseId ? res.course : c)));
    } finally {
      setBusyId(null);
    }
  }

  const totalDelivered = courses.reduce((s, c) => s + c.classes_delivered, 0);
  const totalEffective = courses.reduce(
    (s, c) => s + (c.effective_attended ?? c.classes_attended + c.duty_leave),
    0
  );
  const aggregatePct =
    totalDelivered > 0 ? Math.round((totalEffective / totalDelivered) * 1000) / 10 : 100;

  const simPct = simDelivered > 0 ? Math.round((simAttended / simDelivered) * 1000) / 10 : 0;
  const simAdvice = getBunkAdvisor(simAttended, simDelivered);

  if (loading) return <div className="ums-card">Loading attendance register...</div>;

  return (
    <div>
      <div className="ums-page-header">
        <div>
          <h1 className="ums-page-title">Attendance Register &amp; 75% Eligibility Tracker</h1>
          <p className="ums-page-subtitle">
            Duty Leave is automatically added to attended classes. Updates persist directly in
            SQLite.
          </p>
        </div>
        <div
          className="ums-card"
          style={{ padding: '10px 18px', display: 'flex', alignItems: 'center', gap: 12 }}
        >
          <span style={{ fontSize: 12.5, color: '#6b7280' }}>Overall Aggregate:</span>
          <strong
            style={{
              fontSize: 20,
              color: aggregatePct >= 75 ? '#059669' : '#dc2626',
              fontFamily: 'Montserrat, sans-serif',
            }}
          >
            {aggregatePct}%
          </strong>
        </div>
      </div>

      {/* Course Attendance Cards */}
      <div style={{ display: 'grid', gap: 14, marginBottom: 22 }}>
        {courses.map((course) => {
          const effective = course.effective_attended ?? course.classes_attended + course.duty_leave;
          const pct = course.percentage ?? 100;
          const isLow = pct < 75;
          const advisor = getBunkAdvisor(effective, course.classes_delivered);

          return (
            <article key={course.id} className="ums-card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 16,
                  flexWrap: 'wrap',
                  marginBottom: 12,
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span className="ums-badge ums-badge-gray">{course.code}</span>
                    <span className="ums-badge ums-badge-blue">{course.course_type}</span>
                    {isLow ? (
                      <span className="ums-badge ums-badge-red">Below 75%</span>
                    ) : (
                      <span className="ums-badge ums-badge-green">Eligible</span>
                    )}
                  </div>
                  <h3 style={{ margin: '8px 0 3px', fontSize: 16 }}>{course.title}</h3>
                  <div style={{ fontSize: 12.5, color: '#6b7280' }}>
                    {course.faculty_name} • Room {course.room}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div
                    style={{
                      fontFamily: 'Montserrat, sans-serif',
                      fontSize: 24,
                      fontWeight: 800,
                      color: isLow ? '#dc2626' : '#059669',
                    }}
                  >
                    {pct}%
                  </div>
                  <div style={{ fontSize: 12, color: '#6b7280' }}>
                    Attended: <strong>{course.classes_attended}</strong> + DL:{' '}
                    <strong>{course.duty_leave}</strong> / Delivered:{' '}
                    <strong>{course.classes_delivered}</strong>
                  </div>
                </div>
              </div>

              <div className="ums-progress-track" style={{ marginBottom: 10 }}>
                <div
                  className="ums-progress-fill"
                  style={{
                    width: `${Math.min(100, pct)}%`,
                    background: isLow ? '#ef4444' : '#10b981',
                  }}
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <span
                  style={{
                    fontSize: 12.5,
                    color: advisor.status === 'danger' ? '#b91c1c' : '#047857',
                    fontWeight: 500,
                  }}
                >
                  {advisor.text}
                </span>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    disabled={busyId === course.id}
                    onClick={() => markClass(course.id, 'present')}
                    className="ums-btn ums-btn-secondary ums-btn-sm"
                  >
                    <Check size={14} color="#059669" />
                    <span>+1 Present</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyId === course.id}
                    onClick={() => markClass(course.id, 'duty_leave')}
                    className="ums-btn ums-btn-secondary ums-btn-sm"
                  >
                    <ShieldCheck size={14} color="#2563eb" />
                    <span>+1 Duty Leave</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyId === course.id}
                    onClick={() => markClass(course.id, 'absent')}
                    className="ums-btn ums-btn-secondary ums-btn-sm"
                  >
                    <X size={14} color="#dc2626" />
                    <span>+1 Absent</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Interactive Attendance What-If Calculator */}
      <section className="ums-card">
        <div className="ums-card-header">
          <h2 className="ums-card-title">
            <Calculator size={17} style={{ verticalAlign: 'text-bottom', marginRight: 7 }} />
            Interactive Attendance What-If Calculator
          </h2>
          <span className="ums-badge ums-badge-amber">75% LPU Minimum</span>
        </div>

        <div className="ums-grid-3" style={{ alignItems: 'end' }}>
          <div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>
              Attended + Duty Leave
            </label>
            <input
              type="number"
              min={0}
              max={simDelivered}
              className="ums-field"
              value={simAttended}
              onChange={(e) => setSimAttended(Math.max(0, Number(e.target.value)))}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>
              Total Delivered Lectures
            </label>
            <input
              type="number"
              min={1}
              className="ums-field"
              value={simDelivered}
              onChange={(e) => {
                const val = Math.max(1, Number(e.target.value));
                setSimDelivered(val);
                if (simAttended > val) setSimAttended(val);
              }}
            />
          </div>
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 8,
              background: simPct >= 75 ? '#ecfdf5' : '#fef2f2',
              border: `1px solid ${simPct >= 75 ? '#a7f3d0' : '#fecaca'}`,
            }}
          >
            <div style={{ fontSize: 12, color: '#475569' }}>
              Projected: <strong>{simPct}%</strong>
            </div>
            <div
              style={{
                fontSize: 12.5,
                fontWeight: 600,
                color: simPct >= 75 ? '#065f46' : '#991b1b',
                marginTop: 2,
              }}
            >
              <PlusCircle size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
              {simAdvice.text}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
