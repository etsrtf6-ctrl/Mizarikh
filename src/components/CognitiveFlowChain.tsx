import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BrainCircuit, ChevronDown, CheckCircle2, Search, Scale, GitMerge, FileText } from 'lucide-react';

interface CognitiveFlowChainProps {
  thoughts: string[];
  language: 'en' | 'ar' | 'darija';
  isRtl: boolean;
}

export function CognitiveFlowChain({ thoughts, language, isRtl }: CognitiveFlowChainProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Group thoughts into generic categories if possible, or just list them with icons
  const steps = thoughts.map((t, idx) => {
    let icon = <CheckCircle2 size={16} />;
    if (t.includes('ميزان') || t.includes('Source') || t.includes('مصدر')) icon = <Search size={16} />;
    else if (t.includes('تناقض') || t.includes('Contradiction') || t.includes('Cross-Referencing')) icon = <GitMerge size={16} />;
    else if (t.includes('انحياز') || t.includes('Bias')) icon = <Scale size={16} />;
    else if (t.includes('مخطوط') || t.includes('وثيقة')) icon = <FileText size={16} />;

    return { id: idx, text: t, icon };
  });

  return (
    <div className={`my-6 ${isRtl ? 'rtl' : 'ltr'}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between bg-gold-bright/10 hover:bg-gold-bright/20 border border-gold-bright/30 px-5 py-3 rounded-xl transition-colors focus:outline-none"
      >
        <div className="flex items-center gap-3 text-gold-bright">
          <BrainCircuit size={20} />
          <span className="font-bold text-[14px]">
            {language === 'en' ? 'Cognitive Flow: How did we reach this verdict?' : 'سلسلة التدفق المعرفي: كيف وصلنا لهذا الحكم؟'}
          </span>
        </div>
        <ChevronDown size={18} className={`text-gold-bright transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-bg-panel2 border border-border-panel border-t-0 rounded-b-xl p-6 shadow-inner relative">
              {/* Connecting vertical line */}
              <div className={`absolute top-6 bottom-6 w-0.5 bg-border-panel ${isRtl ? 'right-9' : 'left-9'}`}></div>
              
              <div className="space-y-6 relative z-10">
                {steps.map((step, idx) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    key={step.id} 
                    className="flex items-start gap-4"
                  >
                    <div className="w-6 h-6 rounded-full bg-gold-bright text-ink flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(228,194,104,0.3)] mt-0.5">
                      {step.icon}
                    </div>
                    <div className="bg-bg-panel border border-border-panel p-3.5 rounded-lg flex-1 shadow-sm">
                      <p className="text-parchment/90 text-[13px] leading-relaxed font-ui">{step.text}</p>
                    </div>
                  </motion.div>
                ))}
                {steps.length === 0 && (
                  <p className="text-muted-blue text-[13px] text-center italic">
                    {language === 'en' ? 'No cognitive steps recorded.' : 'لم يتم تسجيل خطوات التفكير.'}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
