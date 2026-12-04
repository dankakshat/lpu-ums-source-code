import { useEffect, useState, type FormEvent } from 'react';
import { MessageSquarePlus, Send } from 'lucide-react';
import { apiRequest } from '../../api/client';
import type { RmsTicket } from '../../types/ums';

const RMS_CATEGORIES = [
  'Academics / Attendance',
  'Examination',
  'Hostel & Residential',
  'Accounts & Fee Refund',
  'IT Support (Lovely Infotech)',
  'Scholarship & Documents',
];

export default function RmsTab({ onCountChange }: { onCountChange?: () => void }) {
  const [tickets, setTickets] = useState<RmsTicket[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showNewForm, setShowNewForm] = useState(false);

  const [category, setCategory] = useState(RMS_CATEGORIES[0]);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'Normal' | 'High'>('Normal');
  const [replyText, setReplyText] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ tickets: RmsTicket[] }>('/api/rms')
      .then((res) => {
        setTickets(res.tickets);
        if (res.tickets.length > 0) setSelectedId(res.tickets[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleCreateTicket(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await apiRequest<{ ticket: RmsTicket }>('/api/rms', {
        method: 'POST',
        body: JSON.stringify({ category, subject, description, priority }),
      });
      setTickets((prev) => [res.ticket, ...prev]);
      setSelectedId(res.ticket.id);
      setSubject('');
      setDescription('');
      setShowNewForm(false);
      onCountChange?.();
    } finally {
      setBusy(false);
    }
  }

  async function handleReply(e: FormEvent) {
    e.preventDefault();
    if (!selectedId || !replyText.trim()) return;
    setBusy(true);
    try {
      const res = await apiRequest<{ ticket: RmsTicket }>(`/api/rms/${selectedId}/replies`, {
        method: 'POST',
        body: JSON.stringify({ message: replyText }),
      });
      setTickets((prev) => prev.map((t) => (t.id === res.ticket.id ? res.ticket : t)));
      setReplyText('');
    } finally {
      setBusy(false);
    }
  }

  async function toggleResolve(ticket: RmsTicket) {
    const nextStatus = ticket.status === 'Resolved' ? 'Open' : 'Resolved';
    const res = await apiRequest<{ ticket: RmsTicket }>(`/api/rms/${ticket.id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus }),
    });
    setTickets((prev) => prev.map((t) => (t.id === res.ticket.id ? res.ticket : t)));
    onCountChange?.();
  }

  const filtered =
    statusFilter === 'ALL' ? tickets : tickets.filter((t) => t.status === statusFilter);
  const activeTicket =
    filtered.find((t) => t.id === selectedId) || filtered[0] || null;

  if (loading) return <div className="ums-card">Loading RMS tickets...</div>;

  return (
    <div>
      <div className="ums-page-header">
        <div>
          <h1 className="ums-page-title">Relationship Management System (RMS)</h1>
          <p className="ums-page-subtitle">
            Log academic, hostel, exam, or IT grievances and track responses in SQLite.
          </p>
        </div>
        <button
          type="button"
          className="ums-btn ums-btn-primary"
          onClick={() => setShowNewForm((prev) => !prev)}
        >
          <MessageSquarePlus size={16} />
          <span>{showNewForm ? 'Close Form' : 'Log New RMS Request'}</span>
        </button>
      </div>

      {showNewForm && (
        <section className="ums-card" style={{ marginBottom: 20 }}>
          <h2 className="ums-card-title" style={{ marginBottom: 14 }}>
            Submit New RMS Ticket
          </h2>
          <form onSubmit={handleCreateTicket} style={{ display: 'grid', gap: 12 }}>
            <div className="ums-grid-2">
              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 5 }}>
                  Category
                </label>
                <select
                  className="ums-field"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {RMS_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 5 }}>
                  Priority
                </label>
                <select
                  className="ums-field"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as 'Normal' | 'High')}
                >
                  <option value="Normal">Normal</option>
                  <option value="High">High (Urgent)</option>
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 5 }}>
                Subject
              </label>
              <input
                type="text"
                className="ums-field"
                placeholder="Brief summary of your request..."
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 5 }}>
                Detailed Description
              </label>
              <textarea
                className="ums-field"
                rows={3}
                placeholder="Provide dates, course code, block/room number, or transaction details..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button
                type="button"
                className="ums-btn ums-btn-secondary"
                onClick={() => setShowNewForm(false)}
              >
                Cancel
              </button>
              <button type="submit" className="ums-btn ums-btn-primary" disabled={busy}>
                {busy ? 'Submitting...' : 'Submit RMS Ticket'}
              </button>
            </div>
          </form>
        </section>
      )}

      <div className="ums-pill-tabs" style={{ marginBottom: 16 }}>
        {['ALL', 'Open', 'In Progress', 'Resolved'].map((s) => (
          <button
            key={s}
            type="button"
            className={`ums-pill-tab ${statusFilter === s ? 'active' : ''}`}
            onClick={() => setStatusFilter(s)}
          >
            {s === 'ALL' ? `All Tickets (${tickets.length})` : s}
          </button>
        ))}
      </div>

      <div className="ums-grid-2" style={{ alignItems: 'start' }}>
        <div style={{ display: 'grid', gap: 10 }}>
          {filtered.length === 0 ? (
            <div className="ums-card">No RMS tickets match this filter.</div>
          ) : (
            filtered.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedId(t.id)}
                className="ums-card"
                style={{
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  borderColor: activeTicket?.id === t.id ? '#f78c30' : '#e5e7eb',
                  borderWidth: activeTicket?.id === t.id ? 2 : 1,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 8,
                    marginBottom: 6,
                  }}
                >
                  <strong style={{ fontSize: 12.5, color: '#e0781f' }}>{t.ticket_no}</strong>
                  <span
                    className={`ums-badge ${
                      t.status === 'Resolved'
                        ? 'ums-badge-green'
                        : t.status === 'In Progress'
                          ? 'ums-badge-amber'
                          : 'ums-badge-blue'
                    }`}
                  >
                    {t.status}
                  </span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#111827', marginBottom: 4 }}>
                  {t.subject}
                </div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>
                  {t.category} • Updated {t.updated_at}
                </div>
              </button>
            ))
          )}
        </div>

        <section className="ums-card">
          {!activeTicket ? (
            <p style={{ margin: 0, color: '#6b7280' }}>Select a ticket to inspect replies.</p>
          ) : (
            <>
              <div className="ums-card-header" style={{ alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#e0781f' }}>
                    {activeTicket.ticket_no} • {activeTicket.category}
                  </div>
                  <h2 className="ums-card-title" style={{ marginTop: 4 }}>
                    {activeTicket.subject}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => toggleResolve(activeTicket)}
                  className="ums-btn ums-btn-secondary ums-btn-sm"
                >
                  {activeTicket.status === 'Resolved' ? 'Reopen Ticket' : 'Mark Resolved'}
                </button>
              </div>

              <div style={{ display: 'grid', gap: 10, marginBottom: 16 }}>
                {activeTicket.replies.map((rep) => (
                  <div
                    key={rep.id}
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      background: rep.author_role === 'UMS Support' ? '#fff7ed' : '#f8fafc',
                      border: `1px solid ${rep.author_role === 'UMS Support' ? '#fed7aa' : '#e2e8f0'}`,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 12,
                        marginBottom: 4,
                      }}
                    >
                      <strong>
                        {rep.author_name} ({rep.author_role})
                      </strong>
                      <span style={{ color: '#6b7280' }}>{rep.created_at}</span>
                    </div>
                    <div style={{ fontSize: 13.5, color: '#1f2937', lineHeight: 1.5 }}>
                      {rep.message}
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleReply} style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  className="ums-field"
                  placeholder="Write a follow-up reply..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                />
                <button type="submit" className="ums-btn ums-btn-primary" disabled={busy}>
                  <Send size={15} />
                  <span>Send</span>
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
