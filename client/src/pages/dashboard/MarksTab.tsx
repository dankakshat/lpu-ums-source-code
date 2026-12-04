import { useEffect, useState } from 'react';
import { Award, TrendingUp } from 'lucide-react';
import { apiRequest } from '../../api/client';
import type { MarksRecord } from '../../types/ums';

export default function MarksTab() {
  const [records, setRecords] = useState<MarksRecord[]>([]);
  const [cgpa, setCgpa] = useState(0);
  const [selectedTerm, setSelectedTerm] = useState('ALL');
  const [targetCgpa, setTargetCgpa] = useState(8.85);
  const [nextCredits, setNextCredits] = useState(18);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ records: MarksRecord[]; cgpa: number }>('/api/marks')
      .then((res) => {
        setRecords(res.records);
        setCgpa(res.cgpa);
      })
      .finally(() => setLoading(false));
  }, []);

  const terms = Array.from(new Set(records.map((r) => r.term)));
  const visible =
    selectedTerm === 'ALL' ? records : records.filter((r) => r.term === selectedTerm);

  const gradedRecords = visible.filter((r) => r.grade_point > 0);
  const totalCredits = gradedRecords.reduce((s, r) => s + r.credits, 0);
  const weightedPoints = gradedRecords.reduce((s, r) => s + r.credits * r.grade_point, 0);
  const termGpa = totalCredits > 0 ? Math.round((weightedPoints / totalCredits) * 100) / 100 : null;

  // Estimate required TGPA next semester assuming ~95 completed credits
  const completedCredits = 96;
  const requiredNextTgpa =
    Math.round(((targetCgpa * (completedCredits + nextCredits) - cgpa * completedCredits) / Math.max(1, nextCredits)) * 100) /
    100;

  if (loading) return <div className="ums-card">Loading marks and grade history...</div>;

  return (
    <div>
      <div className="ums-page-header">
        <div>
          <h1 className="ums-page-title">Marks, Grades &amp; CGPA Summary</h1>
          <p className="ums-page-subtitle">
            Continuous Assessment (CA), Mid-Term (MTE), and End-Term (ETE) scores across terms.
          </p>
        </div>

        <div className="ums-card" style={{ padding: '10px 18px', display: 'flex', gap: 16 }}>
          <div>
            <span style={{ fontSize: 11.5, color: '#6b7280', display: 'block' }}>Official CGPA</span>
            <strong style={{ fontSize: 20, color: '#e0781f', fontFamily: 'Montserrat, sans-serif' }}>
              {cgpa.toFixed(2)}
            </strong>
          </div>
          {termGpa !== null && (
            <div style={{ borderLeft: '1px solid #e5e7eb', paddingLeft: 16 }}>
              <span style={{ fontSize: 11.5, color: '#6b7280', display: 'block' }}>
                Filtered TGPA
              </span>
              <strong style={{ fontSize: 20, color: '#059669', fontFamily: 'Montserrat, sans-serif' }}>
                {termGpa.toFixed(2)}
              </strong>
            </div>
          )}
        </div>
      </div>

      <div className="ums-pill-tabs" style={{ marginBottom: 18 }}>
        <button
          type="button"
          className={`ums-pill-tab ${selectedTerm === 'ALL' ? 'active' : ''}`}
          onClick={() => setSelectedTerm('ALL')}
        >
          All Terms
        </button>
        {terms.map((t) => (
          <button
            key={t}
            type="button"
            className={`ums-pill-tab ${selectedTerm === t ? 'active' : ''}`}
            onClick={() => setSelectedTerm(t)}
          >
            {t}
          </button>
        ))}
      </div>

      <section className="ums-card" style={{ marginBottom: 20 }}>
        <div className="ums-table-wrap">
          <table className="ums-table">
            <thead>
              <tr>
                <th>Term</th>
                <th>Course</th>
                <th>Credits</th>
                <th>CA</th>
                <th>MTE</th>
                <th>ETE</th>
                <th>Total</th>
                <th>Grade</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((rec) => {
                const totalScore = rec.ca_score + rec.mte_score + rec.ete_score;
                const totalMax = rec.ca_max + rec.mte_max + rec.ete_max;
                return (
                  <tr key={rec.id}>
                    <td>
                      <span className="ums-badge ums-badge-gray">{rec.term}</span>
                    </td>
                    <td>
                      <strong>{rec.course_code}</strong> — {rec.course_title}
                    </td>
                    <td>{rec.credits}</td>
                    <td>
                      {rec.ca_score}/{rec.ca_max}
                    </td>
                    <td>{rec.mte_max > 0 ? `${rec.mte_score}/${rec.mte_max}` : '—'}</td>
                    <td>
                      {rec.grade === 'In Progress' ? 'Pending' : `${rec.ete_score}/${rec.ete_max}`}
                    </td>
                    <td>
                      <strong>
                        {totalScore}/{totalMax}
                      </strong>
                    </td>
                    <td>
                      <span
                        className={`ums-badge ${
                          rec.grade === 'O' || rec.grade === 'A+'
                            ? 'ums-badge-green'
                            : rec.grade === 'In Progress'
                              ? 'ums-badge-amber'
                              : 'ums-badge-blue'
                        }`}
                      >
                        <Award size={12} />
                        {rec.grade}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="ums-card">
        <div className="ums-card-header">
          <h2 className="ums-card-title">
            <TrendingUp size={16} style={{ verticalAlign: 'text-bottom', marginRight: 7 }} />
            Target CGPA Planner
          </h2>
        </div>

        <div className="ums-grid-3" style={{ alignItems: 'end' }}>
          <div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>
              Desired Cumulative CGPA
            </label>
            <input
              type="number"
              step="0.05"
              min="5"
              max="10"
              className="ums-field"
              value={targetCgpa}
              onChange={(e) => setTargetCgpa(Number(e.target.value))}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>
              Current Term Credits
            </label>
            <input
              type="number"
              min="4"
              max="30"
              className="ums-field"
              value={nextCredits}
              onChange={(e) => setNextCredits(Math.max(1, Number(e.target.value)))}
            />
          </div>
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 8,
              background: requiredNextTgpa <= 10 ? '#fff7ed' : '#fef2f2',
              border: `1px solid ${requiredNextTgpa <= 10 ? '#fed7aa' : '#fecaca'}`,
            }}
          >
            <div style={{ fontSize: 12, color: '#475569' }}>Required Current Term TGPA</div>
            <div
              style={{
                fontSize: 17,
                fontWeight: 800,
                color: requiredNextTgpa <= 10 ? '#c2410c' : '#991b1b',
              }}
            >
              {requiredNextTgpa <= 10
                ? `${Math.max(0, requiredNextTgpa).toFixed(2)} / 10.00`
                : `Exceeds 10.00 (${requiredNextTgpa.toFixed(2)})`}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
