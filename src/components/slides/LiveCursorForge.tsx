import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Play, 
  Pause, 
  FastForward, 
  CheckCircle2, 
  Wand2, 
  Terminal, 
  MousePointer2, 
  BookOpen, 
  Scale, 
  Check, 
  ArrowRight,
  Maximize2,
  ChevronLeft,
  FileText,
  Bookmark,
  Quote as QuoteIcon,
  Table as TableIcon,
  Stamp,
  ShieldCheck
} from 'lucide-react';
import { SlideItem, SlideTheme, StudioFormat } from '../../types';
import { generateProgrammaticSvg } from '../../lib/visualGenerators';

interface LiveCursorForgeProps {
  slide: SlideItem;
  theme: SlideTheme;
  format?: StudioFormat;
  paperOrientation?: 'portrait' | 'landscape';
  modelName: string;
  onComplete: () => void;
  onSkip: () => void;
  slideNumber?: number;
  totalSlides?: number;
  allSlides?: SlideItem[];
}

interface ForgeStep {
  targetX: number; // percentage
  targetY: number; // percentage
  action: 'cursor_move' | 'type_title' | 'type_subtitle' | 'draw_frame' | 'inject_column' | 'inject_sections' | 'inject_table' | 'stamp_verdict' | 'stamp_seal' | 'inject_footnotes' | 'finalize';
  label: string;
  codeSnippet?: string;
  durationMs: number;
}

export const LiveCursorForge: React.FC<LiveCursorForgeProps> = ({
  slide,
  theme,
  format = 'slides',
  paperOrientation = 'portrait',
  modelName,
  onComplete,
  onSkip,
  slideNumber = 1,
  totalSlides = 1,
  allSlides = []
}) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [typedTitle, setTypedTitle] = useState('');
  const [typedSubtitle, setTypedSubtitle] = useState('');
  const [visibleElements, setVisibleElements] = useState<Record<string, boolean>>({});
  const [isPaused, setIsPaused] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [cursorPos, setCursorPos] = useState({ x: 50, y: 50 });

  // Theme style configurations matching SlideRenderer
  const themeClasses: Record<SlideTheme, {
    container: string;
    title: string;
    subtitle: string;
    cardBg: string;
    border: string;
    accent: string;
    text: string;
    tagBg: string;
  }> = {
    manuscript: {
      container: 'bg-[#F4EFE6] text-[#2C2416] border-[#D4C3A3] shadow-2xl',
      title: 'text-[#3E2723] font-serif',
      subtitle: 'text-[#5D4037]/80 font-sans',
      cardBg: 'bg-[#EAE0CF]/70 border-[#D4C3A3]',
      border: 'border-[#C8B28E]',
      accent: 'text-[#8D6E63]',
      text: 'text-[#3E2723]',
      tagBg: 'bg-[#8D6E63]/15 text-[#5D4037] border-[#8D6E63]/30'
    },
    cosmic: {
      container: 'bg-[#080D1A] text-[#F3F4F6] border-[#1F293D] shadow-2xl',
      title: 'text-[#F9D67E] font-display drop-shadow-[0_2px_10px_rgba(249,214,126,0.3)]',
      subtitle: 'text-[#94A3B8]',
      cardBg: 'bg-[#0F172A]/80 border-[#1E293B]',
      border: 'border-[#1E293B]',
      accent: 'text-[#F9D67E]',
      text: 'text-[#F1F5F9]',
      tagBg: 'bg-[#F9D67E]/10 text-[#F9D67E] border-[#F9D67E]/30'
    },
    academic: {
      container: 'bg-[#FAF9F6] text-[#1E293B] border-[#E2E8F0] shadow-2xl',
      title: 'text-[#1E293B] font-serif font-bold',
      subtitle: 'text-[#64748B]',
      cardBg: 'bg-[#FFFFFF] border-[#E2E8F0]',
      border: 'border-[#CBD5E1]',
      accent: 'text-[#991B1B]',
      text: 'text-[#334155]',
      tagBg: 'bg-[#991B1B]/10 text-[#991B1B] border-[#991B1B]/20'
    },
    emerald: {
      container: 'bg-[#051F19] text-[#ECFDF5] border-[#064E3B] shadow-2xl',
      title: 'text-[#6EE7B7] font-display',
      subtitle: 'text-[#A7F3D0]/80',
      cardBg: 'bg-[#062D24]/80 border-[#047857]/40',
      border: 'border-[#065F46]',
      accent: 'text-[#34D399]',
      text: 'text-[#F0FDF4]',
      tagBg: 'bg-[#34D399]/15 text-[#6EE7B7] border-[#34D399]/30'
    },
    minimal: {
      container: 'bg-[#FFFFFF] text-[#09090B] border-[#E4E4E7] shadow-2xl',
      title: 'text-[#09090B] font-sans font-bold tracking-tight',
      subtitle: 'text-[#71717A]',
      cardBg: 'bg-[#F4F4F5] border-[#E4E4E7]',
      border: 'border-[#E4E4E7]',
      accent: 'text-[#18181B]',
      text: 'text-[#18181B]',
      tagBg: 'bg-[#18181B]/5 text-[#18181B] border-[#18181B]/20'
    },
    royal_gold: {
      container: 'bg-[#0B0F19] text-[#F9D67E] border-[#D4AF37]/40 shadow-2xl',
      title: 'text-[#E4C268] font-serif font-bold drop-shadow-[0_2px_8px_rgba(228,194,104,0.4)]',
      subtitle: 'text-[#E2E8F0]/80',
      cardBg: 'bg-[#121A2E]/90 border-[#D4AF37]/30',
      border: 'border-[#D4AF37]/40',
      accent: 'text-[#E4C268]',
      text: 'text-[#F8FAFC]',
      tagBg: 'bg-[#D4AF37]/15 text-[#E4C268] border-[#D4AF37]/40'
    },
    ocean: {
      container: 'bg-[#0B1A2C] text-[#E0F2FE] border-[#1E3A8A]',
      title: 'text-[#38BDF8] font-display',
      subtitle: 'text-[#93C5FD]',
      cardBg: 'bg-[#0F2942]/80',
      border: 'border-[#1E40AF]/50',
      accent: 'text-[#0284C7]',
      text: 'text-[#F0F9FF]',
      tagBg: 'bg-[#0369A1]/30 text-[#38BDF8] border-[#0284C7]'
    },
    midnight: {
      container: 'bg-[#090D16] text-[#E2E8F0] border-[#1E293B]',
      title: 'text-[#818CF8] font-display',
      subtitle: 'text-[#A5B4FC]',
      cardBg: 'bg-[#1E1B4B]/40',
      border: 'border-[#312E81]/50',
      accent: 'text-[#4F46E5]',
      text: 'text-[#F8FAFC]',
      tagBg: 'bg-[#3730A3]/30 text-[#818CF8] border-[#4F46E5]'
    },
    sand: {
      container: 'bg-[#FDFBF7] text-[#451A03] border-[#E7E5E4]',
      title: 'text-[#78350F] font-display',
      subtitle: 'text-[#92400E]',
      cardBg: 'bg-[#F5F5F4]',
      border: 'border-[#D6D3D1]',
      accent: 'text-[#D97706]',
      text: 'text-[#292524]',
      tagBg: 'bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]'
    }
  };

  const currentTheme = themeClasses[theme] || themeClasses.manuscript;
  const isDocument = format === 'document' || slide.layout === 'document_page';

  // Plan steps based on slide/document layout
  const steps = useRef<ForgeStep[]>([]).current;

  useEffect(() => {
    steps.length = 0; // reset
    setTypedTitle('');
    setTypedSubtitle('');
    setVisibleElements({});
    setCurrentStepIndex(0);

    if (isDocument) {
      // ---------------- DOCUMENT (A4) LIVE FORGE STEPS ----------------
      steps.push({
        targetX: 50,
        targetY: 10,
        action: 'cursor_move',
        label: 'تهيئة ورقة البحث A4 وضبط الترويسة الأكاديمية المختصرة',
        codeSnippet: `dossier.initSheet({ page: ${slideNumber}, format: "A4_DOSSIER" })`,
        durationMs: 500
      });

      steps.push({
        targetX: 30,
        targetY: 18,
        action: 'type_title',
        label: 'صياغة عنوان الورقة التحقيقية ومحور البحث',
        codeSnippet: `doc.setTitle("${slide.title.slice(0, 32)}...")`,
        durationMs: 1100
      });

      if (slide.subtitle) {
        steps.push({
          targetX: 40,
          targetY: 26,
          action: 'type_subtitle',
          label: 'توليد التوطئة والوصف التوثيقي المنهجي',
          codeSnippet: `doc.setSubtitle("${slide.subtitle.slice(0, 32)}...")`,
          durationMs: 800
        });
      }

      steps.push({
        targetX: 50,
        targetY: 45,
        action: 'inject_sections',
        label: 'تفكيك المباحث التاريخية وصياغة المتون والمقارنات النقدية',
        codeSnippet: `sections.hydrate(${slide.sections?.length || 2}) -> Isnad analysis & citations`,
        durationMs: 1200
      });

      if (slide.tableData && slide.tableData.headers?.length) {
        steps.push({
          targetX: 50,
          targetY: 65,
          action: 'inject_table',
          label: 'بناء جدول مقارنة الروايات ونقد الأسانيد',
          codeSnippet: `table.draw({ headers: [${slide.tableData.headers.join(', ')}] })`,
          durationMs: 900
        });
      }

      steps.push({
        targetX: 85,
        targetY: 82,
        action: 'stamp_seal',
        label: 'ابتكار وطباعة الختم الأكاديمي المعتمد برمجياً',
        codeSnippet: `svg.embedVectorSeal({ type: "${slide.programmaticVisual?.type || 'seal'}" })`,
        durationMs: 800
      });

      steps.push({
        targetX: 50,
        targetY: 92,
        action: 'inject_footnotes',
        label: 'توثيق الهوامش وتخريج المراجع والمخطوطات الأصلية',
        codeSnippet: `footnotes.compile(${slide.footnotes?.length || 2} references)`,
        durationMs: 800
      });

    } else {
      // ---------------- SLIDE (16:9) LIVE FORGE STEPS ----------------
      steps.push({
        targetX: 50,
        targetY: 18,
        action: 'cursor_move',
        label: 'تهيئة الشريحة وضبط الهوامش والسمة البصرية',
        codeSnippet: `forge.initPaperCanvas({ layout: "${slide.layout}", theme: "${theme}" })`,
        durationMs: 500
      });
      
      steps.push({
        targetX: 50,
        targetY: 28,
        action: 'type_title',
        label: 'صياغة وتضمين العنوان الرئيسي بالحروف الفصيحة الموزونة',
        codeSnippet: `slide.setTitle("${slide.title.slice(0, 32)}...")`,
        durationMs: 1100
      });

      if (slide.subtitle) {
        steps.push({
          targetX: 50,
          targetY: 38,
          action: 'type_subtitle',
          label: 'توليد العنوان الفرعي التوضيحي وضبط الخطوط',
          codeSnippet: `slide.setSubtitle("${slide.subtitle.slice(0, 32)}...")`,
          durationMs: 800
        });
      }

      if (slide.layout === 'comparison') {
        steps.push({
          targetX: 28,
          targetY: 62,
          action: 'inject_column',
          label: 'بناء بطاقة الروايات الاستشراقية / الشائعة وتلوين الإطار',
          codeSnippet: `canvas.drawCard({ col: "right", badge: "${slide.rightColumn?.badge || 'الشائع'}" })`,
          durationMs: 900
        });
        steps.push({
          targetX: 72,
          targetY: 62,
          action: 'inject_column',
          label: 'استدعاء نصوص التحقيق ومصادر الأسانيد في العمود المقابل',
          codeSnippet: `canvas.drawCard({ col: "left", badge: "${slide.leftColumn?.badge || 'الموثق'}" })`,
          durationMs: 900
        });
      } else if (slide.layout === 'timeline') {
        steps.push({
          targetX: 50,
          targetY: 62,
          action: 'inject_column',
          label: 'رسم المسار الزمني وتوزيع المحطات التاريخية أفقياً',
          codeSnippet: `timeline.renderNodes(${slide.timelineSteps?.length || 3})`,
          durationMs: 1000
        });
      } else if (slide.layout === 'quote') {
        steps.push({
          targetX: 50,
          targetY: 60,
          action: 'inject_column',
          label: 'إدراج صندوق الاقتباس التاريخي وتنسيق علامات التنصيص',
          codeSnippet: `quoteBox.insert({ author: "${slide.quoteAuthor || 'المؤرخ'}" })`,
          durationMs: 1000
        });
      } else if (slide.layout === 'verdict') {
        steps.push({
          targetX: 50,
          targetY: 60,
          action: 'stamp_verdict',
          label: 'وضع ختم الترجيح المعتمد وخلاصة ميزان التاريخ',
          codeSnippet: `verdict.applyStamp({ status: "${slide.verdictBadge?.verdict || 'myth'}" })`,
          durationMs: 1000
        });
      } else {
        steps.push({
          targetX: 50,
          targetY: 62,
          action: 'inject_column',
          label: 'توليد النقاط التحقيقية وتنسيق علامات التعداد',
          codeSnippet: `bullets.renderList(${slide.bullets?.length || 3})`,
          durationMs: 900
        });
      }
    }

    steps.push({
      targetX: 88,
      targetY: 88,
      action: 'finalize',
      label: 'اكتمال هندسة الصفحة وتطبيق الأنماط البصرية المعتمدة',
      codeSnippet: `forge.renderComplete({ page: "${slideNumber}/${totalSlides}" })`,
      durationMs: 500
    });
  }, [slide, theme, slideNumber, totalSlides, isDocument]);

  // Execution loop
  useEffect(() => {
    if (isPaused || steps.length === 0) return;

    if (currentStepIndex >= steps.length) {
      const timer = setTimeout(() => {
        onComplete();
      }, 500);
      return () => clearTimeout(timer);
    }

    const step = steps[currentStepIndex];
    if (!step) return;

    setCursorPos({ x: step.targetX, y: step.targetY });

    const adjustedDuration = Math.max(160, step.durationMs / speedMultiplier);

    if (step.action === 'type_title') {
      let charIdx = 0;
      const titleText = slide.title;
      const interval = setInterval(() => {
        if (charIdx <= titleText.length) {
          setTypedTitle(titleText.slice(0, charIdx));
          charIdx += 2;
        } else {
          clearInterval(interval);
        }
      }, Math.max(14, 32 / speedMultiplier));
    } else if (step.action === 'type_subtitle') {
      let charIdx = 0;
      const subText = slide.subtitle || '';
      const interval = setInterval(() => {
        if (charIdx <= subText.length) {
          setTypedSubtitle(subText.slice(0, charIdx));
          charIdx += 2;
        } else {
          clearInterval(interval);
        }
      }, Math.max(14, 28 / speedMultiplier));
    } else if (
      step.action === 'inject_column' || 
      step.action === 'stamp_verdict' || 
      step.action === 'inject_sections' || 
      step.action === 'inject_table' || 
      step.action === 'stamp_seal' || 
      step.action === 'inject_footnotes'
    ) {
      setVisibleElements(prev => ({ 
        ...prev, 
        [step.action]: true, 
        [`step_${currentStepIndex}`]: true 
      }));
    }

    const timer = setTimeout(() => {
      setCurrentStepIndex(prev => prev + 1);
    }, adjustedDuration);

    return () => clearTimeout(timer);
  }, [currentStepIndex, isPaused, speedMultiplier, steps]);

  const currentStep = steps[currentStepIndex] || steps[steps.length - 1];

  return (
    <div 
      onClick={onSkip}
      className={`relative w-full ${isDocument ? 'min-h-[520px] h-auto p-5 sm:p-7 md:p-9' : 'aspect-[16/9] p-6 md:p-10'} flex flex-col justify-between overflow-hidden select-none pointer-events-auto rounded-3xl border shadow-2xl transition-all duration-300 ${currentTheme.container} cursor-pointer group/forge`}
      dir="rtl"
      title="انقر لتخطي البث وعرض الوثيقة مباشرة"
    >
      {/* Click to skip hint overlay on hover */}
      <div className="absolute inset-0 bg-black/5 opacity-0 group-hover/forge:opacity-100 transition-opacity flex items-center justify-center z-50 pointer-events-none">
        <div className="bg-gold-bright text-ink px-4 py-2 rounded-full font-bold text-sm shadow-xl flex items-center gap-2">
          <FastForward size={16} />
          <span>تخطي العرض المباشر</span>
        </div>
      </div>
      
      {/* 1. OUTLINE MULTI-STAGE PROGRESS HEADER (TOP OF CANVAS) */}
      <div className="flex items-center justify-between gap-3 bg-[#060912]/92 backdrop-blur-md border border-gold/30 rounded-2xl px-4 py-2 shadow-2xl text-xs mb-3 z-30">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-xl bg-gold-bright/15 border border-gold/40 flex items-center justify-center text-gold-bright shadow-sm">
            <Wand2 size={14} className="animate-spin" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-parchment text-xs">
                بث التنفيذ المباشر: {isDocument ? 'وثيقة تحقيق A4' : 'شريحة عرض'} ({slideNumber} من {totalSlides})
              </span>
              <span className="text-[10px] bg-gold/20 text-gold-bright px-2 py-0.5 rounded-full font-mono font-bold border border-gold/30">
                {slide.layout}
              </span>
            </div>
            <p className="text-[10px] text-muted-blue flex items-center gap-1 mt-0.5">
              <Terminal size={10} className="text-gold" />
              <span className="font-mono text-gold-bright truncate max-w-[240px] md:max-w-md">
                {currentStep?.codeSnippet || 'جاري المعالجة...'}
              </span>
            </p>
          </div>
        </div>

        {/* Quick Controls: Speed Multiplier, Pause, Skip */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setSpeedMultiplier(prev => (prev === 1 ? 2 : prev === 2 ? 4 : 1))}
            className="flex items-center gap-1 bg-white/5 hover:bg-white/10 border border-white/10 px-2 py-1 rounded-xl text-[10px] text-parchment font-mono transition-colors cursor-pointer"
            title="سرعة البناء"
          >
            <FastForward size={11} />
            <span>{speedMultiplier}x</span>
          </button>
          <button
            onClick={() => setIsPaused(!isPaused)}
            className="p-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-parchment transition-colors cursor-pointer"
            title={isPaused ? 'استئناف' : 'إيقاف مؤقت'}
          >
            {isPaused ? <Play size={12} /> : <Pause size={12} />}
          </button>
          <button
            onClick={onSkip}
            className="flex items-center gap-1 bg-gold-bright text-ink hover:bg-gold px-2.5 py-1 rounded-xl text-[10px] font-bold transition-all shadow-md cursor-pointer whitespace-nowrap"
            title="تخطي للشريحة التالية"
          >
            <CheckCircle2 size={12} />
            <span>تخطي</span>
          </button>
        </div>
      </div>

      {/* 2. PAPER SHEET LIVE BUILDING AREA */}
      <div className="flex-1 flex flex-col justify-between relative z-10">

        {/* Sleek, Compact 1-Line Header Bar */}
        <div className="flex items-center justify-between py-1.5 px-3 rounded-lg border border-current/15 mb-3 bg-black/5 dark:bg-white/5 text-[11px]">
          <div className="flex items-center gap-1.5">
            <Scale size={13} className={currentTheme.accent} />
            <span className="font-bold">ميزان التاريخ • {isDocument ? 'وثيقة تحقيق' : 'عرض تقديمي'}</span>
          </div>

          <div className="flex items-center gap-2">
            {slide.tag && (
              <span className={`px-2 py-0.5 rounded text-[9.5px] font-bold border ${currentTheme.tagBg}`}>
                {slide.tag}
              </span>
            )}
            <span className="font-mono opacity-80 text-[10px] px-1.5 py-0.5 rounded bg-black/10 border border-current/15">
              ورقة {slideNumber} من {totalSlides}
            </span>
          </div>
        </div>

        {/* Animated Typed Title & Subtitle Header */}
        <div className="pb-3 border-b border-current/15 mb-4 text-right">
          <h2 className={`text-lg sm:text-xl md:text-2xl font-bold leading-tight ${currentTheme.title}`}>
            {typedTitle || (currentStepIndex > 1 ? slide.title : '')}
            {currentStepIndex <= 2 && <span className="inline-block w-2 h-5 bg-gold-bright animate-pulse mr-1 align-middle" />}
          </h2>
          {(typedSubtitle || currentStepIndex > 2) && (
            <p className={`text-xs sm:text-sm font-sans leading-relaxed mt-1 opacity-80 ${currentTheme.subtitle}`}>
              {typedSubtitle || slide.subtitle}
              {currentStepIndex === 2 && <span className="inline-block w-1.5 h-3 bg-gold-bright animate-pulse mr-1" />}
            </p>
          )}
        </div>

        {/* ---------------- DOCUMENT MODE LIVE SECTIONS ---------------- */}
        {isDocument ? (
          <div className="flex-1 space-y-4">
            {/* Sections */}
            {slide.sections && slide.sections.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {slide.sections.map((sec, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{
                      opacity: visibleElements['inject_sections'] || currentStepIndex >= 3 ? 1 : 0.2,
                      y: visibleElements['inject_sections'] || currentStepIndex >= 3 ? 0 : 5
                    }}
                    className={`p-3.5 rounded-xl border ${currentTheme.cardBg} space-y-1.5`}
                  >
                    <div className="flex items-center justify-between border-b border-current/10 pb-1">
                      <h3 className="font-bold text-xs flex items-center gap-1">
                        <Bookmark size={13} className={currentTheme.accent} />
                        {sec.heading}
                      </h3>
                      {sec.badge && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded font-mono font-bold bg-black/10">
                          {sec.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[11.5px] leading-relaxed opacity-95">{sec.content}</p>
                    {sec.sourceQuote && (
                      <div className="p-2 rounded bg-black/5 dark:bg-white/5 border-r-2 border-current text-[10.5px] italic">
                        <QuoteIcon size={10} className="inline mr-1 opacity-60" />
                        {sec.sourceQuote}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}

            {/* Isnad Table */}
            {slide.tableData && slide.tableData.headers?.length && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: visibleElements['inject_table'] || currentStepIndex >= 4 ? 1 : 0.2 }}
                className="rounded-xl border border-current/20 overflow-hidden text-[10.5px]"
              >
                <div className="flex items-center gap-1.5 p-1.5 bg-black/5 border-b border-current/15 font-bold text-xs">
                  <TableIcon size={12} className={currentTheme.accent} />
                  <span>جدول الموازنة ونقد الأسانيد والمصادر:</span>
                </div>
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="bg-black/10 font-bold">
                      {slide.tableData.headers.map((h, i) => (
                        <th key={i} className="p-1.5 border-b border-current/20">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {slide.tableData.rows?.map((row, rIdx) => (
                      <tr key={rIdx} className={rIdx % 2 === 0 ? 'bg-black/5' : 'bg-transparent'}>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="p-1.5 border-b border-current/10 text-[10px]">{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </motion.div>
            )}

            {/* Footnotes */}
            {slide.footnotes && slide.footnotes.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: visibleElements['inject_footnotes'] || currentStepIndex >= 5 ? 1 : 0.2 }}
                className="pt-2 border-t border-current/15 text-[10px] space-y-0.5 opacity-80"
              >
                <div className="font-bold mb-1">الهوامش والمصادر:</div>
                {slide.footnotes.map((fn, idx) => (
                  <div key={idx} className="flex items-start gap-1">
                    <span className="font-mono text-[9px] px-1 rounded bg-black/10">[{fn.index}]</span>
                    <span>{fn.text} {fn.reference ? `(${fn.reference})` : ''}</span>
                  </div>
                ))}
              </motion.div>
            )}
          </div>
        ) : (
          /* ---------------- SLIDE MODE LIVE BLOCKS ---------------- */
          <div className="flex-1 flex flex-col justify-center items-center my-auto">
            {slide.layout === 'comparison' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full mt-2">
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{
                    opacity: visibleElements['step_3'] || visibleElements['inject_column'] ? 1 : 0.2,
                    y: 0
                  }}
                  className="p-4 rounded-2xl border border-red-500/30 bg-red-950/20"
                >
                  <div className="text-xs font-bold text-red-400 mb-2 flex items-center justify-between">
                    <span>{slide.rightColumn?.header || 'الدعوى الشائعة'}</span>
                    <span className="text-[10px] bg-red-500/20 px-2 py-0.5 rounded-full">{slide.rightColumn?.badge || 'الشائع'}</span>
                  </div>
                  <ul className="space-y-1.5 text-xs">
                    {slide.rightColumn?.items?.map((it, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-red-400 font-bold">•</span>
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{
                    opacity: visibleElements['step_4'] || visibleElements['inject_column'] ? 1 : 0.2,
                    y: 0
                  }}
                  className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-950/20"
                >
                  <div className="text-xs font-bold text-emerald-400 mb-2 flex items-center justify-between">
                    <span>{slide.leftColumn?.header || 'التحقيق الموثق'}</span>
                    <span className="text-[10px] bg-emerald-500/20 px-2 py-0.5 rounded-full">{slide.leftColumn?.badge || 'الموثق'}</span>
                  </div>
                  <ul className="space-y-1.5 text-xs">
                    {slide.leftColumn?.items?.map((it, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-emerald-400 font-bold">✓</span>
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </div>
            )}

            {slide.layout === 'verdict' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: visibleElements['stamp_verdict'] ? 1 : 0.2, scale: 1 }}
                className="text-center p-5 rounded-2xl border-2 border-gold-bright bg-gold-bright/10 max-w-md shadow-xl"
              >
                <div className="text-base font-bold text-gold-bright mb-1">
                  {slide.verdictBadge?.label || 'خلاصة التحقيق والميزان'}
                </div>
                <p className="text-xs opacity-90 leading-relaxed mb-3">{slide.verdictBadge?.summary}</p>
              </motion.div>
            )}

            {(slide.layout === 'bullets' || slide.layout === 'title') && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: visibleElements['inject_column'] ? 1 : 0.2 }}
                className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full max-w-2xl text-right mt-2"
              >
                <div className={`p-3 rounded-xl border ${currentTheme.cardBg} space-y-1`}>
                  <div className="text-[10px] font-bold opacity-60">🎯 منهجية التحقيق:</div>
                  <div className="text-xs font-bold">المقارنة ونقد الأسانيد والمتون</div>
                </div>
                <div className={`p-3 rounded-xl border ${currentTheme.cardBg} space-y-1`}>
                  <div className="text-[10px] font-bold opacity-60">📚 المصادر المعتمدة:</div>
                  <div className="text-xs font-bold">أمهات كتب التاريخ الموثقة</div>
                </div>
                <div className={`p-3 rounded-xl border ${currentTheme.cardBg} space-y-1`}>
                  <div className="text-[10px] font-bold opacity-60">⚖️ الحكم العلمي:</div>
                  <div className="text-xs font-bold">موازنة موضوعية مدعمة بالأدلة</div>
                </div>
              </motion.div>
            )}
          </div>
        )}

        {/* Paper Sheet Footer Bar */}
        <div className="flex items-center justify-between pt-2 border-t border-current/15 text-[9.5px] opacity-70 mt-3">
          <div className="flex items-center gap-1 font-bold text-emerald-600">
            <ShieldCheck size={12} />
            <span>منصة ميزان التاريخ • توثيق علمي معتمد</span>
          </div>
          <span className="font-mono">{modelName ? `${modelName.replace(/^models\//, '').replace('kilo/', 'KILO ').toUpperCase()} ENGINE` : 'FORGE STREAM ENGINE'}</span>
        </div>
      </div>

      {/* 3. AUTONOMOUS GLOWING AI CURSOR */}
      <motion.div
        className="absolute z-50 pointer-events-none transition-all"
        animate={{
          left: `${cursorPos.x}%`,
          top: `${cursorPos.y}%`,
        }}
        transition={{
          type: "spring",
          damping: 24,
          stiffness: 160,
          mass: 0.8
        }}
      >
        <div className="relative -top-3 -right-3 flex items-center gap-2">
          <div className="relative">
            <MousePointer2 className="text-gold-bright fill-gold-bright drop-shadow-[0_0_15px_rgba(217,163,83,0.95)] -rotate-90 animate-pulse" size={26} />
            <div className="absolute -inset-1.5 rounded-full bg-gold-bright/40 animate-ping" />
          </div>
          <div className="flex items-center gap-1.5 bg-[#0a0f1d]/95 backdrop-blur-md border border-gold/50 px-2.5 py-0.5 rounded-full text-gold-bright text-[10.5px] font-mono shadow-2xl whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="font-bold">{modelName?.includes('kilo') ? 'Kilo Gateway' : modelName?.includes('openrouter') ? 'OpenRouter Engine' : 'AI Forge Engine'}</span>
            <span className="text-white/40 text-[9px]">({modelName.replace('models/', '')})</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
