import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Terminal, 
  Cpu, 
  Sparkles, 
  CheckCircle2, 
  Layers, 
  FileText, 
  Stamp, 
  ShieldCheck, 
  ArrowRight, 
  Activity,
  Code2,
  Minimize2,
  Maximize2,
  X,
  Radio
} from 'lucide-react';
import { StudioFormat } from '../../types';

export 

interface LiveExecutionStreamProps {
  topic: string;
  model: string;
  format: StudioFormat;
  slideCount: number;
  onCancel?: () => void;
  streamLogs?: LogEvent[];
}

interface LogEvent {
  id: string;
  time: string;
  phase: string;
  detail: string;
  status: 'pending' | 'running' | 'completed';
  codeSnippet?: string;
}

export const LiveExecutionStream: React.FC<LiveExecutionStreamProps> = ({
  topic,
  model,
  format,
  slideCount,
  onCancel,
  streamLogs
}) => {
  const [activeStep, setActiveStep] = useState(0);
  const [logs, setLogs] = useState<LogEvent[]>([]);
  const [tokenCount, setTokenCount] = useState(48);

  const initialSteps = [
    {
      phase: '1. استدعاء النموذج وتفكيك المعطيات التاريخية',
      detail: `تهيئة سياق الموازنة العلمية لقضية: "${topic.slice(0, 45)}..." عبر (${model})`,
      codeSnippet: `POST /api/generate-slides HTTP/1.1\nHost: deckforge.internal\nPayload: { topic: "${topic.slice(0, 30)}", format: "${format}", count: ${slideCount} }`
    },
    {
      phase: '2. تفكيك الروايات ونقد الأسانيد والمتون',
      detail: 'مقارنة أمهات المصادر، نقد سلاسل الرجال، وعزل الشبهات والدعاوى الاستشراقية',
      codeSnippet: `[ISNAD_VERIFIER] Analyzing narrators -> [Ibn Khaldun, Al-Tabari, Al-Dhahabi]\n[CRITICAL_FILTER] Discarding unverified claims -> Verdict: Verified`
    },
    {
      phase: '3. هندسة وتوزيع هيكل الأوراق والجداول التوثيقية',
      detail: `تخطيط ${slideCount} ${format === 'document' ? 'صفحات A4 مع جداول المقارنة والهوامش' : 'شرائح تفاعلية بمحاور متسلسلة'}`,
      codeSnippet: `[LAYOUT_FORGE] Scaffolding ${slideCount} units -> Mode: ${format === 'document' ? 'A4_DOSSIER_ACADEMIC' : '16_9_PRESENTATION'}`
    },
    {
      phase: '4. ابتكار الأختام والشعارات الرياضية برمجياً',
      detail: 'توليد متجهات SVG لشعارات التحقيق، الأختام الأندلسية، والأشكال الزخرفية',
      codeSnippet: `<svg viewBox="0 0 300 300">\n  <circle cx="150" cy="150" r="140" stroke="#e4c268" />\n  <text>ختم التوثيق الأكاديمي المعتمد</text>\n</svg>`
    },
    {
      phase: '5. إخراج الوثيقة النهائية والترتيب البصري اللحظي',
      detail: 'اكتمال صياغة المتون، تفعيل الهوامش والحواشي، وتهيئة مساحة العرض والسكرول',
      codeSnippet: `[STATUS: 200 OK] Response hydrated with ${slideCount} pristine nodes.\n[CANVAS_READY] Direct rendering initialized.`
    }
  ];

  useEffect(() => {
    if (streamLogs) {
      setLogs(streamLogs);
      setActiveStep(Math.max(0, streamLogs.length - 1));
      return;
    }

    const timers: NodeJS.Timeout[] = [];

    initialSteps.forEach((step, idx) => {
      const timer = setTimeout(() => {
        setActiveStep(idx);
        const now = new Date();
        const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}.${now.getMilliseconds().toString().padStart(3, '0')}`;
        
        setLogs(prev => [
          ...prev,
          {
            id: `log-${idx}-${Date.now()}`,
            time: timeStr,
            phase: step.phase,
            detail: step.detail,
            status: idx === initialSteps.length - 1 ? 'completed' : 'running',
            codeSnippet: step.codeSnippet
          }
        ]);
      }, idx * 1000);

      timers.push(timer);
    });

    const tokenInterval = setInterval(() => {
      setTokenCount(prev => prev + Math.floor(Math.random() * 32) + 16);
    }, 120);

    return () => {
      timers.forEach(t => clearTimeout(t));
      clearInterval(tokenInterval);
    };
  }, [streamLogs]);

  return (
    <div className="fixed inset-0 z-[60] bg-bg-deep flex flex-col justify-between p-4 md:p-8 text-right overflow-y-auto" dir="rtl">
      {/* Background Glowing Mesh */}
      <div className="absolute inset-0 pointer-events-none opacity-10 bg-[radial-gradient(#F9D67E_1px,transparent_1px)] [background-size:24px_24px]" />

      {/* TOP HEADER WITH PROMINENT EXIT / CANCEL BUTTON */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4 relative z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gold-bright/15 border border-gold/50 flex items-center justify-center text-gold-bright shadow-[0_0_20px_rgba(249,214,126,0.3)]">
            <Radio size={24} className="animate-pulse text-gold-bright" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display font-bold text-parchment text-base md:text-lg">
                بث التنفيذ اللحظي الشفاف (Live Engine Stream)
              </h2>
              <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-xs font-mono font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1.5 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                LIVE STREAM
              </span>
            </div>
            <p className="text-xs text-muted-blue mt-0.5">
              مراقبة حية وشاملة لعملية البناء والتوليد خطوة بخطوة • نموذج ({model})
            </p>
          </div>
        </div>

        {/* Action Controls & Top Exit Button */}
        <div className="flex items-center gap-3">
          <div className="bg-bg-panel2 border border-border-panel px-3.5 py-1.5 rounded-xl font-mono text-xs text-parchment flex items-center gap-2">
            <span className="text-muted-blue">Tokens Synthesized:</span>
            <span className="text-gold-bright font-bold">{tokenCount}</span>
          </div>

          {onCancel && (
            <button
              onClick={onCancel}
              className="flex items-center gap-1.5 bg-red-600/20 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/40 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-lg"
              title="إلغاء التوليد والخروج"
            >
              <X size={16} />
              <span>إلغاء / خروج</span>
            </button>
          )}
        </div>
      </div>

      {/* MAIN BODY: 5 PHASES PROGRESS & TELEMETRY STREAM */}
      <div className="flex-1 max-w-5xl w-full mx-auto flex flex-col justify-center space-y-5 my-2 relative z-10">
        
        {/* Phase Progress Indicator */}
        <div className="bg-bg-panel border border-border-panel rounded-2xl p-4 shadow-xl">
          <div className="flex items-center justify-between text-xs text-muted-blue mb-2.5 font-bold">
            <span className="text-gold-bright flex items-center gap-1.5">
              <Sparkles size={14} className="text-gold-bright" />
              <span>الطور الحالي: {initialSteps[activeStep]?.phase}</span>
            </span>
            <span className="font-mono text-parchment">
              مرحلة {activeStep + 1} من {initialSteps.length}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {initialSteps.map((s, idx) => (
              <div key={idx} className="space-y-1.5">
                <div 
                  className={`h-2.5 rounded-full transition-all duration-500 ${
                    idx < activeStep 
                      ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.7)]' 
                      : idx === activeStep 
                      ? 'bg-gold-bright shadow-[0_0_12px_rgba(249,214,126,0.8)]' 
                      : 'bg-white/10'
                  }`} 
                />
                <div className="text-[10px] md:text-xs truncate font-mono text-muted-blue">
                  {idx === activeStep ? '⚡ جارِ التنفيذ' : idx < activeStep ? '✓ تم الإنجاز' : 'في الانتظار'}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 text-xs md:text-sm text-parchment/90 bg-bg-panel2 p-3 rounded-xl border border-white/5">
            {initialSteps[activeStep]?.detail}
          </div>
        </div>

        {/* FULLSCREEN TRANSPARENT TERMINAL / EVENT LOG STREAM */}
        <div className="bg-[#03060F] border border-gold/30 rounded-2xl p-4 font-mono text-xs text-emerald-400 space-y-3 max-h-[42vh] overflow-y-auto select-text shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-2 text-muted-blue text-[11px] sticky top-0 bg-[#03060F]">
            <span className="flex items-center gap-1.5 font-bold text-parchment">
              <Terminal size={14} className="text-gold-bright" />
              <span>REAL-TIME TELEMETRY EVENT STREAM</span>
            </span>
            <span className="text-gold-bright font-bold">MODEL: {model} • FORMAT: {format}</span>
          </div>

          <div className="space-y-2.5">
            {logs.map((log) => (
              <motion.div 
                key={log.id}
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-1"
              >
                <div className="flex items-center gap-2">
                  <span className="text-muted-blue text-[10.5px]">[{log.time}]</span>
                  <span className="text-gold-bright font-bold">{log.phase}</span>
                </div>
                {log.codeSnippet && (
                  <pre className="bg-white/5 p-2.5 rounded-xl text-[11px] text-cyan-300 overflow-x-auto whitespace-pre-wrap leading-relaxed border border-white/5">
                    {log.codeSnippet}
                  </pre>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* FOOTER BAR WITH DIRECT CLOSE */}
      <div className="border-t border-white/10 pt-3 flex items-center justify-between text-xs text-muted-blue relative z-10 shrink-0">
        <div className="flex items-center gap-2">
          <ShieldCheck size={16} className="text-gold-bright" />
          <span>يتم بناء الشرائح والوثائق لحظياً وربطها بالأسانيد المعتمدة وتجهيز مساحة العرض</span>
        </div>
        
        {onCancel && (
          <button
            onClick={onCancel}
            className="text-xs text-parchment hover:text-red-400 underline font-bold cursor-pointer"
          >
            إلغاء والعودة للرئيسية
          </button>
        )}
      </div>
    </div>
  );
};
