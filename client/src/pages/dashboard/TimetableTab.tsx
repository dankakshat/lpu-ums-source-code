import { useEffect, useState } from 'react';
import { Clock, MapPin, User } from 'lucide-react';
import { apiRequest } from '../../api/client';
import type { TimetableSlot } from '../../types/ums';

const DAYS: Array<TimetableSlot['day']> = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function TimetableTab() {
  const [slots, setSlots] = useState<TimetableSlot[]>([]);
  const [selectedDay, setSelectedDay] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);

  const todayMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const todayDay = todayMap[new Date().getDay()];

  useEffect(() => {
    apiRequest<{ slots: TimetableSlot[] }>('/api/timetable')
      .then((res) => setSlots(res.slots))
      .finally(() => setLoading(false));
  }, []);

  const visibleDays = selectedDay === 'ALL' ? DAYS : DAYS.filter((d) => d === selectedDay);

  if (loading) return <div className="ums-card">Loading weekly timetable...</div>;

  return (
    <div>
      <div className="ums-page-header">
        <div>
          <h1 className="ums-page-title">Weekly Class Timetable</h1>
          <p className="ums-page-subtitle">
            Room numbers follow LPU Block-Room convention (e.g. 34-402 = Block 34, Room 402).
          </p>
        </div>

        <div className="ums-pill-tabs">
          {(['ALL', 'Lecture', 'Practical', 'Tutorial'] as const).map((t) => (
            <button
              key={t}
              type="button"
              className={`ums-pill-tab ${typeFilter === t ? 'active' : ''}`}
              onClick={() => setTypeFilter(t)}
            >
              {t === 'ALL' ? 'All Types' : t}
            </button>
          ))}
        </div>
      </div>

      <div className="ums-pill-tabs" style={{ marginBottom: 18 }}>
        <button
          type="button"
          className={`ums-pill-tab ${selectedDay === 'ALL' ? 'active' : ''}`}
          onClick={() => setSelectedDay('ALL')}
        >
          Full Week (Mon–Sat)
        </button>
        {DAYS.map((day) => (
          <button
            key={day}
            type="button"
            className={`ums-pill-tab ${selectedDay === day ? 'active' : ''}`}
            onClick={() => setSelectedDay(day)}
          >
            {day}
            {day === todayDay ? ' • Today' : ''}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gap: 16 }}>
        {visibleDays.map((day) => {
          const daySlots = slots.filter(
            (s) => s.day === day && (typeFilter === 'ALL' || s.slot_type === typeFilter)
          );
          return (
            <section
              key={day}
              className="ums-card"
              style={day === todayDay ? { borderColor: '#f78c30', borderWidth: 1.5 } : undefined}
            >
              <div className="ums-card-header" style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <h2 className="ums-card-title">{day}</h2>
                  {day === todayDay && <span className="ums-badge ums-badge-amber">Today</span>}
                </div>
                <span style={{ fontSize: 12, color: '#6b7280' }}>
                  {daySlots.length} {daySlots.length === 1 ? 'session' : 'sessions'}
                </span>
              </div>

              {daySlots.length === 0 ? (
                <p style={{ margin: 0, fontSize: 13, color: '#6b7280' }}>
                  No matching classes scheduled on {day}.
                </p>
              ) : (
                <div className="ums-grid-3">
                  {daySlots.map((slot) => (
                    <div
                      key={slot.id}
                      style={{
                        border: '1px solid #e5e7eb',
                        borderRadius: 10,
                        padding: 14,
                        background: '#fafafa',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: 8,
                        }}
                      >
                        <strong style={{ color: '#e0781f', fontSize: 13.5 }}>
                          {slot.course_code}
                        </strong>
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
                      <div style={{ fontWeight: 600, fontSize: 14, color: '#111827', marginBottom: 10 }}>
                        {slot.course_title}
                      </div>
                      <div style={{ display: 'grid', gap: 5, fontSize: 12, color: '#475569' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Clock size={13} />
                          {slot.start_time} – {slot.end_time}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <MapPin size={13} />
                          Room {slot.room}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <User size={13} />
                          {slot.faculty_name}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
