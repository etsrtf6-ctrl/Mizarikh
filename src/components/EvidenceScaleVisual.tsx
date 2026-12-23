import { motion } from 'motion/react';
import { TRANSLATIONS, Language } from '../lib/translations';

interface EvidenceScaleVisualProps {
  verdictKey: 'myth' | 'partial' | 'fact' | 'debate' | null | undefined;
  language?: Language;
}

export function EvidenceScaleVisual({ verdictKey, language = 'ar' }: EvidenceScaleVisualProps) {
  const t = TRANSLATIONS[language];
  let angleDegrees = 0;
  let statusText = t.scaleWeightBalancing;
  let colorClass = 'text-gold-bright';
  let descText = t.scaleWeightBalancing; // fallback

  if (verdictKey === 'fact') {
    angleDegrees = 12;
    statusText = t.scaleFactStatus;
    colorClass = 'text-emerald-500';
    descText = t.scaleFactDesc;
  } else if (verdictKey === 'myth') {
    angleDegrees = -12;
    statusText = t.scaleMythStatus;
    colorClass = 'text-rose-500';
    descText = t.scaleMythDesc;
  } else if (verdictKey === 'partial') {
    angleDegrees = 4;
    statusText = t.scalePartialStatus;
    colorClass = 'text-amber-500';
    descText = t.scalePartialDesc;
  } else if (verdictKey === 'debate') {
    angleDegrees = 0;
    statusText = t.scaleDebateStatus;
    colorClass = 'text-muted-blue';
    descText = t.scaleDebateDesc;
  } else {
    // defaults
    if (language === 'en') {
      descText = 'Measuring historical authenticity of evidence across primary recording sources.';
    } else if (language === 'darija') {
      descText = 'كنعبروا دابا الثقة واليقين د هاد الرواية ف المصادر التاريخية القديمة.';
    } else {
      descText = 'يتم الآن قياس الموثوقية التاريخية للأدلة والقرائن عبر مصادر التدوين الأولى.';
    }
  }

  // Convert to radians for trigonometric calculations
  const angleRad = (angleDegrees * Math.PI) / 180;

  // Center pivot point of the scale
  const cx = 160;
  const cy = 40;
  const halfBeamLength = 100;

  // Compute beam endpoints based on tilt angle
  const rx = cx + halfBeamLength * Math.cos(angleRad);
  const ry = cy + halfBeamLength * Math.sin(angleRad);

  const lx = cx - halfBeamLength * Math.cos(angleRad);
  const ly = cy - halfBeamLength * Math.sin(angleRad);

  // Compute needle tip pointing upwards from center perpendicular to beam
  const needleHeight = 25;
  const nx = cx - needleHeight * Math.sin(angleRad);
  const ny = cy - needleHeight * Math.cos(angleRad);

  // Hanging pans configurations
  const panWidth = 44;
  const hangDistance = 45;

  // Pans center positions hanging straight down
  const lpx = lx;
  const lpy = ly + hangDistance;

  const rpx = rx;
  const rpy = ry + hangDistance;

  return (
    <div className="w-full max-w-md mx-auto my-6 p-5 rounded-2xl border border-parchment/5 bg-parchment/[0.02] flex flex-col items-center justify-center relative overflow-hidden shadow-inner">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gold-bright/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-muted-blue/5 rounded-full blur-3xl pointer-events-none"></div>
      
      <span className="text-[10px] uppercase tracking-wider text-parchment/30 font-bold mb-1 font-ui">{t.scaleIndicator}</span>
      <h4 className={`text-sm font-bold font-ui mb-1 ${colorClass}`}>
        {statusText}
      </h4>
      <p className="text-[11.5px] text-parchment/60 text-center max-w-sm mb-4 leading-relaxed font-ui">
        {descText}
      </p>

      {/* The Visual Scale SVG */}
      <div className="relative w-[320px] h-[155px] flex items-center justify-center">
        <svg 
          width="320" 
          height="155" 
          viewBox="0 0 320 155" 
          fill="none" 
          className="overflow-visible"
        >
          {/* Stationary Scale Dial Arc */}
          <path 
            d="M 120 40 A 40 40 0 0 1 200 40" 
            stroke="currentColor" 
            strokeWidth="1.5" 
            strokeDasharray="2 4"
            className="text-parchment/15"
          />
          <line x1="160" y1="10" x2="160" y2="16" stroke="currentColor" strokeWidth="2" className="text-parchment/30" />
          <line x1="125" y1="23" x2="129" y2="28" stroke="currentColor" strokeWidth="1.5" className="text-parchment/15" />
          <line x1="195" y1="23" x2="191" y2="28" stroke="currentColor" strokeWidth="1.5" className="text-parchment/15" />

          {/* Scale Base Pillar (Stationary) */}
          <rect x="120" y="140" width="80" height="6" rx="3" fill="currentColor" className="text-parchment/20" />
          <rect x="140" y="134" width="40" height="6" rx="2" fill="currentColor" className="text-parchment/30" />
          <path d="M 157 40 L 157 135 L 163 135 L 163 40 Z" fill="currentColor" className="text-parchment/15" />
          {/* Golden accents on the pillar */}
          <circle cx="160" cy="80" r="4" fill="currentColor" className="text-gold-bright/60" />
          <circle cx="160" cy="110" r="3" fill="currentColor" className="text-parchment/30" />

          {/* Central Pivot Cap (Golden center ring) */}
          <circle cx="160" cy="40" r="6" fill="currentColor" className="text-gold-bright" />
          <circle cx="160" cy="40" r="2" fill="currentColor" className="text-bg-panel" />

          {/* Dynamic Balanced Swaying / Rotating Group */}
          {/* 1. The Needle (indicates tilt on the dial behind) */}
          <motion.line
            x1={cx}
            y1={cy}
            x2={nx}
            y2={ny}
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            className={verdictKey === 'fact' ? 'text-[#059669]' : verdictKey === 'myth' ? 'text-rubric' : 'text-gold-bright'}
            animate={{ x2: nx, y2: ny }}
            transition={{ type: 'spring', stiffness: 80, damping: 15 }}
          />

          {/* 2. The Balance Beam Line */}
          <motion.line
            x1={lx}
            y1={ly}
            x2={rx}
            y2={ry}
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            className="text-gold-bright"
            animate={{ x1: lx, y1: ly, x2: rx, y2: ry }}
            transition={{ type: 'spring', stiffness: 80, damping: 15 }}
          />

          {/* Beam Tips Accents */}
          <motion.circle
            cx={lx}
            cy={ly}
            r="3.5"
            fill="currentColor"
            className="text-gold-bright"
            animate={{ cx: lx, cy: ly }}
            transition={{ type: 'spring', stiffness: 80, damping: 15 }}
          />
          <motion.circle
            cx={rx}
            cy={ry}
            r="3.5"
            fill="currentColor"
            className="text-gold-bright"
            animate={{ cx: rx, cy: ry }}
            transition={{ type: 'spring', stiffness: 80, damping: 15 }}
          />

          {/* 3. Left Pan (Claim / Myth side) */}
          {/* Suspension lines from (lx, ly) to the pan base */}
          <motion.line
            x1={lx}
            y1={ly}
            x2={lpx - panWidth / 2}
            y2={lpy}
            stroke="currentColor"
            strokeWidth="1"
            className="text-parchment/20"
            animate={{ x1: lx, y1: ly, x2: lpx - panWidth / 2, y2: lpy }}
            transition={{ type: 'spring', stiffness: 80, damping: 15 }}
          />
          <motion.line
            x1={lx}
            y1={ly}
            x2={lpx + panWidth / 2}
            y2={lpy}
            stroke="currentColor"
            strokeWidth="1"
            className="text-parchment/20"
            animate={{ x1: lx, y1: ly, x2: lpx + panWidth / 2, y2: lpy }}
            transition={{ type: 'spring', stiffness: 80, damping: 15 }}
          />
          {/* Pan Arch */}
          <motion.path
            d={`M ${lpx - panWidth / 2} ${lpy} A ${panWidth / 2} 18 0 0 0 ${lpx + panWidth / 2} ${lpy}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="text-parchment/35"
            animate={{ d: `M ${lpx - panWidth / 2} ${lpy} A ${panWidth / 2} 18 0 0 0 ${lpx + panWidth / 2} ${lpy}` }}
            transition={{ type: 'spring', stiffness: 80, damping: 15 }}
          />
          {/* Left Pan Plate */}
          <motion.rect
            x={lpx - panWidth / 2 - 2}
            y={lpy - 1}
            width={panWidth + 4}
            height={4}
            rx="1.5"
            fill="currentColor"
            className={verdictKey === 'myth' ? 'text-rubric/80' : 'text-parchment/40'}
            animate={{ x: lpx - panWidth / 2 - 2, y: lpy - 1 }}
            transition={{ type: 'spring', stiffness: 80, damping: 15 }}
          />
          {/* Weight Indicator inside Left Pan */}
          {verdictKey === 'myth' && (
            <motion.path
              d={`M ${lpx - 10} ${lpy - 1} Q ${lpx} ${lpy - 15} ${lpx + 10} ${lpy - 1} Z`}
              fill="currentColor"
              className="text-rubric/20"
              animate={{ d: `M ${lpx - 10} ${lpy - 1} Q ${lpx} ${lpy - 15} ${lpx + 10} ${lpy - 1} Z` }}
              transition={{ type: 'spring', stiffness: 80, damping: 15 }}
            />
          )}
          {verdictKey === 'partial' && (
            <motion.circle
              cx={lpx}
              cy={lpy - 5}
              r="4"
              fill="currentColor"
              className="text-amber-500/40"
              animate={{ cx: lpx, cy: lpy - 5 }}
              transition={{ type: 'spring', stiffness: 80, damping: 15 }}
            />
          )}

          {/* 4. Right Pan (Truth / Evidence side) */}
          {/* Suspension lines from (rx, ry) to the pan base */}
          <motion.line
            x1={rx}
            y1={ry}
            x2={rpx - panWidth / 2}
            y2={rpy}
            stroke="currentColor"
            strokeWidth="1"
            className="text-parchment/20"
            animate={{ x1: rx, y1: ry, x2: rpx - panWidth / 2, y2: rpy }}
            transition={{ type: 'spring', stiffness: 80, damping: 15 }}
          />
          <motion.line
            x1={rx}
            y1={ry}
            x2={rpx + panWidth / 2}
            y2={rpy}
            stroke="currentColor"
            strokeWidth="1"
            className="text-parchment/20"
            animate={{ x1: rx, y1: ry, x2: rpx + panWidth / 2, y2: rpy }}
            transition={{ type: 'spring', stiffness: 80, damping: 15 }}
          />
          {/* Pan Arch */}
          <motion.path
            d={`M ${rpx - panWidth / 2} ${rpy} A ${panWidth / 2} 18 0 0 0 ${rpx + panWidth / 2} ${rpy}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="text-parchment/35"
            animate={{ d: `M ${rpx - panWidth / 2} ${rpy} A ${panWidth / 2} 18 0 0 0 ${rpx + panWidth / 2} ${rpy}` }}
            transition={{ type: 'spring', stiffness: 80, damping: 15 }}
          />
          {/* Right Pan Plate */}
          <motion.rect
            x={rpx - panWidth / 2 - 2}
            y={rpy - 1}
            width={panWidth + 4}
            height={4}
            rx="1.5"
            fill="currentColor"
            className={verdictKey === 'fact' ? 'text-[#059669]/80' : 'text-parchment/40'}
            animate={{ x: rpx - panWidth / 2 - 2, y: rpy - 1 }}
            transition={{ type: 'spring', stiffness: 80, damping: 15 }}
          />
          {/* Weight / Sparks inside Right Pan */}
          {verdictKey === 'fact' && (
            <motion.path
              d={`M ${rpx - 12} ${rpy - 1} Q ${rpx} ${rpy - 18} ${rpx + 12} ${rpy - 1} Z`}
              fill="currentColor"
              className="text-[#059669]/20"
              animate={{ d: `M ${rpx - 12} ${rpy - 1} Q ${rpx} ${rpy - 18} ${rpx + 12} ${rpy - 1} Z` }}
              transition={{ type: 'spring', stiffness: 80, damping: 15 }}
            />
          )}
          {verdictKey === 'partial' && (
            <motion.path
              d={`M ${rpx - 8} ${rpy - 1} Q ${rpx} ${rpy - 10} ${rpx + 8} ${rpy - 1} Z`}
              fill="currentColor"
              className="text-amber-500/30"
              animate={{ d: `M ${rpx - 8} ${rpy - 1} Q ${rpx} ${rpy - 10} ${rpx + 8} ${rpy - 1} Z` }}
              transition={{ type: 'spring', stiffness: 80, damping: 15 }}
            />
          )}
          {verdictKey === 'debate' && (
            <motion.circle
              cx={rpx}
              cy={rpy - 5}
              r="4"
              fill="currentColor"
              className="text-muted-blue/40"
              animate={{ cx: rpx, cy: rpy - 5 }}
              transition={{ type: 'spring', stiffness: 80, damping: 15 }}
            />
          )}
        </svg>

        {/* Floating Pan Labels underneath */}
        <motion.span 
          className={`absolute text-[10px] font-bold font-ui px-1.5 py-0.5 rounded border pointer-events-none transition-colors duration-300 ${
            verdictKey === 'myth' ? 'bg-rose-500/10 border-rose-500/20 text-rose-500' : 'bg-parchment/5 border-parchment/10 text-parchment/40'
          }`}
          style={{ 
            left: `${((lx) / 320) * 100}%`, 
            top: `${((ly + hangDistance + 10) / 155) * 100}%`,
            transform: 'translateX(-50%)'
          }}
          animate={{ left: `${((lx) / 320) * 100}%`, top: `${((ly + hangDistance + 8) / 155) * 100}%` }}
          transition={{ type: 'spring', stiffness: 80, damping: 15 }}
        >
          {t.scaleClaimPan}
        </motion.span>

        <motion.span 
          className={`absolute text-[10px] font-bold font-ui px-1.5 py-0.5 rounded border pointer-events-none transition-colors duration-300 ${
            verdictKey === 'fact' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-parchment/5 border-parchment/10 text-parchment/40'
          }`}
          style={{ 
            left: `${((rx) / 320) * 100}%`, 
            top: `${((ry + hangDistance + 10) / 155) * 100}%`,
            transform: 'translateX(-50%)'
          }}
          animate={{ left: `${((rx) / 320) * 100}%`, top: `${((ry + hangDistance + 8) / 155) * 100}%` }}
          transition={{ type: 'spring', stiffness: 80, damping: 15 }}
        >
          {t.scaleEvidencePan}
        </motion.span>
      </div>
    </div>
  );
}
