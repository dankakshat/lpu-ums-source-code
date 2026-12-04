import { Link } from 'react-router-dom';
import {
  LpuHeaderLogo,
  NaacBadgeSvg,
  PortalPreviewThumb,
  TopRightArrowSvg,
  type PortalThumbType,
} from '../components/BrandLogos';
import '../styles/gateway.css';

interface ServiceCard {
  id: PortalThumbType;
  title: string;
  description: string;
  gradientClass: string;
  to: string;
}

const SERVICE_CARDS: ServiceCard[] = [
  {
    id: 'lpulive',
    title: 'LPU Live',
    description: 'Campus chat rooms, instant announcements, and faculty-student groups.',
    gradientClass: 'gradient4',
    to: '/portal/lpulive',
  },
  {
    id: 'myclass',
    title: 'My Class',
    description: 'Live interactive online classes, lecture recordings, and shared slides.',
    gradientClass: 'gradient3',
    to: '/portal/myclass',
  },
  {
    id: 'oas',
    title: 'Online Assessment System (OAS)',
    description: 'Scheduled MCQs, coding tests, and mid-term digital evaluations.',
    gradientClass: 'gradient5',
    to: '/portal/oas',
  },
  {
    id: 'induction',
    title: 'Freshmen Induction',
    description: 'New student onboarding schedule, orientation sessions, and campus guide.',
    gradientClass: 'gradient6',
    to: '/portal/induction',
  },
  {
    id: 'oms',
    title: 'Office Management System',
    description: 'Administrative approvals, HR leaves, and university office workflows.',
    gradientClass: 'gradient6',
    to: '/portal/oms',
  },
  {
    id: 'dashboards',
    title: 'LPU (Dashboards)',
    description: 'Institutional analytics, placement records, and academic KPIs.',
    gradientClass: 'gradient5',
    to: '/portal/dashboards',
  },
  {
    id: 'lpu',
    title: 'LPU.in',
    description: 'Official Lovely Professional University website, admissions, and rankings.',
    gradientClass: 'gradient4',
    to: '/portal/lpu',
  },
  {
    id: 'lpude',
    title: 'LPUDE.in',
    description: 'Directorate of Distance Education and UGC-entitled online degree programs.',
    gradientClass: 'gradient3',
    to: '/portal/lpude',
  },
];

export default function GatewayPage() {
  return (
    <div className="umsmain">
      <div className="gateway-container">
        <header className="gateway-logo-row">
          <LpuHeaderLogo />
          <NaacBadgeSvg />
        </header>

        {/* Top Row: 2 Featured Horizontal Cards */}
        <section className="featured-grid" aria-label="Primary University Portals">
          <article className="featured-card gradient1">
            <div className="featured-card-header">
              <h3>University Management System (UMS)</h3>
              <Link to="/lpuums" className="link-button">
                <span>Get Started</span>
                <TopRightArrowSvg />
              </Link>
            </div>
            <div className="featured-link-div">
              <div className="featured-thumb-wrap ums-border">
                <PortalPreviewThumb type="ums" />
              </div>
              <p className="featured-desc">
                Single sign-on gateway for LPU regular students and faculty to manage attendance,
                timetables, examination marks, fee receipts, and RMS requests.
              </p>
            </div>
          </article>

          <article className="featured-card gradient2">
            <div className="featured-card-header">
              <h3>LPU (eConnect)</h3>
              <Link to="/portal/econnect" className="link-button">
                <span>Get Started</span>
                <TopRightArrowSvg />
              </Link>
            </div>
            <div className="featured-link-div">
              <div className="featured-thumb-wrap">
                <PortalPreviewThumb type="econnect" />
              </div>
              <p className="featured-desc">
                Dedicated academic portal for Distance Education &amp; LPU Online learners covering
                e-SLM study material, assignments, PCP schedules, and exam portals.
              </p>
            </div>
          </article>
        </section>

        {/* Lower Grid: 8 Service Cards */}
        <section className="services-grid" aria-label="University Services">
          {SERVICE_CARDS.map((card) => (
            <article key={card.id} className={`service-card ${card.gradientClass}`}>
              <div>
                <div className="service-card-thumb">
                  <PortalPreviewThumb type={card.id} />
                </div>
                <h3>{card.title}</h3>
                <p>{card.description}</p>
              </div>
              <div className="service-card-footer">
                <Link to={card.to} className="link-button">
                  <span>Get Started</span>
                  <TopRightArrowSvg />
                </Link>
              </div>
            </article>
          ))}
        </section>
      </div>

      <footer className="ums-footer">
        <p className="ums-footer-primary">
          For any query contact : Lovely Infotech, Block 30 - Room 405
        </p>
        <p className="ums-footer-note">
          Note: In order to access UMS from outside campus, a minimum speed of 512 Kbps (recommended
          1 Mbps) is required.
        </p>
      </footer>
    </div>
  );
}
