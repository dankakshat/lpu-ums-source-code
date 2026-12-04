import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Mail, User, X } from 'lucide-react';
import { useAuth } from '../components/AuthContext';
import { LpuSealSvg, UmsWordmarkSvg } from '../components/BrandLogos';
import '../styles/login.css';

const CAMPUS_OFFICES = [
  'HeadOffice',
  'Ambedkar Chowk',
  'Bhutan',
  'Jammu',
  'Nepal',
  'BanglaDesh',
  'Tanzania',
  'Kenya',
  'Indonesia',
  'Sudan',
  'TamilnaduCA1',
  'Yemen',
  'Nigeria',
  'Afghanistan',
  'JAMMU_CO',
  'PUNJAB_CA1',
  'DELHI_CO',
  'CHANDIGARH_CO',
  'LPU_ONLINE',
];

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [slideIndex, setSlideIndex] = useState(0);
  const [office, setOffice] = useState('HeadOffice');
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showMailModal, setShowMailModal] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev === 0 ? 1 : 0));
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(userId, password, office);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo(demoUid: string, demoPass: string) {
    setUserId(demoUid);
    setPassword(demoPass);
    setError('');
  }

  return (
    <div className="ums-login-shell">
      {/* Left 50% Showcase Carousel */}
      <aside className="ums-login-banner" aria-label="LPU Highlights Carousel">
        <div
          className={`ums-carousel-slide ${
            slideIndex === 0 ? 'slide-sustainability' : 'slide-accreditation'
          }`}
        >
          <div className="ums-angled-orange" />

          {/* Architectural Campus Vector Accent */}
          <svg
            className="ums-campus-silhouette"
            viewBox="0 0 280 220"
            fill="none"
            aria-hidden="true"
          >
            <rect x="45" y="70" width="75" height="140" rx="4" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.22)" />
            <rect x="132" y="34" width="90" height="176" rx="4" fill="rgba(255,255,255,0.16)" stroke="rgba(255,255,255,0.28)" />
            <rect x="150" y="54" width="18" height="18" rx="2" fill="rgba(247,140,48,0.55)" />
            <rect x="182" y="54" width="18" height="18" rx="2" fill="rgba(247,140,48,0.55)" />
            <rect x="150" y="86" width="18" height="18" rx="2" fill="rgba(255,255,255,0.35)" />
            <rect x="182" y="86" width="18" height="18" rx="2" fill="rgba(255,255,255,0.35)" />
            <rect x="150" y="118" width="18" height="18" rx="2" fill="rgba(255,255,255,0.35)" />
            <rect x="182" y="118" width="18" height="18" rx="2" fill="rgba(255,255,255,0.35)" />
            <rect x="10" y="115" width="48" height="95" rx="3" fill="rgba(255,255,255,0.1)" />
            <line x1="0" y1="210" x2="280" y2="210" stroke="rgba(255,255,255,0.35)" strokeWidth="2" />
          </svg>

          <div className="ums-slide-content">
            <div className="ums-carousel-top-bar">
              <Link to="/" className="ums-back-gateway-pill">
                <ArrowLeft size={14} />
                <span>All UMS Portals</span>
              </Link>
              <div className="ums-carousel-dots" role="tablist" aria-label="Slides">
                <button
                  type="button"
                  role="tab"
                  aria-selected={slideIndex === 0}
                  aria-label="Sustainability Impact Slide"
                  className={`ums-carousel-dot ${slideIndex === 0 ? 'active' : ''}`}
                  onClick={() => setSlideIndex(0)}
                />
                <button
                  type="button"
                  role="tab"
                  aria-selected={slideIndex === 1}
                  aria-label="NAAC A++ Excellence Slide"
                  className={`ums-carousel-dot ${slideIndex === 1 ? 'active' : ''}`}
                  onClick={() => setSlideIndex(1)}
                />
              </div>
            </div>

            {slideIndex === 0 ? (
              <div className="ums-hero-headline-wrap">
                <span className="ums-hero-eyebrow">Times Higher Education Impact Rankings</span>
                <h1 className="ums-hero-title">
                  LPU Sets New Global Benchmarks in the Sustainability Impact Ratings 2026
                </h1>
                <div className="ums-rank-cards">
                  <div className="ums-rank-badge">
                    <div className="ums-rank-number">1st</div>
                    <div className="ums-rank-caption">
                      IN INDIA
                      <br />
                      Govt. &amp; Private Universities
                    </div>
                  </div>
                  <div className="ums-rank-badge">
                    <div className="ums-rank-number">23rd</div>
                    <div className="ums-rank-caption">
                      GLOBALLY
                      <br />
                      Sustainability Impact
                    </div>
                  </div>
                </div>
                <p className="ums-hero-subnote">
                  Recognized worldwide for clean energy campus infrastructure, industry research
                  partnerships, and inclusive quality education across 600+ acres.
                </p>
              </div>
            ) : (
              <div className="ums-hero-headline-wrap">
                <span className="ums-hero-eyebrow">NAAC Accredited Grade A++</span>
                <h1 className="ums-hero-title">
                  Empowering 30,000+ Learners Across Engineering, Management &amp; Research
                </h1>
                <div className="ums-rank-cards">
                  <div className="ums-rank-badge">
                    <div className="ums-rank-number">A++</div>
                    <div className="ums-rank-caption">
                      NAAC GRADE
                      <br />
                      Highest Accreditation
                    </div>
                  </div>
                  <div className="ums-rank-badge">
                    <div className="ums-rank-number">2,200+</div>
                    <div className="ums-rank-caption">
                      RECRUITERS
                      <br />
                      Global Placement Network
                    </div>
                  </div>
                </div>
                <p className="ums-hero-subnote">
                  Access live attendance tracking, interactive timetables, RMS grievance support,
                  and examination seating plans from one unified UMS workspace.
                </p>
              </div>
            )}

            <div className="ums-benchmark-strip">
              <span>
                <strong>Lovely Professional University</strong> • Jalandhar-Delhi G.T. Road, Phagwara
              </span>
              <span>UMS Portal v2.6 Replica</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Right 50% Login Card */}
      <main className="ums-login-form-pane">
        <div className="ums-brand-row">
          <LpuSealSvg size={80} />
          <UmsWordmarkSvg height={42} />
        </div>

        <section className="ums-login-card" aria-label="UMS Login Form">
          <form onSubmit={handleSubmit}>
            <div className="ums-login-header-row">
              <h3>Log in</h3>
              <select
                aria-label="Campus or Office Location"
                className="ums-office-select"
                value={office}
                onChange={(e) => setOffice(e.target.value)}
              >
                {CAMPUS_OFFICES.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            {error && (
              <div className="ums-login-error" role="alert">
                {error}
              </div>
            )}

            <div className="ums-input-group">
              <input
                type="text"
                name="txtU"
                id="txtU"
                className="ums-input-field"
                placeholder="User ID"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                required
                autoComplete="username"
              />
              <span className="ums-input-icon" aria-hidden="true">
                <User size={19} strokeWidth={1.8} />
              </span>
            </div>

            <div className="ums-input-group">
              <input
                type={showPassword ? 'text' : 'password'}
                name="txtPwd"
                id="txtPwd"
                className="ums-input-field"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                className="ums-input-icon clickable"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <Eye size={19} strokeWidth={1.8} /> : <EyeOff size={19} strokeWidth={1.8} />}
              </button>
            </div>

            <button type="submit" className="ums-submit-btn" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Login'}
            </button>

            <div className="ums-forgot-wrap">
              <Link to="/forgot-password" className="ums-forgot-link">
                Forgot your password?
              </Link>
            </div>

            <div className="ums-demo-accounts-box">
              <div className="ums-demo-title">Local Replica Demo Accounts (Click to Fill)</div>
              <div className="ums-demo-pills">
                <button
                  type="button"
                  className="ums-demo-pill"
                  onClick={() => fillDemo('12214567', 'Student@123')}
                >
                  Student (B.Tech CSE): 12214567
                </button>
                <button
                  type="button"
                  className="ums-demo-pill"
                  onClick={() => fillDemo('12308912', 'Student@123')}
                >
                  Student (BBA): 12308912
                </button>
                <button
                  type="button"
                  className="ums-demo-pill"
                  onClick={() => fillDemo('F10421', 'Faculty@123')}
                >
                  Faculty: F10421
                </button>
              </div>
            </div>
          </form>
        </section>

        <button
          type="button"
          className="ums-student-mail-footer"
          onClick={() => setShowMailModal(true)}
        >
          <Mail size={19} color="#f78c30" />
          <span>Student Mail</span>
        </button>
      </main>

      {showMailModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15,23,42,0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
            zIndex: 60,
          }}
          onClick={() => setShowMailModal(false)}
        >
          <div
            style={{
              background: '#fff',
              borderRadius: 12,
              maxWidth: 460,
              width: '100%',
              padding: 24,
              boxShadow: '0 20px 50px rgba(0,0,0,0.25)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 18 }}>LPU Student Mail (Microsoft 365)</h3>
              <button
                type="button"
                onClick={() => setShowMailModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <p style={{ fontSize: 13.5, color: '#475569', lineHeight: 1.6 }}>
              On the live portal, <strong>Student Mail</strong> routes to Microsoft Outlook
              (`@lpu.in`) using your University Registration ID. In this local replica, log in with a
              demo account to inspect your synced circulars, RMS messages, and profile email.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 18 }}>
              <a
                href="https://www.outlook.com/"
                target="_blank"
                rel="noreferrer"
                className="ums-btn ums-btn-secondary"
              >
                Open Outlook.com
              </a>
              <button
                type="button"
                className="ums-btn ums-btn-primary"
                onClick={() => setShowMailModal(false)}
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
