import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, KeyRound, Mail, User } from 'lucide-react';
import { apiRequest } from '../api/client';
import { LpuSealSvg, UmsWordmarkSvg } from '../components/BrandLogos';
import '../styles/login.css';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [userId, setUserId] = useState('12214567');
  const [email, setEmail] = useState('aarav.12214567@lpu.in');
  const [otp, setOtp] = useState('');
  const [demoOtp, setDemoOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRequestOtp(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await apiRequest<{ message: string; demoOtp: string }>('/api/auth/forgot-password/request', {
        method: 'POST',
        body: JSON.stringify({ userId, email }),
      });
      setDemoOtp(res.demoOtp);
      setOtp(res.demoOtp);
      setSuccess(res.message);
      setStep('reset');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send OTP.');
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/auth/forgot-password/reset', {
        method: 'POST',
        body: JSON.stringify({ userId, otp, newPassword }),
      });
      setSuccess(res.message);
      setTimeout(() => navigate('/lpuums'), 1400);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="ums-login-form-pane" style={{ width: '100%' }}>
      <div className="ums-brand-row">
        <LpuSealSvg size={76} />
        <UmsWordmarkSvg height={40} />
      </div>

      <section className="ums-login-card" aria-label="Password Recovery">
        <div className="ums-login-header-row" style={{ marginBottom: 18 }}>
          <h3>Forgot Password</h3>
          <Link to="/lpuums" className="ums-btn ums-btn-secondary ums-btn-sm">
            <ArrowLeft size={14} />
            <span>Back to Login</span>
          </Link>
        </div>

        <p style={{ fontSize: 13.5, color: '#6b7280', marginTop: 0, marginBottom: 22 }}>
          Verify your Registration ID and registered LPU email to generate a local recovery OTP and
          reset your password in SQLite.
        </p>

        {error && <div className="ums-login-error">{error}</div>}
        {success && <div className="ums-login-success">{success}</div>}

        {step === 'request' ? (
          <form onSubmit={handleRequestOtp}>
            <div className="ums-input-group">
              <input
                type="text"
                className="ums-input-field"
                placeholder="User ID (e.g. 12214567)"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                required
              />
              <span className="ums-input-icon">
                <User size={18} />
              </span>
            </div>

            <div className="ums-input-group">
              <input
                type="email"
                className="ums-input-field"
                placeholder="Registered LPU Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <span className="ums-input-icon">
                <Mail size={18} />
              </span>
            </div>

            <button type="submit" className="ums-submit-btn" disabled={loading}>
              {loading ? 'Verifying...' : 'Send Verification OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword}>
            {demoOtp && (
              <div className="ums-demo-accounts-box" style={{ marginTop: 0, marginBottom: 18 }}>
                <div className="ums-demo-title">Local Demo OTP Generated</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#9a3412' }}>
                  OTP Code: {demoOtp}
                </div>
              </div>
            )}

            <div className="ums-input-group">
              <input
                type="text"
                className="ums-input-field"
                placeholder="6-Digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
              />
              <span className="ums-input-icon">
                <KeyRound size={18} />
              </span>
            </div>

            <div className="ums-input-group">
              <input
                type="password"
                className="ums-input-field"
                placeholder="New Password (min 6 characters)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>

            <button type="submit" className="ums-submit-btn" disabled={loading}>
              {loading ? 'Updating...' : 'Reset Password'}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
