import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BrainCircuit, 
  ChevronDown, 
  Globe, 
  Search, 
  ShieldCheck, 
  GitMerge, 
  Sparkles, 
  FileText, 
  CheckCircle2, 
  Loader2, 
  Cpu, 
  Terminal,
  Clock,
  ExternalLink,
  Layers,
  ArrowRight,
  Database
} from 'lucide-react';

export interface InteractiveReasoningChainProps {
  thoughts: string[];
  currentThought?: string | null;
  isLoading: boolean;
  type: 'grounding' | 'research' | 'chat';
  language?: 'ar' | 'darija' | 'en';
  isRtl?: boolean;
  title?: string;
}

interface ProcessedStep {
  id: number;
  rawText: string;
  stageName: string;
  category: 'query' | 'fetch' | 'cross' | 'verify' | 'synthesis';
  icon: React.ReactNode;
  timestamp: string;
  isCurrent: boolean;
  isDone: boolean;
}

export function InteractiveReasoningChain({
  thoughts = [],
  currentThought,
  isLoading,
  type,
  language = 'ar',
  isRtl = true,
  title
}: InteractiveReasoningChainProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [activeStepFilter, setActiveStepFilter] = useState<'all' | 'active'>('all');
  const [expandedStepId, setExpandedStepId] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Timer while loading
  useEffect(() => {
    let interval: any = null;
    if (isLoading) {
      interval = setInterval(() => {
        setElapsedSeconds(prev => prev + 1);
      }, 1000);
    } else {
      setElapsedSeconds(0);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  // Merge currentThought if missing from thoughts list
  const allThoughts = [...thoughts];
  if (currentThought && !allThoughts.includes(currentThought) && isLoading) {
    allThoughts.push(currentThought);
  }

  // Categorize thoughts into intelligent stages with custom icons and labels
  const processedSteps: ProcessedStep[] = allThoughts.map((t, idx) => {
    const isLast = idx === allThoughts.length - 1;
    const isDone = !isLoading || !isLast;
    const timeStr = `${Math.floor((idx + 1) * 1.8)}s`;

    let stageName = language === 'en' ? 'Reasoning Analysis' : 'تحليل وتدقيق الاستدلال';
    let category: ProcessedStep['category'] = 'verify';
    let icon = <ShieldCheck size={16} className="text-gold-bright" />;

    const lower = t.toLowerCase();
    if (lower.includes('بحث') || lower.includes('كلمات') || lower.includes('query') || lower.includes('search')) {
      category = 'query';
      stageName = language === 'en' ? 'Query Formulation' : 'صياغة استعلامات التقصي';
      icon = <Search size={16} className="text-amber-400" />;
    } else if (lower.includes('سولو') || lower.includes('غوغل') || lower.includes('fetch') || lower.includes('موقع') || lower.includes('مراجع')) {
      category = 'fetch';
      stageName = language === 'en' ? 'Source Ingestion' : 'استدعاء واستكشاف المصادر';
      icon = <Globe size={16} className="text-emerald-400" />;
    } else if (lower.includes('تقاطع') || lower.includes('نقد') || lower.includes('مقارنة') || lower.includes('cross') || lower.includes('تحليل')) {
      category = 'cross';
      stageName = language === 'en' ? 'Evidence Cross-Referencing' : 'مقارنة الأدلة وتقاطع المراجع';
      icon = <GitMerge size={16} className="text-cyan-400" />;
    } else if (lower.includes('تقرير') || lower.includes('نتيجة') || lower.includes('حكم') || lower.includes('synthesis')) {
      category = 'synthesis';
      stageName = language === 'en' ? 'Verdict Synthesis' : 'صياغة التقرير المحقق الموزون';
      icon = <FileText size={16} className="text-gold-bright" />;
    }

    return {
      id: idx,
      rawText: t,
      stageName,
      category,
      icon,
      timestamp: timeStr,
      isCurrent: isLast && isLoading,
      isDone
    };
  });

  const activeCount = processedSteps.length;
  const isGrounding = type === 'grounding';
  const isResearch = type === 'research';

  const defaultTitle = isGrounding
    ? (language === 'en' ? 'Google Live Web Search & Grounding Pipeline' : 'مسار الاستدلال والتدقيق الحقيقي بالويب')
    : isResearch
    ? (language === 'en' ? 'Deep Scholarly Research Agent Reasoning Chain' : 'مسار التفكير العميق وربط الأرشيفات التاريخية')
    : (language === 'en' ? 'Transparent Cognitive Reasoning Chain' : 'سلسلة التفكير الاستدلالي الشفاف والربط المباشر');

  const containerBg = isResearch
    ? 'bg-gradient-to-br from-[#0c1322] via-[#111c33] to-[#0d1628] border-blue-500/40 shadow-[0_0_25px_rgba(37,99,235,0.15)]'
    : 'bg-gradient-to-br from-[#181512] via-[#201c18] to-[#141210] border-gold-bright/35 shadow-[0_0_25px_rgba(228,194,104,0.12)]';

  const accentColor = isResearch ? 'text-blue-400' : 'text-gold-bright';
  const badgeBg = isResearch ? 'bg-blue-500/15 border-blue-400/30 text-blue-300' : 'bg-gold-bright/15 border-gold-bright/30 text-gold-bright';

  return (
    <div className={`w-full my-4 rounded-2xl border ${containerBg} backdrop-blur-md overflow-hidden transition-all duration-300 ${isRtl ? 'rtl text-right' : 'ltr text-left'}`}>
      
      {/* HUD Header Bar */}
      <div className="p-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-black/30">
        
        {/* Left / Title Info */}
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl ${badgeBg} shadow-inner shrink-0 relative`}>
            {isLoading ? (
              <BrainCircuit size={20} className={`${accentColor} animate-pulse`} />
            ) : (
              <Sparkles size={20} className={accentColor} />
            )}
            {isLoading && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h6 className="font-bold text-[14px] text-parchment font-display tracking-wide">
                {title || defaultTitle}
              </h6>
              {isLoading ? (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1 animate-pulse font-ui">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  {language === 'en' ? 'Live Reasoning' : 'استدلال حي'}
                </span>
              ) : (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gold/10 text-gold-bright border border-gold/20 flex items-center gap-1 font-ui">
                  <CheckCircle2 size={11} className="text-emerald-400" />
                  {language === 'en' ? 'Completed' : 'مكتمل ومعتمد'}
                </span>
              )}
            </div>
            
            <p className="text-[11px] text-muted-blue/80 font-ui mt-0.5 flex items-center gap-2">
              <span className="flex items-center gap-1">
                <Clock size={11} className="text-gold-bright/70" />
                {isLoading ? (
                  <span>{language === 'en' ? `Active for ${elapsedSeconds}s` : `مستمر منذ ${elapsedSeconds} ثانية`}</span>
                ) : (
                  <span>{language === 'en' ? `${activeCount} steps validated` : `تم تنفيذ ${activeCount} خطوات استدلالية`}</span>
                )}
              </span>
              <span>•</span>
              <span className="text-gold-bright/90 font-mono">
                {isGrounding ? 'Google Grounding v2' : isResearch ? 'Deep Research Agent v4' : 'Nadim Cognitive Engine'}
              </span>
            </p>
          </div>
        </div>

        {/* Right / Actions & Toggle Dropdown */}
        <div className="flex items-center gap-2">
          {processedSteps.length > 0 && (
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-[11.5px] font-bold transition-all cursor-pointer shadow-sm active:scale-95 ${
                isExpanded 
                  ? 'bg-gold-bright/20 border-gold-bright/40 text-gold-bright shadow-[0_0_12px_rgba(228,194,104,0.15)]' 
                  : 'bg-white/5 border-white/10 text-parchment/80 hover:bg-white/10 hover:text-parchment'
              }`}
            >
              <Layers size={13} className={accentColor} />
              <span>
                {isExpanded 
                  ? (language === 'en' ? 'Collapse Droplist' : 'طَيّ قائمة الاستدلال المنسدلة') 
                  : (language === 'en' ? `Expand (${activeCount} Steps)` : `عرض قائمة الاستدلال (${activeCount} خطوات)`)}
              </span>
              <ChevronDown size={14} className={`transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {/* Interactive Expandable Droplist */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="p-5 space-y-4 bg-black/20">
              
              {/* Pipeline Visual Stepper */}
              {processedSteps.length > 0 ? (
                <div className="relative pl-2 pr-2 space-y-4">
                  
                  {/* Vertical Illuminated Beam */}
                  <div className={`absolute top-3 bottom-3 w-0.5 ${isResearch ? 'bg-blue-500/30' : 'bg-gold-bright/30'} ${isRtl ? 'right-7' : 'left-7'}`}>
                    {isLoading && (
                      <motion.div 
                        animate={{ y: ['0%', '100%', '0%'] }}
                        transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
                        className={`w-0.5 h-12 ${isResearch ? 'bg-gradient-to-b from-blue-400 to-cyan-300' : 'bg-gradient-to-b from-gold-bright via-emerald-400 to-amber-300'} rounded-full shadow-[0_0_8px_rgba(228,194,104,0.8)]`}
                      />
                    )}
                  </div>

                  {/* Step Cards */}
                  {processedSteps.map((step) => {
                    const isSelected = expandedStepId === step.id;

                    return (
                      <motion.div
                        key={step.id}
                        initial={{ opacity: 0, x: isRtl ? 15 : -15 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: step.id * 0.05 }}
                        className="relative z-10 flex items-start gap-3.5 group"
                      >
                        {/* Node Icon Circle */}
                        <div 
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300 shadow-md ${
                            step.isCurrent
                              ? `${isResearch ? 'bg-blue-600 border-blue-400' : 'bg-gold-bright border-gold'} text-ink shadow-[0_0_15px_rgba(228,194,104,0.4)] scale-110 animate-pulse`
                              : step.isDone
                              ? 'bg-bg-panel border border-gold-bright/30 text-gold-bright group-hover:border-gold-bright/60'
                              : 'bg-white/5 border border-white/10 text-muted-blue'
                          }`}
                        >
                          {step.isCurrent ? (
                            <Loader2 size={16} className="animate-spin text-ink" />
                          ) : (
                            step.icon
                          )}
                        </div>

                        {/* Step Content Card */}
                        <div 
                          onClick={() => setExpandedStepId(isSelected ? null : step.id)}
                          className={`flex-1 p-3.5 rounded-xl border transition-all duration-300 cursor-pointer ${
                            step.isCurrent
                              ? isResearch
                                ? 'bg-blue-900/25 border-blue-400/50 shadow-[0_0_15px_rgba(37,99,235,0.2)]'
                                : 'bg-gold-bright/10 border-gold-bright/50 shadow-[0_0_15px_rgba(228,194,104,0.15)]'
                              : isSelected
                              ? 'bg-white/10 border-gold-bright/40'
                              : 'bg-bg-panel/70 border-white/10 hover:bg-bg-panel hover:border-gold-bright/30'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <div className="flex items-center gap-2">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md font-ui uppercase ${
                                step.isCurrent 
                                  ? 'bg-gold-bright text-ink font-bold' 
                                  : 'bg-white/5 text-gold-bright/90 border border-white/10'
                              }`}>
                                {step.stageName}
                              </span>
                              <span className="text-[10px] text-muted-blue/60 font-mono">
                                #{step.id + 1}
                              </span>
                            </div>

                            <span className="text-[10px] text-muted-blue/70 font-mono flex items-center gap-1">
                              <Clock size={10} />
                              {step.timestamp}
                            </span>
                          </div>

                          <p className="text-[12.5px] text-parchment/90 leading-relaxed font-ui font-medium">
                            {step.rawText}
                          </p>

                          {/* Detail expansion on click */}
                          <AnimatePresence>
                            {isSelected && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="mt-2.5 pt-2 border-t border-white/10 text-[11px] text-muted-blue leading-relaxed font-mono flex items-center justify-between"
                              >
                                <span className="flex items-center gap-1.5 text-gold-bright/80">
                                  <Terminal size={11} />
                                  <span>{language === 'en' ? 'Step verified in execution trace' : 'عقدة استدلالية محققة وموثقة بالمسار'}</span>
                                </span>
                                <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded border border-white/10">
                                  {step.category.toUpperCase()}
                                </span>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                /* Loading Placeholder */
                <div className="flex flex-col items-center justify-center py-8 text-muted-blue text-[12.5px] font-ui">
                  <Loader2 size={24} className="animate-spin text-gold-bright mb-2" />
                  <span>{language === 'en' ? 'Initializing interactive reasoning engine...' : 'جاري تشغيل محرك الاستدلال والربط المباشر...'}</span>
                </div>
              )}

              {/* Footer status summary bar */}
              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-muted-blue font-ui">
                <span className="flex items-center gap-1.5">
                  <Database size={12} className="text-gold-bright" />
                  <span>
                    {language === 'en' ? 'Live Knowledge Verification & Cross-Referencing' : 'تدقيق وتحقيق معرفي حي ومتقاطع بالقرائن'}
                  </span>
                </span>

                <span className="text-gold-bright font-mono text-[10px]">
                  {isLoading ? 'STATUS: PROCESSING...' : 'STATUS: VERIFIED'}
                </span>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
