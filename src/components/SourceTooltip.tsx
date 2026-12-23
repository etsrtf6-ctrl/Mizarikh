import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Book, Info, User, Calendar, ExternalLink, X } from 'lucide-react';
import { HISTORICAL_SOURCES, findSourceByName, HistoricalSource } from '../lib/historicalSources';

interface SourceTooltipProps {
  sourceName: string;
  children: React.ReactNode;
}

export const SourceTooltip: React.FC<SourceTooltipProps> = ({ sourceName, children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [source, setSource] = useState<HistoricalSource | undefined>(undefined);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const found = findSourceByName(sourceName);
    setSource(found);
  }, [sourceName]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (tooltipRef.current && !tooltipRef.current.contains(event.target as Node) && 
          triggerRef.current && !triggerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  if (!source) return <>{children}</>;

  return (
    <span className="relative inline-block">
      <span
        ref={triggerRef}
        onClick={() => setIsOpen(!isOpen)}
        className="cursor-help border-b-2 border-dotted border-gold-bright hover:text-gold-bright transition-colors"
      >
        {children}
      </span>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={tooltipRef}
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute z-[100] bottom-full mb-3 left-1/2 -translate-x-1/2 w-72 bg-white rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.2)] border border-gold/30 overflow-hidden text-right"
            dir="rtl"
          >
            {/* Header */}
            <div className="bg-gold/10 p-3 flex items-center justify-between border-b border-gold/20">
              <div className="flex items-center gap-2">
                <Book size={16} className="text-gold-bright" />
                <span className="font-bold text-[13px] text-ink">{source.name}</span>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-ink/40 hover:text-rubric transition-colors"
              >
                <X size={14} />
              </button>
            </div>

            {/* Body */}
            <div className="p-4 space-y-3">
              <div className="flex items-start gap-2">
                <User size={14} className="text-gold mt-0.5 flex-shrink-0" />
                <div>
                  <div className="text-[10px] font-bold text-ink/40 uppercase tracking-widest">المؤلف</div>
                  <div className="text-[12px] font-bold text-ink/80">{source.author}</div>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <Calendar size={14} className="text-gold mt-0.5 flex-shrink-0" />
                <div>
                  <div className="text-[10px] font-bold text-ink/40 uppercase tracking-widest">العصر</div>
                  <div className="text-[12px] font-bold text-ink/80">{source.period}</div>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <Info size={14} className="text-gold mt-0.5 flex-shrink-0" />
                <div>
                  <div className="text-[10px] font-bold text-ink/40 uppercase tracking-widest">نبذة</div>
                  <p className="text-[11px] text-ink/70 leading-relaxed">
                    {source.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-ink/[0.02] p-2 text-center border-t border-ink/5">
              <span className="text-[9px] font-bold text-ink/30 tracking-tighter uppercase">
                مصدر موثق في ميزان التاريخ
              </span>
            </div>
            
            {/* Arrow */}
            <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[8px] border-t-white" />
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  );
};
