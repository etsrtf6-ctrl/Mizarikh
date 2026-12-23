import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronRight, 
  ChevronLeft, 
  X, 
  Maximize2, 
  Minimize2, 
  Volume2, 
  FileText, 
  Crosshair, 
  Timer, 
  RotateCcw,
  Home,
  LogOut 
} from 'lucide-react';
import { SlideDeck, SlideTheme } from '../../types';
import { SlideRenderer } from './SlideRenderer';

interface SlidePresenterProps {
  deck: SlideDeck;
  initialSlideIndex?: number;
  onClose: () => void;
}

export const SlidePresenter: React.FC<SlidePresenterProps> = ({
  deck,
  initialSlideIndex = 0,
  onClose
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialSlideIndex);
  const [showNotes, setShowNotes] = useState(false);
  const [laserActive, setLaserActive] = useState(false);
  const [laserPos, setLaserPos] = useState<{ x: number; y: number } | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(true);

  // Timer effect
  useEffect(() => {
    let interval: any;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setElapsedSeconds(s => s + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleNext = () => {
    if (currentIndex < deck.slides.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  // Keyboard navigation & Fullscreen shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        handleNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        handlePrev();
      } else if (e.key === 'Escape') {
        onClose();
      } else if (e.key.toLowerCase() === 'l') {
        setLaserActive(prev => !prev);
      } else if (e.key.toLowerCase() === 'n') {
        setShowNotes(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, deck.slides.length]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!laserActive) {
      if (laserPos !== null) setLaserPos(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setLaserPos({ x, y });
  };

  const currentSlide = deck.slides[currentIndex];

  return (
    <div 
      className="fixed inset-0 z-[100] bg-black flex flex-col justify-between overflow-hidden select-none text-right"
      onMouseMove={handleMouseMove}
      dir="rtl"
    >
      {/* Top Floating Controls Bar - Always visible */}
      <div className="absolute top-3 left-3 right-3 z-50 flex items-center justify-between pointer-events-auto bg-[#070D1E] px-4 sm:px-6 py-2.5 rounded-2xl border border-white/15 shadow-2xl">
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onClose}
            className="p-2 px-3 rounded-xl bg-gold-bright hover:bg-gold text-ink font-bold transition-all cursor-pointer flex items-center gap-1.5 text-xs shadow-md"
            title="العودة للرئيسية (Home)"
          >
            <Home size={14} className="fill-ink" />
            <span>الرئيسية</span>
          </button>
          <span className="text-white font-bold text-xs sm:text-sm truncate max-w-[150px] sm:max-w-xs">{deck.title}</span>
        </div>

        {/* Timer & Presenter Tools */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-white/80 bg-white/10 px-3 py-1 rounded-full font-mono">
            <Timer size={13} className="text-gold-bright" />
            <span>{formatTime(elapsedSeconds)}</span>
            <button 
              onClick={() => setElapsedSeconds(0)} 
              className="text-white/40 hover:text-white ml-1 cursor-pointer"
              title="إعادة ضبط المؤقت"
            >
              <RotateCcw size={10} />
            </button>
          </div>

          <button
            onClick={() => setLaserActive(!laserActive)}
            className={`p-1.5 sm:p-2 rounded-xl transition-all cursor-pointer flex items-center gap-1 text-xs ${
              laserActive ? 'bg-red-600 text-white shadow-[0_0_10px_rgba(239,68,68,0.8)]' : 'bg-white/10 text-white/70 hover:bg-white/20'
            }`}
            title="مؤشر الليزر (L)"
          >
            <Crosshair size={14} />
            <span className="hidden sm:inline">مؤشر ليزر</span>
          </button>

          <button
            onClick={() => setShowNotes(!showNotes)}
            className={`p-1.5 sm:p-2 rounded-xl transition-all cursor-pointer flex items-center gap-1 text-xs ${
              showNotes ? 'bg-gold-bright text-ink font-bold' : 'bg-white/10 text-white/70 hover:bg-white/20'
            }`}
            title="ملاحظات المتحدث (N)"
          >
            <FileText size={14} />
            <span className="hidden sm:inline">الملاحظات</span>
          </button>

          {/* HIGH-VISIBILITY UNMISTAKABLE EXIT BUTTON */}
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 bg-red-600 hover:bg-red-500 text-white font-bold px-3 py-1.5 rounded-xl text-xs shadow-lg transition-all cursor-pointer hover:scale-105 border border-red-400"
            title="خروج فوري من شاشة العرض (Esc)"
          >
            <LogOut size={14} />
            <span>خروج</span>
          </button>
        </div>
      </div>

      {/* Main Presentation Stage */}
      <div className="flex-1 flex items-center justify-center p-4 md:p-12 relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, scale: 0.96, x: 20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.96, x: -20 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="w-full max-w-6xl"
          >
            <SlideRenderer
              slide={currentSlide}
              theme={deck.theme}
              format={deck.format}
              paperOrientation={deck.paperOrientation}
              laserPos={laserPos}
              slideNumber={currentIndex + 1}
              totalSlides={deck.slides.length}
              institutionHeader={deck.institutionHeader}
            />
          </motion.div>
        </AnimatePresence>

        {/* Floating Slide Notes Drawer */}
        <AnimatePresence>
          {showNotes && currentSlide.notes && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="absolute bottom-20 left-12 right-12 max-w-2xl mx-auto bg-black border border-gold/40 text-parchment p-4 rounded-2xl shadow-2xl z-40 text-right"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-2">
                <span className="text-xs font-bold text-gold-bright flex items-center gap-1.5">
                  <FileText size={14} /> ملاحظات المتحدث للشريحة الحالية:
                </span>
                <button onClick={() => setShowNotes(false)} className="text-white/40 hover:text-white">
                  <X size={14} />
                </button>
              </div>
              <p className="text-xs text-white/90 leading-relaxed font-ui">
                {currentSlide.notes}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Navigation Dock */}
      <div className="p-4 flex items-center justify-between bg-black border-t border-white/10 z-40">
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="p-2.5 rounded-xl bg-white/10 text-white disabled:opacity-30 hover:bg-white/20 transition-all cursor-pointer"
            title="الشريحة السابقة (سهم يسار)"
          >
            <ChevronRight size={18} />
          </button>
          <span className="text-xs font-mono text-white/70 px-3">
            {currentIndex + 1} من {deck.slides.length}
          </span>
          <button
            onClick={handleNext}
            disabled={currentIndex === deck.slides.length - 1}
            className="p-2.5 rounded-xl bg-white/10 text-white disabled:opacity-30 hover:bg-white/20 transition-all cursor-pointer"
            title="الشريحة التالية (سهم يمين أو مسافة)"
          >
            <ChevronLeft size={18} />
          </button>
        </div>

        {/* Slide Progress Dots */}
        <div className="flex items-center gap-1.5">
          {deck.slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === currentIndex ? 'w-6 bg-gold-bright' : 'w-2 bg-white/20 hover:bg-white/40'
              }`}
            />
          ))}
        </div>

        <div className="text-xs text-white/40 font-mono">
          اضغط Esc للخروج • مسافة للتقدم
        </div>
      </div>
    </div>
  );
};
