import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Scale, Sparkles, Users, Award, ShieldAlert, CheckCircle2, 
  RefreshCw, Cpu, BookOpen, AlertCircle, Compass, Zap
} from 'lucide-react';
import { JuryConsensusResult, JuryModelVerdict } from '../types';

interface HistoricalJuryModalProps {
  isOpen: boolean;
  onClose: () => void;
  claim: string;
}

export const HistoricalJuryModal: React.FC<HistoricalJuryModalProps> = ({
  isOpen,
  onClose,
  claim
}) => {
  const [loading, setLoading] = useState(false);
  const [juryResult, setJuryResult] = useState<JuryConsensusResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runJuryInvestigation = async () => {
    if (!claim) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/historical-jury', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          claim,
          providers: ['google', 'pollinations', 'mistral']
        })
      });

      if (!res.ok) throw new Error('فشلت هيئة التحكيم في إتمام الموازنة');
      const data = await res.json();
      setJuryResult(data);
    } catch (err: any) {
      console.error("Jury error:", err);
      setError(err.message || 'تعذر تشغيل هيئة التحكيم');
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (isOpen && claim) {
      runJuryInvestigation();
    }
  }, [isOpen, claim]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md" dir="rtl">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-bg-panel border border-border-panel w-full max-w-4xl max-h-[92vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-parchment"
        >
          {/* Header */}
          <div className="p-5 border-b border-border-panel flex items-center justify-between bg-bg-panel2/80">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-gold-bright/15 text-gold-bright border border-gold-bright/30">
                <Users size={24} />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-parchment flex items-center gap-2">
                  هيئة تحكيم المؤرخين متعددة النماذج (Cross-Model Historical Jury)
                  <span className="text-[10px] font-ui bg-gold-bright/20 text-gold-bright border border-gold-bright/40 px-2 py-0.5 rounded-full font-bold">
                    ميزة مبتكرة حصرية ⚖️
                  </span>
                </h3>
                <p className="text-xs text-muted-blue">
                  موازنة ونقد تعددي متوازي عبر نماذج جوجل، بولينيشنز، وميسترال لقياس مؤشر الإجماع المعرفي
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-muted-blue hover:text-parchment hover:bg-bg-panel2 transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scroll">
            
            {/* Subject Claim Card */}
            <div className="p-4 bg-bg-panel2/70 border border-gold-bright/30 rounded-2xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-gold-bright font-display">الدعوى التاريخية قيد المداولة في هيئة التحكيم:</span>
                <button
                  onClick={runJuryInvestigation}
                  disabled={loading}
                  className="flex items-center gap-1 text-xs text-gold-bright hover:text-white transition-colors cursor-pointer"
                >
                  <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
                  <span>إعادة مداولة الهيئة</span>
                </button>
              </div>
              <p className="font-display font-bold text-base text-parchment leading-snug">
                "{claim}"
              </p>
            </div>

            {loading ? (
              <div className="py-16 text-center space-y-4">
                <div className="relative w-16 h-16 mx-auto">
                  <RefreshCw size={64} className="animate-spin text-gold-bright/40" />
                  <Scale size={28} className="absolute inset-0 m-auto text-gold-bright" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-display font-bold text-base text-parchment">انعقاد هيئة المحكمين الرقميين...</h4>
                  <p className="text-xs text-muted-blue">
                    جار فحص الرواية ونقد المتون وسلاسل الإسناد بالتوازي عبر خوارزميات الذكاء الاصطناعي المتعددة
                  </p>
                </div>
              </div>
            ) : juryResult ? (
              <div className="space-y-6">
                
                {/* Consensus Score Hero */}
                <div className="p-5 bg-gradient-to-r from-bg-panel2 via-bg-panel to-bg-panel2 border border-border-panel rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="space-y-2 text-right">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-muted-blue font-ui">القرار الإجمالي الصادر عن الهيئة:</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold font-display border ${
                        juryResult.overallVerdict === 'fact' ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400' :
                        juryResult.overallVerdict === 'myth' ? 'bg-rose-500/15 border-rose-500/40 text-rose-400' :
                        juryResult.overallVerdict === 'partial' ? 'bg-amber-500/15 border-amber-500/40 text-amber-400' :
                        'bg-blue-500/15 border-blue-500/40 text-blue-400'
                      }`}>
                        {juryResult.overallVerdict === 'fact' ? 'ثابتة تاريخياً' :
                         juryResult.overallVerdict === 'myth' ? 'خرافة مكذوبة' :
                         juryResult.overallVerdict === 'partial' ? 'حقيقة منقوصة' : 'مسألة خلافية'}
                      </span>
                    </div>
                    <p className="text-sm font-ui leading-relaxed text-parchment/90">
                      {juryResult.overallSummary}
                    </p>
                  </div>

                  {/* Consensus Circular Gauge */}
                  <div className="shrink-0 flex flex-col items-center justify-center p-4 bg-bg-panel/90 border border-gold-bright/30 rounded-2xl shadow-inner min-w-[140px]">
                    <span className="text-[11px] text-muted-blue font-ui mb-1">مؤشر التوافق والإجماع</span>
                    <span className="font-display font-black text-3xl text-gold-bright">
                      {juryResult.consensusScore}%
                    </span>
                    <span className="text-[10px] text-emerald-400 font-mono mt-0.5">إجماع صلب</span>
                  </div>
                </div>

                {/* Jurors Side-by-Side Cards */}
                <div className="space-y-3">
                  <h4 className="font-display font-bold text-sm text-parchment flex items-center gap-2 border-b border-border-panel pb-2">
                    <Scale size={16} className="text-gold-bright" />
                    مداولات وأحكام أعضاء هيئة المحكمين المستقلين:
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {juryResult.jurors.map((juror, idx) => (
                      <div
                        key={idx}
                        className="p-4 bg-bg-panel2/60 border border-border-panel hover:border-gold-bright/50 rounded-2xl space-y-3 transition-all"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-gold-bright/10 border border-gold-bright/20 flex items-center justify-center font-bold text-gold-bright text-xs">
                              {idx + 1}
                            </div>
                            <div>
                              <h5 className="font-display font-bold text-xs text-parchment">{juror.providerName}</h5>
                              <span className="font-mono text-[10px] text-muted-blue">{juror.model}</span>
                            </div>
                          </div>

                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                            juror.verdict === 'fact' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' :
                            juror.verdict === 'myth' ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' :
                            juror.verdict === 'partial' ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' :
                            'bg-blue-500/10 border-blue-500/30 text-blue-400'
                          }`}>
                            {juror.verdictLabel}
                          </span>
                        </div>

                        <p className="text-xs text-parchment/90 leading-relaxed bg-bg-panel/50 p-3 rounded-xl border border-border-panel/40 font-ui">
                          {juror.summary}
                        </p>

                        <div className="pt-2 border-t border-border-panel/30 flex items-center justify-between text-[11px] text-muted-blue font-ui">
                          <span className="truncate max-w-[180px]">المصدر: {juror.keyEvidence}</span>
                          <span className="font-mono text-[10px] opacity-70">{juror.latencyMs}ms</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Consensus & Divergence Notes */}
                {juryResult.divergenceNotes && juryResult.divergenceNotes.length > 0 && (
                  <div className="p-4 bg-bg-panel2/40 border border-border-panel rounded-xl space-y-2">
                    <h5 className="font-display font-bold text-xs text-gold-bright flex items-center gap-1.5">
                      <Compass size={14} />
                      خلاصة الفروق المنهجية ونقاط التوافق بين المدارس:
                    </h5>
                    <ul className="list-disc list-inside text-xs text-muted-blue space-y-1 font-ui leading-relaxed">
                      {juryResult.divergenceNotes.map((note, i) => (
                        <li key={i}>{note}</li>
                      ))}
                    </ul>
                  </div>
                )}

              </div>
            ) : error ? (
              <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-center text-xs text-rose-400">
                {error}
              </div>
            ) : null}

          </div>

          {/* Footer */}
          <div className="p-4 border-t border-border-panel bg-bg-panel2/80 flex items-center justify-between">
            <span className="text-xs text-muted-blue">
              تعتمد هيئة التحكيم على التمحيص النقدي المقارن بين مختلف محركات الذكاء الاصطناعي العالمية.
            </span>
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-gold-bright hover:bg-gold text-ink font-bold text-xs transition-colors cursor-pointer"
            >
              إغلاق
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
