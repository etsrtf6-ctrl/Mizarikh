import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookMarked, ChevronDown, CheckCircle2, AlertTriangle, ShieldAlert, Book, PenTool } from 'lucide-react';

interface Citation {
  book: string;
  author: string;
  chapter_or_page: string;
  quote: string;
  reliability: 'high' | 'medium' | 'low';
}

interface ManuscriptVaultProps {
  citations: Citation[];
}

export function ManuscriptVault({ citations }: ManuscriptVaultProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  if (!citations || citations.length === 0) return null;

  return (
    <div className="mt-8 border border-gold/30 rounded-2xl overflow-hidden bg-bg-deep relative shadow-inner">
      {/* Texture Overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'100\' height=\'100\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.8\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100\' height=\'100\' filter=\'url(%23noise)\'/%3E%3C/svg%3E")' }}></div>
      
      <div className="bg-gradient-to-r from-gold/10 via-parchment to-gold/10 px-6 py-4 border-b border-gold/20 flex items-center justify-between relative z-10">
        <h4 className="font-display font-bold text-xl flex items-center gap-3 text-ink">
          <BookMarked size={22} className="text-gold-bright" />
          <span>ديوان الأسانيد والمراجع</span>
        </h4>
        <span className="text-xs font-bold bg-gold/20 text-gold-bright px-3 py-1 rounded-full border border-gold/30">
          مُوثّق
        </span>
      </div>

      <div className="divide-y divide-gold/10 relative z-10">
        {citations.map((citation, idx) => {
          const isExpanded = expandedIndex === idx;
          const reliabilityColor = 
            citation.reliability === 'high' ? 'text-green-600 bg-green-50 border-green-200' :
            citation.reliability === 'medium' ? 'text-amber-600 bg-amber-50 border-amber-200' :
            'text-red-600 bg-red-50 border-red-200';
            
          const ReliabilityIcon = 
            citation.reliability === 'high' ? CheckCircle2 :
            citation.reliability === 'medium' ? AlertTriangle :
            ShieldAlert;

          return (
            <div key={idx} className="bg-white/40 hover:bg-white/80 transition-colors">
              <button 
                onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                className="w-full text-right px-6 py-4 flex items-center justify-between focus:outline-none focus-visible:bg-gold/5"
              >
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-lg border ${reliabilityColor}`}>
                    <ReliabilityIcon size={18} />
                  </div>
                  <div className="text-right">
                    <h5 className="font-bold text-ink/90 text-[15px]">{citation.book}</h5>
                    <div className="flex items-center gap-2 text-xs text-ink/60 mt-1">
                      <span className="flex items-center gap-1"><PenTool size={12} /> {citation.author}</span>
                      <span>•</span>
                      <span>{citation.chapter_or_page}</span>
                    </div>
                  </div>
                </div>
                <ChevronDown size={20} className={`text-ink/40 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 pb-6 pt-2">
                      <div className="bg-white border border-gold/20 rounded-xl p-5 relative shadow-sm">
                        {/* Decorative Quote Mark */}
                        <div className="absolute top-4 right-4 text-6xl text-gold/10 font-serif leading-none select-none pointer-events-none">
                          "
                        </div>
                        
                        <div className="relative z-10 flex gap-4">
                          <div className="flex-shrink-0 mt-1">
                            <Book size={18} className="text-gold-bright" />
                          </div>
                          <div>
                            <div className="text-[10px] font-bold tracking-widest text-gold-bright uppercase mb-2">
                              النص الأصلي المُستند إليه
                            </div>
                            <p className="text-ink/80 text-[15px] leading-relaxed font-serif text-right" dir="rtl">
                              "{citation.quote}"
                            </p>
                            
                            <div className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold text-ink/50 bg-ink/5 px-2.5 py-1 rounded-md">
                              <span>مستوى الاعتمادية:</span>
                              <span className={citation.reliability === 'high' ? 'text-green-600' : citation.reliability === 'medium' ? 'text-amber-600' : 'text-red-600'}>
                                {citation.reliability === 'high' ? 'قوي الموثوقية' : citation.reliability === 'medium' ? 'متوسط / يحتاج تحقيق' : 'ضعيف / شاذ'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
