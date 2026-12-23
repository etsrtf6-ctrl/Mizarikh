import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, BrainCircuit, CheckCircle2, Search, Scale, 
  GitMerge, FileText, Sparkles, Copy, Check, ArrowDown, History, Terminal
} from 'lucide-react';

interface CognitiveFlowModalProps {
  isOpen: boolean;
  onClose: () => void;
  thoughts: string[];
  live?: boolean;
  language?: 'en' | 'ar' | 'darija';
  isRtl?: boolean;
}

export function CognitiveFlowModal({
  isOpen,
  onClose,
  thoughts = [],
  live = false,
  language = 'ar',
  isRtl = true
}: CognitiveFlowModalProps) {
  const [copied, setCopied] = React.useState(false);
  const [autoScroll, setAutoScroll] = React.useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom as new thoughts arrive during live mode
  useEffect(() => {
    if (live && autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [thoughts, live, autoScroll]);

  if (!isOpen) return null;

  const handleCopy = () => {
    if (thoughts.length === 0) return;
    const text = thoughts.map((t, i) => `${i + 1}. ${t}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Categorize each thought step
  const steps = thoughts.map((t, idx) => {
    let icon = <CheckCircle2 size={16} className="text-emerald-400" />;
    let category = language === 'en' ? 'Verification' : 'تحقيق وتدقيق';
    let badgeColor = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';

    if (t.includes('ميزان') || t.includes('Source') || t.includes('مصدر') || t.includes('RAG')) {
      icon = <Search size={16} className="text-gold-bright" />;
      category = language === 'en' ? 'Source Retrieval' : 'استرجاع المصادر';
      badgeColor = 'bg-gold-bright/10 text-gold-bright border-gold-bright/20';
    } else if (t.includes('تناقض') || t.includes('Contradiction') || t.includes('Cross-Referencing') || t.includes('نقد')) {
      icon = <GitMerge size={16} className="text-amber-400" />;
      category = language === 'en' ? 'Cross-Referencing' : 'مقاطعة الروايات';
      badgeColor = 'bg-amber-400/10 text-amber-400 border-amber-400/20';
    } else if (t.includes('انحياز') || t.includes('Bias') || t.includes('وزن')) {
      icon = <Scale size={16} className="text-blue-400" />;
      category = language === 'en' ? 'Bias & Weighting' : 'وزن الانحياز';
      badgeColor = 'bg-blue-400/10 text-blue-400 border-blue-400/20';
    } else if (t.includes('مخطوط') || t.includes('وثيقة') || t.includes('سند')) {
      icon = <FileText size={16} className="text-purple-400" />;
      category = language === 'en' ? 'Manuscript Proof' : 'توثيق السند والقرائن';
      badgeColor = 'bg-purple-400/10 text-purple-400 border-purple-400/20';
    }

    return { id: idx, text: t, icon, category, badgeColor };
  });

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          transition={{ type: "spring", stiffness: 350, damping: 28 }}
          className={`w-full max-w-3xl bg-bg-deep border-2 border-gold-bright/40 rounded-2xl shadow-[0_0_50px_rgba(228,194,104,0.25)] overflow-hidden flex flex-col max-h-[85vh] ${
            isRtl ? 'rtl text-right' : 'ltr text-left'
          }`}
          dir={isRtl ? 'rtl' : 'ltr'}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 bg-bg-panel border-b border-gold-bright/20 relative">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-gold-bright/10 border border-gold-bright/30 text-gold-bright shadow-inner">
                <BrainCircuit size={22} className={live ? "animate-pulse" : ""} />
              </div>
              <div>
                <h3 className="font-display font-bold text-parchment text-lg leading-tight flex items-center gap-2">
                  <span>{language === 'en' ? 'Cognitive Flow Chain' : 'سلسلة التدفق المعرفي'}</span>
                  {live ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-rubric/20 text-rubric border border-rubric/30 animate-pulse">
                      <Sparkles size={11} />
                      {language === 'en' ? 'Processing Live...' : 'معالجة جارية لحظياً...'}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                      <CheckCircle2 size={11} />
                      {language === 'en' ? 'Logic Completed' : 'مكتمل وموثّق'}
                    </span>
                  )}
                </h3>
                <p className="font-ui text-muted-blue text-[12px] mt-0.5">
                  {language === 'en'
                    ? 'Interactive analysis logic and historical cross-referencing steps'
                    : 'منطق التحليل الاستدلالي ومراحل الربط والمقاطعة التاريخية'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                disabled={thoughts.length === 0}
                className="p-2 rounded-lg bg-bg-panel2 hover:bg-bg-panel2/80 text-muted-blue hover:text-gold-bright transition-colors border border-gold-bright/10 disabled:opacity-40"
                title={language === 'en' ? 'Copy logic steps' : 'نسخ خطوات التحليل'}
              >
                {copied ? <Check size={18} className="text-gold-bright" /> : <Copy size={18} />}
              </button>

              <button
                onClick={onClose}
                className="p-2 rounded-lg bg-bg-panel2 hover:bg-rubric/20 text-muted-blue hover:text-rubric transition-colors border border-gold-bright/10"
                title={language === 'en' ? 'Close window' : 'إغلاق النافذة'}
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Sub-header status bar */}
          <div className="px-6 py-2.5 bg-bg-panel border-b border-border-panel/40 flex items-center justify-between text-[12px] text-muted-blue font-ui">
            <div className="flex items-center gap-2">
              <Terminal size={14} className="text-gold-bright/80" />
              <span>
                {language === 'en' ? 'Recorded Steps:' : 'عدد الخطوات المسجلة:'}{' '}
                <strong className="text-gold-bright">{thoughts.length}</strong>
              </span>
            </div>

            {live && (
              <label className="flex items-center gap-1.5 cursor-pointer text-gold-bright/90 select-none">
                <input
                  type="checkbox"
                  checked={autoScroll}
                  onChange={(e) => setAutoScroll(e.target.checked)}
                  className="rounded accent-gold-bright"
                />
                <span>{language === 'en' ? 'Auto-scroll live' : 'التمرير التلقائي أثناء التدفق'}</span>
              </label>
            )}
          </div>

          {/* Body: Scrollable list of cognitive steps */}
          <div 
            ref={scrollRef}
            className="p-6 overflow-y-auto custom-scroll flex-1 space-y-4 bg-bg-deep relative"
          >
            {/* Ambient grid background effect */}
            <div 
              className="absolute inset-0 opacity-[0.03] pointer-events-none" 
              style={{ backgroundImage: 'radial-gradient(#E4C268 1px, transparent 1px)', backgroundSize: '16px 16px' }}
            />

            {steps.length === 0 ? (
              <div className="py-16 text-center text-muted-blue flex flex-col items-center justify-center gap-3">
                <BrainCircuit size={40} className="text-gold-bright/30 animate-pulse" />
                <p className="text-[14px]">
                  {language === 'en'
                    ? 'Initializing historical inference engine...'
                    : 'جاري تهيئة محرك الاستدلال التاريخي ومقاطعة المصادر...'}
                </p>
              </div>
            ) : (
              <div className="relative space-y-4">
                {/* Connecting timeline bar */}
                <div 
                  className={`absolute top-4 bottom-4 w-0.5 bg-gold-bright/15 ${
                    isRtl ? 'right-[19px]' : 'left-[19px]'
                  }`} 
                />

                {steps.map((step, idx) => {
                  const isLast = idx === steps.length - 1;
                  return (
                    <motion.div
                      key={step.id}
                      initial={{ opacity: 0, x: isRtl ? 15 : -15 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3 }}
                      className="relative flex items-start gap-4 z-10"
                    >
                      {/* Step node icon */}
                      <div className={`w-10 h-10 rounded-xl bg-bg-panel border flex items-center justify-center shrink-0 shadow-md ${
                        isLast && live
                          ? 'border-gold-bright shadow-[0_0_15px_rgba(228,194,104,0.4)]'
                          : 'border-gold-bright/20'
                      }`}>
                        {step.icon}
                      </div>

                      {/* Content Card */}
                      <div className={`flex-1 bg-bg-panel border rounded-xl p-4 shadow-sm transition-all ${
                        isLast && live 
                          ? 'border-gold-bright/50 bg-bg-panel2' 
                          : 'border-border-panel/60 hover:border-gold-bright/30'
                      }`}>
                        <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-white/5">
                          <span className="font-mono text-[11px] text-gold-bright/70 font-semibold tracking-wider">
                            STEP #{idx < 9 ? `0${idx + 1}` : idx + 1}
                          </span>
                          <span className={`text-[10.5px] px-2.5 py-0.5 rounded-md border font-ui ${step.badgeColor}`}>
                            {step.category}
                          </span>
                        </div>

                        <p className="text-parchment/90 text-[13.5px] leading-[1.8] font-ui whitespace-pre-line">
                          {step.text}
                          {isLast && live && (
                            <motion.span
                              animate={{ opacity: [1, 0] }}
                              transition={{ repeat: Infinity, duration: 0.8 }}
                              className="inline-block w-2 h-4 bg-gold-bright ml-1 align-middle"
                            />
                          )}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="px-6 py-3.5 bg-bg-panel border-t border-gold-bright/20 flex items-center justify-between font-ui">
            <span className="text-[12px] text-muted-blue">
              {language === 'en'
                ? 'Mizan Cognitive OS | Powered by Gemini Reasoning'
                : 'نظام الميزان الاستدلالي | مدعوم بنماذج الاستدلال التاريخي'}
            </span>

            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-gold-bright text-ink font-bold text-[13px] hover:bg-gold transition-all shadow-md cursor-pointer"
            >
              {language === 'en' ? 'Close Window' : 'إغلاق النافذة'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
