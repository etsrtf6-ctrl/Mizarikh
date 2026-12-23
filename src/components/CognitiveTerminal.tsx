import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Terminal, Database, ServerCog, Sparkles, Binary } from 'lucide-react';

interface CognitiveTerminalProps {
  thoughts: string[];
  isRtl: boolean;
}

const SIMULATED_BOOT_STEPS = [
  "تهيئة محرك ميزان التاريخ...",
  "الاتصال بقاعدة البيانات الاستشراقية والتاريخية (RAG)...",
  "تحليل نبرة الدعوى واستخراج الكلمات المفتاحية...",
  "تجهيز كاشف التناقض السردي (Cross-Referencing Module)...",
  "جاري وزن الأدلة والقرائن..."
];

export function CognitiveTerminal({ thoughts, isRtl }: CognitiveTerminalProps) {
  const [bootSteps, setBootSteps] = useState<string[]>([]);
  
  // Simulate boot sequence if real thoughts haven't arrived yet
  useEffect(() => {
    if (thoughts.length > 0) return;
    
    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < SIMULATED_BOOT_STEPS.length) {
        setBootSteps(prev => [...prev, SIMULATED_BOOT_STEPS[currentStep]]);
        currentStep++;
      } else {
        clearInterval(interval);
      }
    }, 800); // Add a step every 800ms
    
    return () => clearInterval(interval);
  }, [thoughts.length]);

  const displaySteps = thoughts.length > 0 ? thoughts : bootSteps;

  return (
    <div className="bg-bg-panel rounded-xl overflow-hidden shadow-2xl border border-gold-bright/30 my-6 relative text-left" dir="ltr">
      {/* Terminal Header */}
      <div className="bg-bg-panel2 px-4 py-2 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal size={14} className="text-gold-bright" />
          <span className="text-[10px] text-white/70 font-mono tracking-widest uppercase">Cognitive OS / Kernel</span>
        </div>
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-rubric/80"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-gold-bright/80"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80"></div>
        </div>
      </div>
      
      {/* Terminal Body */}
      <div className="p-5 font-mono text-[13px] leading-relaxed h-[220px] overflow-y-auto custom-scroll relative">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0) 50%, rgba(0,0,0,1) 50%)', backgroundSize: '100% 4px' }}></div>
        
        <div className="space-y-3 relative z-10 w-full">
          <AnimatePresence>
            {displaySteps.map((step, idx) => {
              const isLast = idx === displaySteps.length - 1;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`flex items-start gap-3 ${isLast ? 'text-gold-bright font-bold' : 'text-emerald-400/70'}`}
                >
                  <span className="shrink-0 text-white/30 mt-0.5">
                    {idx < 9 ? `0${idx + 1}` : idx + 1} 
                  </span>
                  <div className="flex-1 break-words">
                    {/* Add typing effect to the text if it's the last one, or just show it */}
                    {isRtl ? (
                      <span dir="rtl" className="block text-right w-full">{step}</span>
                    ) : (
                      <span>{step}</span>
                    )}
                    {isLast && (
                      <motion.span 
                        animate={{ opacity: [1, 0] }}
                        transition={{ repeat: Infinity, duration: 0.8 }}
                        className="inline-block w-2 h-4 bg-gold-bright ml-1 align-middle"
                      />
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
