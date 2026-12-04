import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink } from 'lucide-react';
import { LpuHeaderLogo, NaacBadgeSvg } from '../components/BrandLogos';
import '../styles/gateway.css';

interface SubPortalInfo {
  title: string;
  tagline: string;
  gradientClass: string;
  officialUrl: string;
  highlights: string[];
  actionLabel: string;
  actionTo: string;
}

const SUB_PORTALS: Record<string, SubPortalInfo> = {
  econnect: {
    title: 'LPU (eConnect)',
    tagline: 'Unified Learning & Student Portal for Distance & Online Programs',
    gradientClass: 'gradient2',
    officialUrl: 'https://ums.lpu.in/econnect',
    highlights: [
      'Self-Learning Material (e-SLM) & recorded video lectures',
      'Online assignment submissions and continuous evaluation scores',
      'Personal Contact Programme (PCP) schedules and exam date sheets',
    ],
    actionLabel: 'Sign in via UMS Portal',
    actionTo: '/lpuums',
  },
  lpulive: {
    title: 'LPU Live',
    tagline: 'Real-Time University Messaging & Course Broadcast Channels',
    gradientClass: 'gradient4',
    officialUrl: 'https://lpulive.lpu.in',
    highlights: [
      'Section-wise faculty announcements and instant class rescheduling alerts',
      'Peer-to-peer study channels and placement drive updates',
      'Synced directly with UMS courses and timetable slots',
    ],
    actionLabel: 'Open Announcements in UMS',
    actionTo: '/dashboard/announcements',
  },
  myclass: {
    title: 'My Class',
    tagline: 'Virtual Classroom & Interactive Lecture Delivery Platform',
    gradientClass: 'gradient3',
    officialUrl: 'https://myclass.lpu.in/',
    highlights: [
      'Join scheduled live classes directly from your UMS timetable',
      'Download faculty presentations, code labs, and recorded sessions',
      'Automated attendance sync with your UMS Attendance Tracker',
    ],
    actionLabel: 'View Today’s Classes in UMS',
    actionTo: '/dashboard/timetable',
  },
  oas: {
    title: 'Online Assessment System (OAS)',
    tagline: 'Proctored Coding Tests, Quizzes & Mid-Term Assessments',
    gradientClass: 'gradient5',
    officialUrl: 'https://oas.lpu.in/',
    highlights: [
      'Timed objective MCQs and competitive coding test environments',
      'Instant CA evaluation syncing into UMS Marks & Grades',
      'Placement mock drives and analytical skill benchmarks',
    ],
    actionLabel: 'Check Marks & Exams in UMS',
    actionTo: '/dashboard/marks',
  },
  induction: {
    title: 'Freshmen Induction',
    tagline: 'Welcome & Onboarding Guide for Newly Admitted Students',
    gradientClass: 'gradient6',
    officialUrl: 'https://ums.lpu.in/induction',
    highlights: [
      'Block-by-block campus map, hostel reporting, and mentor assignment',
      'Document verification checklist and LPU ID card collection',
      'Orientation timetable and student club registration',
    ],
    actionLabel: 'Explore Student Portal',
    actionTo: '/lpuums',
  },
  oms: {
    title: 'Office Management System (OMS)',
    tagline: 'Staff Workflow, Leave Approvals & Administrative Operations',
    gradientClass: 'gradient6',
    officialUrl: 'https://oms.lpu.in/',
    highlights: [
      'Faculty leave management, appraisal tracking, and duty allocation',
      'Inter-departmental file movement and digital approvals',
      'Sign in with Faculty demo credentials (F10421) in UMS',
    ],
    actionLabel: 'Login as Demo Faculty',
    actionTo: '/lpuums',
  },
  dashboards: {
    title: 'LPU (Dashboards)',
    tagline: 'Executive Academic, Placement & Accreditation Intelligence',
    gradientClass: 'gradient5',
    officialUrl: 'http://dashboards.lpu.in/',
    highlights: [
      'Real-time semester attendance trends and school performance KPIs',
      'Placement cohort statistics and company conversion metrics',
      'Integrated view inside the UMS Student & Faculty Dashboard',
    ],
    actionLabel: 'Open UMS Dashboard',
    actionTo: '/dashboard',
  },
  lpu: {
    title: 'LPU.in',
    tagline: 'Official Portal of Lovely Professional University, Punjab',
    gradientClass: 'gradient4',
    officialUrl: 'https://www.lpu.in/',
    highlights: [
      'NAAC Grade A++ accredited university spanning 600+ acres',
      'Ranked 1st in India and 23rd Globally in Sustainability Impact Ratings 2026',
      'Admissions, LPUNEST scholarships, and research centers',
    ],
    actionLabel: 'Proceed to UMS Login',
    actionTo: '/lpuums',
  },
  lpude: {
    title: 'LPUDE.in',
    tagline: 'Directorate of Distance Education & UGC-Entitled Online Degrees',
    gradientClass: 'gradient3',
    officialUrl: 'http://www.lpude.in/',
    highlights: [
      'Flexible BBA, BCA, MBA, MCA, and M.Com distance programs',
      '24/7 digital library access and weekend PCP support',
      'Unified credential access through eConnect & UMS',
    ],
    actionLabel: 'Go to UMS Portal',
    actionTo: '/lpuums',
  },
};

export default function SubPortalPage() {
  const { slug = 'econnect' } = useParams();
  const info = SUB_PORTALS[slug] || SUB_PORTALS.econnect;

  return (
    <div className="umsmain">
      <div className="gateway-container">
        <header className="gateway-logo-row">
          <LpuHeaderLogo />
          <NaacBadgeSvg />
        </header>

        <div style={{ maxWidth: 820, margin: '0 auto' }}>
          <Link
            to="/"
            className="link-button"
            style={{ marginBottom: 20, display: 'inline-flex' }}
          >
            <ArrowLeft size={15} />
            <span>Back to UMS Portal Directory</span>
          </Link>

          <article className={`featured-card ${info.gradientClass}`} style={{ padding: 34 }}>
            <div style={{ marginBottom: 18 }}>
              <span
                style={{
                  display: 'inline-block',
                  background: '#ffffff',
                  color: '#c2410c',
                  fontSize: 11.5,
                  fontWeight: 700,
                  padding: '4px 12px',
                  borderRadius: 999,
                  marginBottom: 12,
                }}
              >
                LPU Ecosystem Replica Module
              </span>
              <h1 style={{ margin: '0 0 8px', fontSize: 28, color: '#1f2937' }}>{info.title}</h1>
              <p style={{ margin: 0, fontSize: 15, color: '#374151' }}>{info.tagline}</p>
            </div>

            <div
              style={{
                background: 'rgba(255,255,255,0.86)',
                borderRadius: 10,
                padding: 20,
                marginBottom: 22,
              }}
            >
              <h3 style={{ margin: '0 0 12px', fontSize: 15, color: '#111827' }}>
                Module Capabilities
              </h3>
              <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'grid', gap: 10 }}>
                {info.highlights.map((item) => (
                  <li
                    key={item}
                    style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, color: '#334155' }}
                  >
                    <CheckCircle2 size={17} color="#f78c30" style={{ flexShrink: 0 }} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to={info.actionTo} className="ums-btn ums-btn-primary">
                <span>{info.actionLabel}</span>
                <ArrowRight size={15} />
              </Link>
              <a
                href={info.officialUrl}
                target="_blank"
                rel="noreferrer"
                className="link-button"
              >
                <span>Open Official Site</span>
                <ExternalLink size={14} />
              </a>
            </div>
          </article>
        </div>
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
