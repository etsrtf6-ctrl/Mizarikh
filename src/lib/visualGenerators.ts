/**
 * Programmatic Visual Vector & Emblem Generator
 * Generates vector graphics, historic stamps, geometric Islamic stars, monograms, and crests.
 */

export interface EmblemOptions {
  title?: string;
  subtitle?: string;
  era?: string;
  type?: 'seal' | 'monogram' | 'geometric_star' | 'crest' | 'isnad_chart';
  accentColor?: string;
  size?: number;
}

export function generateProgrammaticSvg(options: EmblemOptions): string {
  const {
    title = 'ميزان التحقيق التاريخي',
    subtitle = 'توثيق معتمد بالمصادر والأسانيد',
    era = 'تحقيق مقارن',
    type = 'seal',
    accentColor = '#e4c268',
    size = 280
  } = options;

  if (type === 'geometric_star') {
    return generateIslamicStarSvg(title, subtitle, accentColor, size);
  }

  if (type === 'monogram') {
    return generateMonogramSvg(title, era, accentColor, size);
  }

  if (type === 'crest') {
    return generateScholarlyCrestSvg(title, subtitle, accentColor, size);
  }

  if (type === 'isnad_chart') {
    return generateIsnadChartSvg(title, subtitle, accentColor, size);
  }

  // Default: Historic Seal / Stamp
  return generateHistoricSealSvg(title, subtitle, era, accentColor, size);
}

function generateHistoricSealSvg(title: string, subtitle: string, era: string, color: string, size: number): string {
  const cleanTitle = (title || 'ميزان التاريخ').slice(0, 32);
  const cleanSub = (subtitle || 'المصادر المعتمدة').slice(0, 36);

  return `<svg viewBox="0 0 300 300" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg" style="max-width:100%; height:auto;">
    <defs>
      <radialGradient id="sealGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${color}" stop-opacity="0.25"/>
        <stop offset="70%" stop-color="${color}" stop-opacity="0.05"/>
        <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
      </radialGradient>
      <path id="circlePathTop" d="M 40,150 A 110,110 0 0,1 260,150" fill="none"/>
      <path id="circlePathBottom" d="M 260,150 A 110,110 0 0,1 40,150" fill="none"/>
      <filter id="sealDrop" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="${color}" flood-opacity="0.3"/>
      </filter>
    </defs>

    <!-- Outer Glow -->
    <circle cx="150" cy="150" r="145" fill="url(#sealGlow)"/>

    <!-- Concentric Decorative Rings -->
    <circle cx="150" cy="150" r="138" fill="none" stroke="${color}" stroke-width="1.5" stroke-dasharray="3 3" opacity="0.6"/>
    <circle cx="150" cy="150" r="132" fill="none" stroke="${color}" stroke-width="3" opacity="0.85"/>
    <circle cx="150" cy="150" r="122" fill="none" stroke="${color}" stroke-width="1" opacity="0.7"/>

    <!-- Circular Arabesque Beads -->
    ${Array.from({ length: 24 }).map((_, i) => {
      const angle = (i * 360 / 24) * (Math.PI / 180);
      const x = 150 + 127 * Math.cos(angle);
      const y = 150 + 127 * Math.sin(angle);
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.8" fill="${color}" opacity="0.8"/>`;
    }).join('')}

    <!-- Curving Text along Path -->
    <text font-family="'Amiri', serif" font-size="12" font-weight="bold" fill="${color}" letter-spacing="1">
      <textPath href="#circlePathTop" startOffset="50%" text-anchor="middle">
        ✦ ${cleanTitle} ✦
      </textPath>
    </text>

    <text font-family="'Amiri', serif" font-size="10.5" fill="${color}" opacity="0.9">
      <textPath href="#circlePathBottom" startOffset="50%" text-anchor="middle">
        • ${cleanSub} •
      </textPath>
    </text>

    <!-- Inner Core Circle -->
    <circle cx="150" cy="150" r="88" fill="none" stroke="${color}" stroke-width="1.8" opacity="0.9"/>
    <circle cx="150" cy="150" r="82" fill="none" stroke="${color}" stroke-width="1" stroke-dasharray="2 2" opacity="0.6"/>

    <!-- Center Geometric 8-Point Star Motif -->
    <g transform="translate(150, 150)" stroke="${color}" fill="none" stroke-width="1.5">
      <rect x="-36" y="-36" width="72" height="72" rx="4" opacity="0.85"/>
      <rect x="-36" y="-36" width="72" height="72" rx="4" transform="rotate(45)" opacity="0.85"/>
      <circle cx="0" cy="0" r="26" fill="${color}" fill-opacity="0.15" stroke="${color}" stroke-width="1.2"/>
    </g>

    <!-- Center Icon Symbol: Scale & Quill -->
    <g transform="translate(150, 150)" fill="${color}" text-anchor="middle">
      <path d="M -16,-6 L 16,-6 L 0,-18 Z" fill="${color}" opacity="0.9"/>
      <line x1="0" y1="-18" x2="0" y2="16" stroke="${color}" stroke-width="2"/>
      <line x1="-16" y1="-6" x2="-16" y2="8" stroke="${color}" stroke-width="1.2"/>
      <line x1="16" y1="-6" x2="16" y2="8" stroke="${color}" stroke-width="1.2"/>
      <path d="M -22,8 Q -16,14 -10,8 Z" fill="${color}"/>
      <path d="M 10,8 Q 16,14 22,8 Z" fill="${color}"/>
      <circle cx="0" cy="16" r="4" fill="${color}"/>
      <!-- Era Tag -->
      <text y="32" font-family="'Cairo', sans-serif" font-size="9" font-weight="bold" fill="${color}" opacity="0.95">${era}</text>
    </g>
  </svg>`;
}

function generateIslamicStarSvg(title: string, subtitle: string, color: string, size: number): string {
  const cleanTitle = (title || 'العمارة والتاريخ').slice(0, 24);
  return `<svg viewBox="0 0 300 300" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="starGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${color}" stop-opacity="0.3"/>
        <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <circle cx="150" cy="150" r="140" fill="url(#starGlow)"/>
    <circle cx="150" cy="150" r="134" fill="none" stroke="${color}" stroke-width="2" opacity="0.7"/>
    <circle cx="150" cy="150" r="126" fill="none" stroke="${color}" stroke-width="1" stroke-dasharray="4 4"/>

    <!-- Multi-layer 12-pointed Islamic Rosette -->
    <g transform="translate(150, 150)" stroke="${color}" fill="none" stroke-width="1.5">
      ${[0, 30, 60].map(deg => `
        <rect x="-65" y="-65" width="130" height="130" transform="rotate(${deg})" rx="6" opacity="0.75"/>
      `).join('')}
      ${[0, 45].map(deg => `
        <rect x="-45" y="-45" width="90" height="90" transform="rotate(${deg})" fill="${color}" fill-opacity="0.08" opacity="0.9"/>
      `).join('')}
      <circle cx="0" cy="0" r="32" fill="${color}" fill-opacity="0.2" stroke="${color}" stroke-width="2"/>
    </g>

    <text x="150" y="146" font-family="'Amiri', serif" font-size="14" font-weight="bold" fill="${color}" text-anchor="middle">
      ${cleanTitle}
    </text>
    <text x="150" y="166" font-family="'Cairo', sans-serif" font-size="9" fill="${color}" opacity="0.8" text-anchor="middle">
      ${(subtitle || 'مخطط هندسي وتاريخي').slice(0, 28)}
    </text>
  </svg>`;
}

function generateMonogramSvg(title: string, era: string, color: string, size: number): string {
  const initials = (title || 'م ت').slice(0, 16);
  return `<svg viewBox="0 0 300 300" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="monoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${color}" stop-opacity="0.9"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0.6"/>
      </linearGradient>
    </defs>
    
    <!-- Outer Shield/Cartouche -->
    <path d="M 150,20 C 240,20 270,70 270,160 C 270,230 190,275 150,285 C 110,275 30,230 30,160 C 30,70 60,20 150,20 Z" 
          fill="none" stroke="${color}" stroke-width="2.5" opacity="0.85"/>
    <path d="M 150,30 C 230,30 258,75 258,158 C 258,222 185,264 150,273 C 115,264 42,222 42,158 C 42,75 70,30 150,30 Z" 
          fill="none" stroke="${color}" stroke-width="1" stroke-dasharray="3 3" opacity="0.6"/>

    <!-- Tughra / Monogram flourishes -->
    <path d="M 80,180 C 70,110 130,70 180,80 C 220,90 230,140 190,170 C 140,205 90,150 140,110 C 170,85 220,110 200,160" 
          fill="none" stroke="url(#monoGrad)" stroke-width="3" stroke-linecap="round"/>
    <path d="M 110,200 Q 150,130 190,200" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round"/>
    <line x1="150" y1="65" x2="150" y2="215" stroke="${color}" stroke-width="2" stroke-linecap="round"/>
    
    <!-- Calligraphic Name Plaque -->
    <text x="150" y="235" font-family="'Amiri', serif" font-size="15" font-weight="bold" fill="${color}" text-anchor="middle">
      ${initials}
    </text>
    <text x="150" y="252" font-family="'Cairo', sans-serif" font-size="9" fill="${color}" opacity="0.8" text-anchor="middle">
      ${era || 'وثيقة محققة'}
    </text>
  </svg>`;
}

function generateScholarlyCrestSvg(title: string, subtitle: string, color: string, size: number): string {
  return `<svg viewBox="0 0 300 300" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
    <!-- Crest Shield Outline -->
    <path d="M 150,25 L 260,55 L 260,160 C 260,225 150,275 150,275 C 150,275 40,225 40,160 L 40,55 Z" 
          fill="none" stroke="${color}" stroke-width="3" opacity="0.9"/>
    <path d="M 150,38 L 246,65 L 246,155 C 246,212 150,258 150,258 C 150,258 54,212 54,155 L 54,65 Z" 
          fill="${color}" fill-opacity="0.06" stroke="${color}" stroke-width="1.2" stroke-dasharray="4 2"/>

    <!-- Crossed Quill and Sword/Key -->
    <g transform="translate(150, 115)" stroke="${color}" stroke-width="2">
      <line x1="-45" y1="-35" x2="45" y2="35" stroke-linecap="round"/>
      <line x1="45" y1="-35" x2="-45" y2="35" stroke-linecap="round"/>
      <!-- Manuscript Scroll in Center -->
      <rect x="-24" y="-20" width="48" height="40" rx="6" fill="#121826" stroke="${color}" stroke-width="1.8"/>
      <line x1="-15" y1="-10" x2="15" y2="-10" stroke="${color}" stroke-width="1.5"/>
      <line x1="-15" y1="0" x2="15" y2="0" stroke="${color}" stroke-width="1.5"/>
      <line x1="-15" y1="10" x2="5" y2="10" stroke="${color}" stroke-width="1.5"/>
    </g>

    <!-- Banner Ribbon -->
    <path d="M 60,200 L 150,185 L 240,200 L 225,225 L 150,210 L 75,225 Z" fill="${color}" opacity="0.95"/>
    <text x="150" y="202" font-family="'Amiri', serif" font-size="11" font-weight="bold" fill="#0f172a" text-anchor="middle">
      ${(title || 'معهد التحقيق والتاريخ').slice(0, 26)}
    </text>
    <text x="150" y="244" font-family="'Cairo', sans-serif" font-size="9" font-weight="bold" fill="${color}" text-anchor="middle">
      ${(subtitle || 'أصالة المتن وعدالة الإسناد').slice(0, 30)}
    </text>
  </svg>`;
}

function generateIsnadChartSvg(title: string, subtitle: string, color: string, size: number): string {
  return `<svg viewBox="0 0 360 220" width="${size}" height="${(size * 0.61).toFixed(0)}" xmlns="http://www.w3.org/2000/svg">
    <!-- Isnad Transmission Network Diagram -->
    <defs>
      <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="${color}"/>
      </marker>
    </defs>
    
    <!-- Level 1: Primary Source (المصنف الأصلي) -->
    <g transform="translate(60, 110)">
      <circle cx="0" cy="0" r="28" fill="#1e293b" stroke="${color}" stroke-width="2"/>
      <text y="-4" font-family="'Cairo', sans-serif" font-size="9" font-weight="bold" fill="${color}" text-anchor="middle">المؤرخ المدون</text>
      <text y="10" font-family="'Cairo', sans-serif" font-size="7.5" fill="#94a3b8" text-anchor="middle">الطبقة الأولى</text>
    </g>

    <!-- Connector 1 -->
    <line x1="88" y1="110" x2="142" y2="110" stroke="${color}" stroke-width="2" stroke-dasharray="3 3" marker-end="url(#arrow)"/>

    <!-- Level 2: Intermediary Narrators -->
    <g transform="translate(180, 60)">
      <circle cx="0" cy="0" r="24" fill="#1e293b" stroke="#059669" stroke-width="2"/>
      <text y="-2" font-family="'Cairo', sans-serif" font-size="8.5" font-weight="bold" fill="#34d399" text-anchor="middle">راوٍ ثقة</text>
      <text y="10" font-family="'Cairo', sans-serif" font-size="7" fill="#94a3b8" text-anchor="middle">متصل السند</text>
    </g>

    <g transform="translate(180, 160)">
      <circle cx="0" cy="0" r="24" fill="#1e293b" stroke="#d97706" stroke-width="2"/>
      <text y="-2" font-family="'Cairo', sans-serif" font-size="8.5" font-weight="bold" fill="#fbbf24" text-anchor="middle">رواية مرسلة</text>
      <text y="10" font-family="'Cairo', sans-serif" font-size="7" fill="#94a3b8" text-anchor="middle">محل نظر</text>
    </g>

    <!-- Connectors -->
    <line x1="88" y1="100" x2="156" y2="70" stroke="${color}" stroke-width="1.5" marker-end="url(#arrow)"/>
    <line x1="88" y1="120" x2="156" y2="150" stroke="${color}" stroke-width="1.5" marker-end="url(#arrow)"/>

    <!-- Level 3: Contemporary Witness / Event Origin -->
    <g transform="translate(300, 110)">
      <circle cx="0" cy="0" r="28" fill="#1e293b" stroke="${color}" stroke-width="2.5"/>
      <text y="-4" font-family="'Cairo', sans-serif" font-size="9" font-weight="bold" fill="${color}" text-anchor="middle">شاهد الواقعة</text>
      <text y="10" font-family="'Cairo', sans-serif" font-size="7.5" fill="#94a3b8" text-anchor="middle">أصل الخبر</text>
    </g>

    <line x1="204" y1="70" x2="272" y2="100" stroke="#059669" stroke-width="2" marker-end="url(#arrow)"/>
    <line x1="204" y1="150" x2="272" y2="120" stroke="#d97706" stroke-width="1.5" stroke-dasharray="2 2" marker-end="url(#arrow)"/>

    <!-- Chart Title -->
    <text x="180" y="205" font-family="'Amiri', serif" font-size="11" font-weight="bold" fill="${color}" text-anchor="middle">
      ${(title || 'شجرة تخريج الروايات ومسالك النقل').slice(0, 38)}
    </text>
  </svg>`;
}
