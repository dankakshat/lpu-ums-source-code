import { useEffect, useState } from 'react';
import { BookOpen, CheckSquare, Square, User } from 'lucide-react';
import { apiRequest } from '../../api/client';
import type { CourseItem } from '../../types/ums';

export default function CoursesTab() {
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ courses: CourseItem[] }>('/api/courses')
      .then((res) => setCourses(res.courses))
      .finally(() => setLoading(false));
  }, []);

  async function toggleUnit(courseId: number, unitIndex: number, completed: boolean) {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id !== courseId || !c.syllabus_units) return c;
        const nextUnits = c.syllabus_units.map((u, idx) =>
          idx === unitIndex ? { ...u, completed } : u
        );
        return { ...c, syllabus_units: nextUnits };
      })
    );

    await apiRequest(`/api/courses/${courseId}/syllabus`, {
      method: 'PATCH',
      body: JSON.stringify({ unitIndex, completed }),
    });
  }

  if (loading) return <div className="ums-card">Loading registered courses and syllabus...</div>;

  return (
    <div>
      <div className="ums-page-header">
        <div>
          <h1 className="ums-page-title">Registered Courses &amp; Syllabus Tracker</h1>
          <p className="ums-page-subtitle">
            Track covered syllabus units across all active courses. Progress saves automatically.
          </p>
        </div>
      </div>

      <div className="ums-grid-2">
        {courses.map((course) => {
          const units = course.syllabus_units || [];
          const doneCount = units.filter((u) => u.completed).length;
          const pct = units.length > 0 ? Math.round((doneCount / units.length) * 100) : 0;

          return (
            <article key={course.id} className="ums-card">
              <div className="ums-card-header" style={{ marginBottom: 10 }}>
                <div>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                    <span className="ums-badge ums-badge-amber">{course.code}</span>
                    <span className="ums-badge ums-badge-blue">{course.credits} Credits</span>
                    <span className="ums-badge ums-badge-gray">{course.course_type}</span>
                  </div>
                  <h3 style={{ margin: 0, fontSize: 16 }}>
                    <BookOpen size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
                    {course.title}
                  </h3>
                </div>
                <strong style={{ color: '#e0781f', fontSize: 15 }}>{pct}%</strong>
              </div>

              <div style={{ fontSize: 12.5, color: '#6b7280', marginBottom: 12 }}>
                <User size={13} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} />
                {course.faculty_name} (UID {course.faculty_uid}) • Room {course.room}
              </div>

              <div className="ums-progress-track" style={{ marginBottom: 14 }}>
                <div
                  className="ums-progress-fill"
                  style={{ width: `${pct}%`, background: '#f78c30' }}
                />
              </div>

              <div style={{ display: 'grid', gap: 7 }}>
                {units.map((u, idx) => (
                  <button
                    key={u.unit}
                    type="button"
                    onClick={() => toggleUnit(course.id, idx, !u.completed)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      width: '100%',
                      textAlign: 'left',
                      padding: '8px 10px',
                      borderRadius: 8,
                      border: '1px solid #e5e7eb',
                      background: u.completed ? '#f8fafc' : '#ffffff',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      fontSize: 13,
                    }}
                  >
                    {u.completed ? (
                      <CheckSquare size={16} color="#059669" style={{ flexShrink: 0 }} />
                    ) : (
                      <Square size={16} color="#94a3b8" style={{ flexShrink: 0 }} />
                    )}
                    <span
                      style={{
                        color: u.completed ? '#64748b' : '#111827',
                        textDecoration: u.completed ? 'line-through' : 'none',
                      }}
                    >
                      <strong>{u.unit}:</strong> {u.title}
                    </span>
                  </button>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
