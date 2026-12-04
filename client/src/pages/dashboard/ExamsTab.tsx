import { useEffect, useState } from 'react';
import { Calendar, FileSpreadsheet, MapPin, Printer } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../components/AuthContext';
import type { ExamSeatingItem } from '../../types/ums';

export default function ExamsTab() {
  const { user } = useAuth();
  const [exams, setExams] = useState<ExamSeatingItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ exams: ExamSeatingItem[] }>('/api/exams')
      .then((res) => setExams(res.exams))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="ums-card">Loading examination seating plan...</div>;

  return (
    <div>
      <div className="ums-page-header">
        <div>
          <h1 className="ums-page-title">Exam Date Sheet &amp; Seating Plan</h1>
          <p className="ums-page-subtitle">
            Autumn Term 2026-27 • Report to your assigned examination hall 30 minutes before start.
          </p>
        </div>
        <button type="button" className="ums-btn ums-btn-primary" onClick={() => window.print()}>
          <Printer size={15} />
          <span>Print Admit Card</span>
        </button>
      </div>

      {/* Admit Card Banner */}
      <section
        className="ums-card"
        style={{
          marginBottom: 20,
          background: 'linear-gradient(120deg, #fff7ed 0%, #ffffff 70%)',
          borderColor: '#fed7aa',
        }}
      >
        <div className="ums-card-header" style={{ marginBottom: 10 }}>
          <h2 className="ums-card-title">
            <FileSpreadsheet size={16} style={{ verticalAlign: 'text-bottom', marginRight: 7 }} />
            Provisional E-Admit Card
          </h2>
          <span className="ums-badge ums-badge-green">Verified</span>
        </div>
        <div className="ums-grid-3" style={{ fontSize: 13 }}>
          <div>
            <span style={{ color: '#6b7280', display: 'block', fontSize: 11.5 }}>Candidate Name</span>
            <strong>{user?.name}</strong>
          </div>
          <div>
            <span style={{ color: '#6b7280', display: 'block', fontSize: 11.5 }}>Registration No</span>
            <strong>{user?.user_id}</strong>
          </div>
          <div>
            <span style={{ color: '#6b7280', display: 'block', fontSize: 11.5 }}>Program / Section</span>
            <strong>{user?.section} • Sem {user?.semester}</strong>
          </div>
        </div>
      </section>

      <section className="ums-card">
        {exams.length === 0 ? (
          <p style={{ margin: 0, color: '#6b7280' }}>No exam seating records found for this account.</p>
        ) : (
          <div className="ums-table-wrap">
            <table className="ums-table">
              <thead>
                <tr>
                  <th>Exam Type</th>
                  <th>Course</th>
                  <th>Date &amp; Reporting</th>
                  <th>Timing</th>
                  <th>Block &amp; Room</th>
                  <th>Seat No</th>
                </tr>
              </thead>
              <tbody>
                {exams.map((ex) => (
                  <tr key={ex.id}>
                    <td>
                      <span className="ums-badge ums-badge-amber">{ex.exam_name}</span>
                    </td>
                    <td>
                      <strong>{ex.course_code}</strong> — {ex.course_title}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <Calendar size={13} color="#64748b" />
                        <span>{ex.exam_date}</span>
                      </div>
                      <div style={{ fontSize: 11.5, color: '#6b7280' }}>
                        Report at {ex.reporting_time}
                      </div>
                    </td>
                    <td>{ex.exam_time}</td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <MapPin size={13} color="#e0781f" />
                        {ex.block_room}
                      </span>
                    </td>
                    <td>
                      <span className="ums-badge ums-badge-blue">{ex.seat_no}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
