import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bell, Check, Pin, Search } from 'lucide-react';
import { apiRequest } from '../../api/client';
import type { AnnouncementItem } from '../../types/ums';

const CATEGORIES = ['ALL', 'Examination', 'Academic', 'Placement', 'Events', 'Hostel'];

export default function AnnouncementsTab({ onReadChange }: { onReadChange?: () => void }) {
  const [searchParams] = useSearchParams();
  const [items, setItems] = useState<AnnouncementItem[]>([]);
  const [category, setCategory] = useState('ALL');
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selected, setSelected] = useState<AnnouncementItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ announcements: AnnouncementItem[] }>('/api/announcements')
      .then((res) => {
        setItems(res.announcements);
        if (res.announcements.length > 0) setSelected(res.announcements[0]);
      })
      .finally(() => setLoading(false));
  }, []);

  async function toggleRead(item: AnnouncementItem, markRead: boolean) {
    await apiRequest(`/api/announcements/${item.id}/read`, {
      method: 'POST',
      body: JSON.stringify({ read: markRead }),
    });
    setItems((prev) =>
      prev.map((a) => (a.id === item.id ? { ...a, is_read: markRead ? 1 : 0 } : a))
    );
    if (selected?.id === item.id) {
      setSelected({ ...item, is_read: markRead ? 1 : 0 });
    }
    onReadChange?.();
  }

  function openAnnouncement(item: AnnouncementItem) {
    setSelected(item);
    if (!item.is_read) {
      toggleRead(item, true);
    }
  }

  const filtered = items.filter((item) => {
    const matchCat = category === 'ALL' || item.category === category;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.issued_by.toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  if (loading) return <div className="ums-card">Loading circulars &amp; notices...</div>;

  return (
    <div>
      <div className="ums-page-header">
        <div>
          <h1 className="ums-page-title">University Circulars &amp; Announcements</h1>
          <p className="ums-page-subtitle">
            Official notices from Controller of Examinations, Academic Affairs, and Placement Cell.
          </p>
        </div>

        <div className="dash-search-wrap" style={{ maxWidth: 280 }}>
          <Search size={15} className="dash-search-icon" />
          <input
            type="search"
            className="dash-search-input"
            placeholder="Filter circulars..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="ums-pill-tabs" style={{ marginBottom: 16 }}>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            className={`ums-pill-tab ${category === c ? 'active' : ''}`}
            onClick={() => setCategory(c)}
          >
            {c === 'ALL' ? 'All Circulars' : c}
          </button>
        ))}
      </div>

      <div className="ums-grid-2" style={{ alignItems: 'start' }}>
        <div style={{ display: 'grid', gap: 10 }}>
          {filtered.length === 0 ? (
            <div className="ums-card">No circulars found matching your filters.</div>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openAnnouncement(item)}
                className="ums-card"
                style={{
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  background: item.is_read ? '#ffffff' : '#fffaf5',
                  borderColor: selected?.id === item.id ? '#f78c30' : '#e5e7eb',
                  borderWidth: selected?.id === item.id ? 2 : 1,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <span className="ums-badge ums-badge-amber">{item.category}</span>
                    {!item.is_read && <span className="ums-badge ums-badge-blue">Unread</span>}
                    {item.is_pinned === 1 && <Pin size={13} color="#e0781f" />}
                  </div>
                  <span style={{ fontSize: 11.5, color: '#6b7280' }}>{item.published_at}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#111827', marginBottom: 4 }}>
                  {item.title}
                </div>
                <div style={{ fontSize: 12.5, color: '#6b7280' }}>{item.summary}</div>
              </button>
            ))
          )}
        </div>

        <section className="ums-card">
          {!selected ? (
            <p style={{ margin: 0, color: '#6b7280' }}>Select an announcement to read the full circular.</p>
          ) : (
            <>
              <div className="ums-card-header" style={{ alignItems: 'flex-start' }}>
                <div>
                  <span className="ums-badge ums-badge-amber">{selected.category}</span>
                  <h2 className="ums-card-title" style={{ marginTop: 8, fontSize: 18 }}>
                    {selected.title}
                  </h2>
                </div>
                <button
                  type="button"
                  className="ums-btn ums-btn-secondary ums-btn-sm"
                  onClick={() => toggleRead(selected, !selected.is_read)}
                >
                  <Check size={14} />
                  <span>{selected.is_read ? 'Mark Unread' : 'Mark Read'}</span>
                </button>
              </div>
              <div style={{ fontSize: 12.5, color: '#6b7280', marginBottom: 16 }}>
                <Bell size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                Issued by <strong>{selected.issued_by}</strong> • {selected.published_at}
              </div>
              <p style={{ fontSize: 14, lineHeight: 1.7, color: '#1f2937', margin: 0 }}>
                {selected.body}
              </p>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
