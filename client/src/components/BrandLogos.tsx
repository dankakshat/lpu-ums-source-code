import { useId } from 'react';

export function LpuSealSvg({ size = 80, className = '' }: { size?: number; className?: string }) {
  const uid = useId().replace(/:/g, '');
  const topArc = `lpu-top-${uid}`;
  const bottomArc = `lpu-bot-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={className}
      aria-label="Lovely Professional University Seal"
    >
      <defs>
        <path id={topArc} d="M 16,60 A 44,44 0 1,1 104,60" />
        <path id={bottomArc} d="M 18,67 A 43,43 0 0,0 102,67" />
        <clipPath id={`inner-${uid}`}>
          <circle cx="60" cy="60" r="35" />
        </clipPath>
      </defs>

      <circle cx="60" cy="60" r="57" fill="#ffffff" stroke="#1e1e1e" strokeWidth="2.2" />
      <circle cx="60" cy="60" r="36.5" fill="#f78c30" stroke="#1e1e1e" strokeWidth="2" />

      <g clipPath={`url(#inner-${uid})`}>
        <rect x="20" y="20" width="80" height="80" fill="#f58220" />
        <polygon points="60,96 22,42 32,33" fill="#181818" />
        <polygon points="60,96 39,25 49,22" fill="#181818" />
        <polygon points="60,96 56,20 65,20" fill="#181818" />
        <polygon points="60,96 72,22 82,26" fill="#181818" />
        <polygon points="60,96 89,33 98,43" fill="#181818" />
        <circle cx="60" cy="96" r="10" fill="#181818" />
      </g>

      <text
        fill="#111111"
        fontSize="8.8"
        fontWeight="700"
        letterSpacing="0.95"
        fontFamily="Poppins, sans-serif"
      >
        <textPath href={`#${topArc}`} startOffset="50%" textAnchor="middle">
          LOVELY PROFESSIONAL UNIVERSITY
        </textPath>
      </text>

      <circle cx="14" cy="62" r="1.8" fill="#111111" />
      <circle cx="106" cy="62" r="1.8" fill="#111111" />

      <text
        fill="#111111"
        fontSize="8.2"
        fontWeight="700"
        letterSpacing="1.2"
        fontFamily="Poppins, sans-serif"
      >
        <textPath href={`#${bottomArc}`} startOffset="50%" textAnchor="middle">
          PUNJAB (INDIA)
        </textPath>
      </text>
    </svg>
  );
}

export function UmsWordmarkSvg({ height = 42, className = '' }: { height?: number; className?: string }) {
  const width = Math.round(height * 6.4);
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 320 50"
      className={className}
      aria-label="UMS University Management System"
    >
      {/* Tilted mortarboard cap */}
      <g transform="translate(3, 6) rotate(-18 18 18)">
        <polygon points="18,4 35,13 18,22 1,13" fill="#181818" />
        <path d="M8,17 L8,25 C8,28 28,28 28,25 L28,17 L18,22 Z" fill="#181818" />
        <line x1="33" y1="14" x2="33" y2="27" stroke="#f78c30" strokeWidth="2" />
        <circle cx="33" cy="28" r="2" fill="#f78c30" />
      </g>

      {/* Bold geometric 'ums' */}
      <text
        x="34"
        y="37"
        fontFamily="Poppins, Montserrat, sans-serif"
        fontWeight="800"
        fontSize="38"
        letterSpacing="-1.8"
      >
        <tspan fill="#f58220">u</tspan>
        <tspan fill="#141414">ms</tspan>
      </text>

      {/* UNIVERSITY / MANAGEMENT SYSTEM stacked caption */}
      <text
        x="126"
        y="21"
        fill="#222222"
        fontFamily="Poppins, sans-serif"
        fontWeight="400"
        fontSize="11.5"
        letterSpacing="5.6"
      >
        UNIVERSITY
      </text>
      <line x1="126" y1="26" x2="314" y2="26" stroke="#888888" strokeWidth="1" />
      <text
        x="126"
        y="39"
        fill="#222222"
        fontFamily="Poppins, sans-serif"
        fontWeight="400"
        fontSize="10.2"
        letterSpacing="1.25"
      >
        MANAGEMENT SYSTEM
      </text>
    </svg>
  );
}

export function LpuHeaderLogo({ className = '' }: { className?: string }) {
  return (
    <div className={`lpu-header-lockup ${className}`}>
      <LpuSealSvg size={58} />
      <div className="lpu-header-text">
        <div className="lpu-header-title">
          LOVELY PROFESSIONAL
          <br />
          UNIVERSITY
        </div>
        <div className="lpu-header-tagline">Transforming Education Transforming India</div>
      </div>
    </div>
  );
}

export function NaacBadgeSvg({ className = '' }: { className?: string }) {
  return (
    <svg
      width="176"
      height="62"
      viewBox="0 0 176 62"
      className={className}
      aria-label="NAAC Grade A++ Accredited University"
    >
      <rect x="1" y="1" width="174" height="60" rx="10" fill="#ffffff" stroke="#e4b74f" strokeWidth="1.8" />
      <circle cx="31" cy="31" r="21" fill="#fff7e2" stroke="#d49b24" strokeWidth="2" />
      <polygon
        points="31,15 35,24 45,25 37,32 39,42 31,37 23,42 25,32 17,25 27,24"
        fill="#f58220"
      />
      <text
        x="61"
        y="23"
        fill="#1e293b"
        fontFamily="Montserrat, Poppins, sans-serif"
        fontWeight="800"
        fontSize="13"
        letterSpacing="0.8"
      >
        NAAC
      </text>
      <rect x="60" y="28" width="96" height="22" rx="4" fill="#c92a2a" />
      <text
        x="108"
        y="43"
        textAnchor="middle"
        fill="#ffffff"
        fontFamily="Montserrat, Poppins, sans-serif"
        fontWeight="700"
        fontSize="11.5"
        letterSpacing="0.6"
      >
        GRADE A++
      </text>
      <text
        x="108"
        y="22"
        fill="#64748b"
        fontFamily="Poppins, sans-serif"
        fontWeight="600"
        fontSize="7.2"
      >
        ACCREDITED
      </text>
    </svg>
  );
}

export type PortalThumbType =
  | 'ums'
  | 'econnect'
  | 'lpulive'
  | 'myclass'
  | 'oas'
  | 'induction'
  | 'oms'
  | 'dashboards'
  | 'lpu'
  | 'lpude';

export function PortalPreviewThumb({ type }: { type: PortalThumbType }) {
  const palette: Record<PortalThumbType, { accent: string; bg: string; badge: string; label: string }> = {
    ums: { accent: '#f78c30', bg: '#fff4ec', badge: 'LOGIN PORTAL', label: 'UMS • Student & Faculty' },
    econnect: { accent: '#0284c7', bg: '#eff9ff', badge: 'DISTANCE EDU', label: 'LPU eConnect' },
    lpulive: { accent: '#ea580c', bg: '#fff7ed', badge: 'REALTIME CHAT', label: 'LPU Live' },
    myclass: { accent: '#0891b2', bg: '#ecfeff', badge: 'LIVE LECTURES', label: 'My Class' },
    oas: { accent: '#9a5b32', bg: '#fdf8f4', badge: 'ASSESSMENTS', label: 'OAS Exam Suite' },
    induction: { accent: '#e11d48', bg: '#fff1f2', badge: 'FRESHMEN 2026', label: 'Induction Guide' },
    oms: { accent: '#be123c', bg: '#fff1f2', badge: 'ADMIN WORKFLOW', label: 'Office Management' },
    dashboards: { accent: '#7c2d12', bg: '#faf5f0', badge: 'ANALYTICS', label: 'KPI Dashboards' },
    lpu: { accent: '#f59e0b', bg: '#fffbeb', badge: 'OFFICIAL SITE', label: 'www.lpu.in' },
    lpude: { accent: '#0369a1', bg: '#f0f9ff', badge: 'ONLINE DEGREE', label: 'lpude.in' },
  };

  const p = palette[type];

  return (
    <svg viewBox="0 0 240 155" className="portal-thumb-svg" aria-hidden="true">
      <rect width="240" height="155" rx="6" fill={p.bg} />
      <rect x="0" y="0" width="240" height="24" rx="6" fill="#ffffff" />
      <circle cx="14" cy="12" r="3.5" fill="#fb7185" />
      <circle cx="26" cy="12" r="3.5" fill="#fbbf24" />
      <circle cx="38" cy="12" r="3.5" fill="#34d399" />
      <rect x="52" y="7" width="120" height="10" rx="5" fill="#f1f5f9" />
      <rect x="180" y="6" width="48" height="12" rx="6" fill={p.accent} opacity="0.16" />
      <text x="204" y="14.5" textAnchor="middle" fill={p.accent} fontSize="6" fontWeight="700" fontFamily="Poppins, sans-serif">
        {p.badge}
      </text>

      {type === 'ums' ? (
        <>
          <rect x="14" y="34" width="104" height="108" rx="6" fill={p.accent} opacity="0.18" />
          <rect x="22" y="44" width="54" height="8" rx="3" fill={p.accent} />
          <rect x="22" y="58" width="82" height="5" rx="2.5" fill="#94a3b8" opacity="0.55" />
          <rect x="22" y="68" width="68" height="5" rx="2.5" fill="#94a3b8" opacity="0.45" />
          <rect x="22" y="88" width="86" height="44" rx="5" fill="#ffffff" />
          <circle cx="44" cy="110" r="13" fill={p.accent} opacity="0.25" />
          <path d="M38 110 L43 115 L51 105" stroke={p.accent} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <rect x="64" y="102" width="36" height="6" rx="2" fill="#334155" opacity="0.7" />
          <rect x="64" y="113" width="26" height="5" rx="2" fill="#94a3b8" />

          <rect x="128" y="34" width="98" height="108" rx="6" fill="#ffffff" stroke="#e2e8f0" />
          <text x="140" y="52" fill="#1e293b" fontSize="9" fontWeight="700" fontFamily="Poppins, sans-serif">
            Log in
          </text>
          <rect x="140" y="60" width="74" height="16" rx="3" fill="#fbf1f1" />
          <rect x="140" y="82" width="74" height="16" rx="3" fill="#fbf1f1" />
          <rect x="140" y="108" width="74" height="18" rx="9" fill="#f78c30" />
          <text x="177" y="119.5" textAnchor="middle" fill="#ffffff" fontSize="7.5" fontWeight="600" fontFamily="Poppins, sans-serif">
            Login
          </text>
        </>
      ) : type === 'lpulive' ? (
        <>
          <rect x="14" y="34" width="64" height="108" rx="6" fill="#ffffff" stroke="#e2e8f0" />
          <circle cx="28" cy="50" r="7" fill={p.accent} />
          <rect x="40" y="46" width="30" height="6" rx="3" fill="#334155" />
          <circle cx="28" cy="72" r="7" fill="#cbd5e1" />
          <rect x="40" y="68" width="28" height="6" rx="3" fill="#94a3b8" />
          <circle cx="28" cy="94" r="7" fill="#cbd5e1" />
          <rect x="40" y="90" width="24" height="6" rx="3" fill="#94a3b8" />
          <rect x="86" y="34" width="140" height="108" rx="6" fill="#ffffff" stroke="#e2e8f0" />
          <rect x="96" y="44" width="88" height="22" rx="8" fill="#fff7ed" stroke="#fed7aa" />
          <rect x="128" y="74" width="88" height="22" rx="8" fill={p.accent} opacity="0.9" />
          <rect x="96" y="108" width="120" height="22" rx="6" fill="#f8fafc" stroke="#e2e8f0" />
        </>
      ) : type === 'myclass' ? (
        <>
          <rect x="14" y="34" width="148" height="108" rx="6" fill="#0f172a" />
          <circle cx="88" cy="76" r="22" fill={p.accent} opacity="0.28" />
          <polygon points="82,66 100,76 82,86" fill="#ffffff" />
          <rect x="24" y="122" width="128" height="8" rx="4" fill="#334155" />
          <rect x="24" y="122" width="76" height="8" rx="4" fill={p.accent} />
          <rect x="168" y="34" width="58" height="50" rx="6" fill="#ffffff" stroke="#e2e8f0" />
          <circle cx="197" cy="54" r="10" fill={p.accent} opacity="0.25" />
          <rect x="168" y="92" width="58" height="50" rx="6" fill="#ffffff" stroke="#e2e8f0" />
          <rect x="176" y="104" width="42" height="6" rx="3" fill="#94a3b8" />
          <rect x="176" y="116" width="32" height="6" rx="3" fill="#cbd5e1" />
        </>
      ) : type === 'oas' ? (
        <>
          <rect x="14" y="34" width="212" height="108" rx="6" fill="#ffffff" stroke="#e2e8f0" />
          <rect x="26" y="46" width="120" height="8" rx="4" fill="#1e293b" />
          <rect x="166" y="44" width="48" height="14" rx="7" fill={p.accent} opacity="0.2" />
          <text x="190" y="53.5" textAnchor="middle" fill={p.accent} fontSize="7" fontWeight="700" fontFamily="Poppins, sans-serif">
            28:40
          </text>
          <circle cx="34" cy="76" r="6" fill={p.accent} />
          <rect x="48" y="72" width="140" height="7" rx="3.5" fill="#475569" />
          <circle cx="34" cy="98" r="6" fill="#e2e8f0" />
          <rect x="48" y="94" width="110" height="7" rx="3.5" fill="#94a3b8" />
          <circle cx="34" cy="120" r="6" fill="#e2e8f0" />
          <rect x="48" y="116" width="126" height="7" rx="3.5" fill="#94a3b8" />
        </>
      ) : (
        <>
          <rect x="14" y="34" width="60" height="108" rx="6" fill="#ffffff" stroke="#e2e8f0" />
          <rect x="22" y="44" width="44" height="8" rx="4" fill={p.accent} />
          <rect x="22" y="60" width="36" height="5" rx="2.5" fill="#cbd5e1" />
          <rect x="22" y="72" width="42" height="5" rx="2.5" fill="#cbd5e1" />
          <rect x="22" y="84" width="32" height="5" rx="2.5" fill="#cbd5e1" />
          <rect x="22" y="96" width="38" height="5" rx="2.5" fill="#cbd5e1" />

          <rect x="82" y="34" width="144" height="50" rx="6" fill="#ffffff" stroke="#e2e8f0" />
          <circle cx="102" cy="59" r="12" fill={p.accent} opacity="0.2" />
          <circle cx="102" cy="59" r="6" fill={p.accent} />
          <rect x="122" y="48" width="84" height="7" rx="3.5" fill="#334155" opacity="0.8" />
          <rect x="122" y="61" width="60" height="5" rx="2.5" fill="#94a3b8" />

          <rect x="82" y="92" width="68" height="50" rx="6" fill="#ffffff" stroke="#e2e8f0" />
          <rect x="92" y="122" width="10" height="12" rx="2" fill={p.accent} opacity="0.5" />
          <rect x="106" y="112" width="10" height="22" rx="2" fill={p.accent} opacity="0.75" />
          <rect x="120" y="102" width="10" height="32" rx="2" fill={p.accent} />

          <rect x="158" y="92" width="68" height="50" rx="6" fill="#ffffff" stroke="#e2e8f0" />
          <text x="192" y="116" textAnchor="middle" fill={p.accent} fontSize="10" fontWeight="700" fontFamily="Poppins, sans-serif">
            PORTAL
          </text>
          <text x="192" y="130" textAnchor="middle" fill="#64748b" fontSize="6.5" fontFamily="Poppins, sans-serif">
            {p.label}
          </text>
        </>
      )}
    </svg>
  );
}

export function TopRightArrowSvg() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M4 12L12 4M12 4H6M12 4V10"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
