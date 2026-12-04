import { useState, type FormEvent } from 'react';
import { KeyRound, Save, UserCheck } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../components/AuthContext';

export default function ProfileTab() {
  const { user, setUser } = useAuth();

  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [address, setAddress] = useState(user?.address || '');
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passMsg, setPassMsg] = useState('');
  const [passErr, setPassErr] = useState('');

  async function handleProfileSave(e: FormEvent) {
    e.preventDefault();
    setProfileMsg('');
    setProfileErr('');
    try {
      const res = await apiRequest<{ user: typeof user }>('/api/profile', {
        method: 'PATCH',
        body: JSON.stringify({ phone, email, address }),
      });
      if (res.user) setUser(res.user);
      setProfileMsg('Contact details updated in SQLite.');
    } catch (err) {
      setProfileErr(err instanceof Error ? err.message : 'Failed to update profile.');
    }
  }

  async function handlePasswordChange(e: FormEvent) {
    e.preventDefault();
    setPassMsg('');
    setPassErr('');
    try {
      const res = await apiRequest<{ message: string }>('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setPassMsg(res.message);
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setPassErr(err instanceof Error ? err.message : 'Password change failed.');
    }
  }

  return (
    <div>
      <div className="ums-page-header">
        <div>
          <h1 className="ums-page-title">Student / Faculty Profile</h1>
          <p className="ums-page-subtitle">
            Academic registration dossier, mentor assignment, and account security settings.
          </p>
        </div>
      </div>

      <div className="ums-grid-2" style={{ alignItems: 'start' }}>
        <section className="ums-card">
          <div className="ums-card-header">
            <h2 className="ums-card-title">
              <UserCheck size={16} style={{ verticalAlign: 'text-bottom', marginRight: 7 }} />
              Official UMS Record
            </h2>
            <span className="ums-badge ums-badge-amber">{user?.role.toUpperCase()}</span>
          </div>

          <div style={{ display: 'grid', gap: 10, fontSize: 13.5, marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 8, borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ color: '#6b7280' }}>Full Name</span>
              <strong>{user?.name}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 8, borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ color: '#6b7280' }}>Registration / UID</span>
              <strong>{user?.user_id}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 8, borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ color: '#6b7280' }}>Program / School</span>
              <strong style={{ textAlign: 'right' }}>{user?.program}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 8, borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ color: '#6b7280' }}>Batch &amp; Section</span>
              <span>
                {user?.batch} • {user?.section}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 8, borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ color: '#6b7280' }}>Date of Birth</span>
              <span>{user?.dob}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 8, borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ color: '#6b7280' }}>Hostel / Cabin</span>
              <strong>{user?.hostel}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#6b7280' }}>Assigned Mentor</span>
              <span>
                {user?.mentor_name} ({user?.mentor_uid})
              </span>
            </div>
          </div>

          <form onSubmit={handleProfileSave} style={{ display: 'grid', gap: 12 }}>
            <h3 style={{ margin: '4px 0 0', fontSize: 14.5 }}>Update Contact Information</h3>
            {profileErr && <div className="ums-login-error">{profileErr}</div>}
            {profileMsg && <div className="ums-login-success">{profileMsg}</div>}
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Phone Number
              </label>
              <input
                type="text"
                className="ums-field"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Email Address
              </label>
              <input
                type="email"
                className="ums-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Permanent Address
              </label>
              <input
                type="text"
                className="ums-field"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="ums-btn ums-btn-primary">
              <Save size={15} />
              <span>Save Contact Details</span>
            </button>
          </form>
        </section>

        <section className="ums-card">
          <div className="ums-card-header">
            <h2 className="ums-card-title">
              <KeyRound size={16} style={{ verticalAlign: 'text-bottom', marginRight: 7 }} />
              Change UMS Password
            </h2>
          </div>

          {passErr && <div className="ums-login-error">{passErr}</div>}
          {passMsg && <div className="ums-login-success">{passMsg}</div>}

          <form onSubmit={handlePasswordChange} style={{ display: 'grid', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Current Password
              </label>
              <input
                type="password"
                className="ums-field"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                New Password (min 6 characters)
              </label>
              <input
                type="password"
                className="ums-field"
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="ums-btn ums-btn-secondary">
              Update Password
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
