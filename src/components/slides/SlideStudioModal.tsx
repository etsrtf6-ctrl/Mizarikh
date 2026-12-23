import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Sparkles, 
  Play, 
  Cpu, 
  Layers, 
  Palette, 
  Download, 
  Maximize2, 
  Minimize2,
  Plus, 
  Trash2, 
  Copy, 
  Wand2, 
  FileText, 
  Share2, 
  Check, 
  Sliders, 
  RefreshCw,
  Code,
  LayoutGrid,
  ChevronRight,
  ChevronLeft,
  PanelLeftClose,
  PanelLeftOpen,
  Eye,
  EyeOff,
  Tv,
  CheckCircle2,
  ListOrdered,
  Home,
  Printer,
  Stamp,
  Shield,
  FileCheck,
  Compass,
  FileSpreadsheet,
  Scroll,
  Columns,
  LogOut,
  ScrollText,
  AlertCircle
} from 'lucide-react';
import { SlideDeck, SlideItem, SlideTheme, SlideLayout, StudioFormat, ProgrammaticVisual, AIModel } from '../../types';
import { SlideRenderer } from './SlideRenderer';
import { LiveCursorForge } from './LiveCursorForge';
import { SlidePresenter } from './SlidePresenter';
import { SmartStarterButton } from '../SmartStarterButton';
import { LiveExecutionStream } from './LiveExecutionStream';
import { ExportModal } from '../ExportModal';
import { generateProgrammaticSvg } from '../../lib/visualGenerators';

interface SlideStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTopic?: string;
  initialSourceData?: any;
  models: AIModel[];
  selectedModel: string;
}

export const SlideStudioModal: React.FC<SlideStudioModalProps> = ({
  isOpen,
  onClose,
  initialTopic = '',
  initialSourceData,
  models,
  selectedModel: defaultSelectedModel
}) => {
  const [topic, setTopic] = useState(initialTopic);
  const [model, setModel] = useState(defaultSelectedModel || 'gemini-3.6-flash');
  const [format, setFormat] = useState<StudioFormat>('slides');
  const [paperOrientation, setPaperOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [slideCount, setSlideCount] = useState(5);
  const [theme, setTheme] = useState<SlideTheme>('manuscript');
  const [audience, setAudience] = useState('academic');
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamLogs, setStreamLogs] = useState<any[] | undefined>(undefined);
  const [generationPhase, setGenerationPhase] = useState<string>('');
  const [isRefining, setIsRefining] = useState(false);
  const [refineInstruction, setRefineInstruction] = useState('');
  const [showRefineInput, setShowRefineInput] = useState(false);
  const [deck, setDeck] = useState<SlideDeck | null>(null);
  const [selectedSlideIndex, setSelectedSlideIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'single' | 'continuous'>('single');
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  
  // Emblem / Programmatic Visual Maker State
  const [showEmblemMaker, setShowEmblemMaker] = useState(false);
  const [emblemType, setEmblemType] = useState<'seal' | 'monogram' | 'geometric_star' | 'crest' | 'isnad_chart'>('seal');
  const [customSvgCode, setCustomSvgCode] = useState('');
  const [isGeneratingEmblem, setIsGeneratingEmblem] = useState(false);

  // Live Forge & Outline Pipeline State
  const [isLiveForging, setIsLiveForging] = useState(false);
  const [isSequentialForge, setIsSequentialForge] = useState(true);
  
  // Viewport and sidebars visibility controls (responsive default: false on mobile)
  const [showSidebar, setShowSidebar] = useState(() => typeof window !== 'undefined' ? window.innerWidth > 768 : true);
  const [zenMode, setZenMode] = useState(false);
  const [isPresenterOpen, setIsPresenterOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const continuousScrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialTopic) {
      setTopic(initialTopic);
    }
    setError(null);
  }, [initialTopic]);

  useEffect(() => {
    if (defaultSelectedModel) {
      setModel(defaultSelectedModel);
    }
  }, [defaultSelectedModel, isOpen]);

  if (!isOpen) return null;

  // Multi-phase Generation: Presentation Slides or A4 Research Dossiers
  const handleGenerateDeck = async () => {
    if (!topic.trim() || isGenerating) return;
    setIsGenerating(true);
    setError(null);
    setStreamLogs([]);
    
    try {
      const response = await fetch('/api/generate-slides', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic.trim(),
          model: model || defaultSelectedModel,
          slideCount,
          theme,
          format,
          paperOrientation,
          audience,
          sourceData: initialSourceData
        })
      });

      if (!response.ok) {
        throw new Error('فشل استدعاء النموذج - يرجى التحقق من مفتاح API أو الحصة المتاحة');
      }
      
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let stepCount = 0;
      
      let thoughtBuffer = "";

      while (reader && !done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) {
          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const dataStr = line.slice(6).trim();
              if (dataStr === '[DONE]') continue;
              if (!dataStr) continue;
              
              try {
                const parsed = JSON.parse(dataStr);
                
                if (parsed.error) {
                  throw new Error(parsed.error);
                }
                
                if (parsed.type === 'thought' && parsed.thought) {
                  thoughtBuffer += parsed.thought;
                  setStreamLogs(prev => {
                    const current = [...(prev || [])];
                    const now = new Date();
                    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}.${now.getMilliseconds().toString().padStart(3, '0')}`;
                    let thoughtLog = current.find(l => l.phase === 'تفكير وتحليل النموذج');
                    if (!thoughtLog) {
                      thoughtLog = {
                        id: `log-thought-${Date.now()}`,
                        time: timeStr,
                        phase: 'تفكير وتحليل النموذج',
                        detail: 'استنباط الروايات واستدعاء الأسانيد...',
                        status: 'running',
                        codeSnippet: thoughtBuffer
                      };
                      current.unshift(thoughtLog);
                    } else {
                      thoughtLog.codeSnippet = thoughtBuffer;
                    }
                    return current;
                  });
                }

                if (parsed.type === 'chunk' && parsed.chunk) {
                  setStreamLogs(prev => {
                    const current = [...(prev || [])];
                    const now = new Date();
                    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}.${now.getMilliseconds().toString().padStart(3, '0')}`;
                    
                    const thoughtLog = current.find(l => l.phase === 'تفكير وتحليل النموذج');
                    if (thoughtLog) {
                      thoughtLog.status = 'completed';
                    }

                    let structLog = current.find(l => l.phase === 'توليد الهيكل');
                    if (!structLog) {
                      structLog = {
                        id: `log-struct-${Date.now()}`,
                        time: timeStr,
                        phase: 'توليد الهيكل',
                        detail: 'كتابة المستند (JSON Stream)',
                        status: 'running',
                        codeSnippet: parsed.chunk
                      };
                      current.push(structLog);
                    } else {
                      structLog.codeSnippet += parsed.chunk;
                    }
                    return current;
                  });
                }
                if (parsed.type === 'deck_fallback' || parsed.type === 'done') {
                   if (parsed.payload?.deck || parsed.deck) {
                      const newDeck = parsed.payload?.deck || parsed.deck;
                      setDeck(newDeck);
                      setSelectedSlideIndex(0);
                      setIsLiveForging(true);
                      setIsSequentialForge(false);
                      setIsGenerating(false);
                      setStreamLogs(prev => {
                         const current = prev || [];
                         if (current.length > 0) {
                             current[current.length - 1].status = 'completed';
                         }
                         return current;
                      });
                   }
                }
              } catch (e) {
                // partial JSON, ignore
              }
            }
          }
        }
      }

    } catch (err: any) {
      console.error('Error generating slides/document:', err);
      setError(err.message || 'حدث خطأ غير متوقع أثناء التوليد');
      setIsGenerating(false);
    }
  };

  // Refine current active slide or page
  const handleRefineCurrentSlide = async () => {
    if (!deck || !deck.slides[selectedSlideIndex] || !refineInstruction.trim() || isRefining) return;
    setIsRefining(true);
    try {
      const response = await fetch('/api/refine-slide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slide: deck.slides[selectedSlideIndex],
          instruction: refineInstruction,
          model: deck.modelUsed || model
        })
      });

      if (!response.ok) throw new Error('فشل تعديل الورقة');
      const data = await response.json();
      if (data.slide) {
        setDeck(prev => {
          if (!prev) return prev;
          const updated = [...prev.slides];
          updated[selectedSlideIndex] = data.slide;
          return { ...prev, slides: updated };
        });
        setRefineInstruction('');
        setShowRefineInput(false);
      }
    } catch (err: any) {
      alert(`تعذر تطبيق التعديل: ${err.message}`);
    } finally {
      setIsRefining(false);
    }
  };

  // Generate or Synthesize Programmatic Emblem / SVG
  const handleGenerateEmblem = async () => {
    setIsGeneratingEmblem(true);
    try {
      const response = await fetch('/api/generate-visual-emblem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic || deck?.title || 'ميزان التاريخ',
          era: 'العصر الإسلامي والمقارن',
          type: emblemType,
          model
        })
      });

      if (!response.ok) throw new Error('فشل توليد الرمز');
      const data = await response.json();
      if (data.svg) {
        setCustomSvgCode(data.svg);
        if (deck && deck.slides[selectedSlideIndex]) {
          handleUpdateCurrentSlide({
            programmaticVisual: {
              type: emblemType,
              svgCode: data.svg,
              caption: `شعار ${emblemType === 'seal' ? 'الختم الأكاديمي' : 'التحقيق'}`
            }
          });
        }
      }
    } catch (e: any) {
      console.error(e);
      const svg = generateProgrammaticSvg({
        title: topic || deck?.title || 'ميزان التاريخ',
        subtitle: 'هيئة التوثيق والتحقيق',
        type: emblemType,
        size: 300
      });
      setCustomSvgCode(svg);
      if (deck && deck.slides[selectedSlideIndex]) {
        handleUpdateCurrentSlide({
          programmaticVisual: {
            type: emblemType,
            svgCode: svg,
            caption: 'ختم التحقيق الأكاديمي المعتمد'
          }
        });
      }
    } finally {
      setIsGeneratingEmblem(false);
    }
  };

  const handleSlideForgeComplete = () => {
    setIsLiveForging(false);
    setShowSidebar(true);
  };

  const handleUpdateCurrentSlide = (updated: Partial<SlideItem>) => {
    if (!deck) return;
    setDeck(prev => {
      if (!prev) return prev;
      const updatedSlides = [...prev.slides];
      updatedSlides[selectedSlideIndex] = {
        ...updatedSlides[selectedSlideIndex],
        ...updated
      };
      return { ...prev, slides: updatedSlides };
    });
  };

  const handleAddSlide = (layout: SlideLayout = 'document_page') => {
    if (!deck) return;
    const isDoc = deck.format === 'document' || format === 'document';
    const newSlide: SlideItem = isDoc ? {
      id: `doc-${Date.now()}`,
      layout: 'document_page',
      title: `وثيقة تحقيق جديدة (${deck.slides.length + 1})`,
      subtitle: 'ورقة بحثية موثقة من أمهات كتب التاريخ المعتمدة',
      tag: 'ملحق توثيقي',
      sections: [
        {
          heading: 'سياق المسألة والتحقيق المقارن',
          content: 'اكتب نص التحقيق التفصيلي والمقارنة بين الروايات والأسانيد وتخريج أقوال المؤرخين هنا...',
          sourceQuote: 'نص الشاهد التوثيقي من المخطوطة الأصلية...',
          badge: 'توثيق معتمد'
        }
      ],
      footnotes: [
        { index: 1, text: 'اسم المرجع والمجلد والصفحة وتحقيق الطبعة.', reference: 'المصدر' }
      ],
      marginalia: [
        'تعليق المحقق: علة الرواية وإثبات الثابت التاريخي.'
      ],
      programmaticVisual: {
        type: 'seal',
        caption: 'ختم التحقيق'
      }
    } : {
      id: `slide-${Date.now()}`,
      title: `شريحة تحقيق جديدة (${deck.slides.length + 1})`,
      subtitle: 'وصف فرعي توضيحي للأدلة والمصادر',
      layout: 'comparison',
      tag: 'تحقيق جديد',
      rightColumn: {
        header: 'الدعوى الشائعة',
        items: ['الرواية غير الموثقة في المصادر', 'الانقطاع الإسنادي']
      },
      leftColumn: {
        header: 'الثابت التاريخي',
        items: ['النص الموثق في أمهات المراجع', 'تطابق القرائن المادية']
      }
    };

    setDeck(prev => {
      if (!prev) return prev;
      return { ...prev, slides: [...prev.slides, newSlide] };
    });
    setSelectedSlideIndex(deck.slides.length);
  };

  const handleDeleteSlide = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!deck || deck.slides.length <= 1) return;
    setDeck(prev => {
      if (!prev) return prev;
      const newSlides = prev.slides.filter((_, i) => i !== idx);
      return { ...prev, slides: newSlides };
    });
    if (selectedSlideIndex >= idx && selectedSlideIndex > 0) {
      setSelectedSlideIndex(prev => prev - 1);
    }
  };

  const handleDuplicateSlide = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!deck) return;
    const target = deck.slides[idx];
    const dup: SlideItem = { ...target, id: `item-${Date.now()}`, title: `${target.title} (نسخة)` };
    setDeck(prev => {
      if (!prev) return prev;
      const newSlides = [...prev.slides];
      newSlides.splice(idx + 1, 0, dup);
      return { ...prev, slides: newSlides };
    });
    setSelectedSlideIndex(idx + 1);
  };

  // Direct Print & PDF Export for A4 Research Dossiers
  const handlePrintDossier = () => {
    if (!deck) return;
    window.print();
  };

  // Export HTML
  const handleExportHTML = () => {
    if (!deck) return;
    const isDoc = deck.format === 'document';
    const htmlContent = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <title>${deck.title} — منصة ميزان التاريخ</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&family=Cairo:wght@400;600;700;800&display=swap');
    body { font-family: 'Cairo', sans-serif; background: #0A0F1D; color: #F4EFE6; }
    .font-serif { font-family: 'Amiri', serif; }
    @media print {
      body { background: white; color: black; padding: 0; }
      .page-break { page-break-after: always; }
    }
  </style>
</head>
<body class="p-6 md:p-12 max-w-5xl mx-auto">
  <header class="text-center mb-10 border-b border-white/10 pb-6">
    <div class="inline-block px-3 py-1 bg-amber-500/10 text-amber-300 rounded-full text-xs font-bold mb-2">
      ${isDoc ? 'وثيقة تحقيق وبحث أكاديمي A4' : 'عرض تقديمي تفاعلي'}
    </div>
    <h1 class="text-3xl md:text-5xl font-bold font-serif text-amber-300 mb-2">${deck.title}</h1>
    <p class="text-slate-400 text-xs md:text-sm">منصة ميزان التاريخ • التحقيق المعرفي بالأدلة (${deck.modelUsed || 'Gemini'})</p>
  </header>
  <div class="space-y-12">
    ${deck.slides.map((s, i) => `
      <section class="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-xl page-break">
        <div class="flex justify-between items-center mb-4 border-b border-white/10 pb-3">
          <span class="text-xs text-amber-400 font-bold bg-amber-400/10 px-3 py-1 rounded-full">${s.tag || 'ورقة تحقيق'}</span>
          <span class="text-xs text-slate-500 font-mono">ورقة #${i + 1} من ${deck.slides.length}</span>
        </div>
        <h2 class="text-2xl font-bold font-serif text-amber-200 mb-2">${s.title}</h2>
        ${s.subtitle ? `<p class="text-slate-300 mb-6 text-sm">${s.subtitle}</p>` : ''}
        
        ${s.sections ? `
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
            ${s.sections.map(sec => `
              <div class="bg-slate-800/60 p-4 rounded-xl border border-slate-700">
                <h3 class="font-bold text-amber-300 text-sm mb-2">${sec.heading}</h3>
                <p class="text-xs text-slate-200 leading-relaxed">${sec.content}</p>
                ${sec.sourceQuote ? `<div class="mt-2 text-xs italic text-amber-200/80 bg-black/20 p-2 rounded">"${sec.sourceQuote}"</div>` : ''}
              </div>
            `).join('')}
          </div>
        ` : ''}

        ${s.quote ? `<blockquote class="bg-slate-800/60 p-6 rounded-xl border-r-4 border-amber-400 text-lg font-serif italic mb-4">"${s.quote}"<div class="text-xs text-amber-400 mt-2 font-sans font-bold">— ${s.quoteAuthor || ''} (${s.quoteSource || ''})</div></blockquote>` : ''}
        
        ${s.bullets ? `<ul class="space-y-2 mt-4">${s.bullets.map(b => `<li class="flex items-center gap-2 text-sm text-slate-200"><span class="text-amber-400 font-bold">•</span> ${b}</li>`).join('')}</ul>` : ''}
        
        ${s.footnotes && s.footnotes.length > 0 ? `
          <div class="mt-6 pt-3 border-t border-slate-800 text-xs text-slate-400">
            <strong>الهوامش والمراجع:</strong>
            <ul class="mt-1 space-y-1">${s.footnotes.map(fn => `<li>[${fn.index}] ${fn.text}</li>`).join('')}</ul>
          </div>
        ` : ''}
      </section>
    `).join('')}
  </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${deck.title.replace(/\s+/g, '_')}_dossier.html`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const currentSlide = deck?.slides[selectedSlideIndex];

  return (
    <>
      {/* 1. FULLSCREEN REAL-TIME EXECUTION STREAM (When generating) */}
      <AnimatePresence>
        {isGenerating && (
          <LiveExecutionStream
            topic={topic}
            model={model}
            format={format}
            slideCount={slideCount}
            onCancel={() => setIsGenerating(false)}
            streamLogs={streamLogs}
          />
        )}
      </AnimatePresence>

      <div 
        className="fixed inset-0 z-50 bg-bg-deep flex items-center justify-center p-1 sm:p-3 md:p-4 overflow-hidden select-none"
        dir="rtl"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          className="w-full h-full bg-bg-panel border border-border-panel rounded-2xl md:rounded-3xl shadow-2xl flex flex-col overflow-hidden text-right relative"
        >
          {/* TOP STUDIO HEADER BAR */}
          {!zenMode && (
            <div className="h-14 px-3 sm:px-5 border-b border-border-panel bg-bg-panel2 flex items-center justify-between flex-shrink-0 z-20">
              
              {/* Left Zone: BRAND + FORMAT INFO */}
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="w-8 h-8 rounded-xl bg-gold-bright/15 border border-gold/40 flex items-center justify-center text-gold-bright shadow-sm shrink-0">
                  {deck?.format === 'document' || format === 'document' ? <FileText size={16} /> : <Layers size={16} />}
                </div>
                <div>
                  <h2 className="font-display font-bold text-parchment text-xs md:text-sm truncate max-w-[140px] sm:max-w-xs">
                    slidedocstudio
                  </h2>
                  {deck && (
                    <span className="text-[10px] text-muted-blue font-mono">
                      {deck.slides.length} {deck.format === 'document' ? 'صفحات' : 'شرائح'}
                    </span>
                  )}
                </div>
              </div>

              {/* Right Zone: Controls & High-Visibility Actions */}
              <div className="flex items-center gap-1.5 sm:gap-2">
                {deck && (
                  <>
                    {/* View Mode Toggle (Single vs Continuous Scroll) */}
                    <div className="hidden sm:flex items-center bg-bg-panel border border-border-panel rounded-xl p-0.5 text-xs">
                      <button
                        onClick={() => setViewMode('single')}
                        className={`px-2 py-1 rounded-lg flex items-center gap-1 transition-all cursor-pointer ${
                          viewMode === 'single' ? 'bg-gold-bright text-ink font-bold shadow-sm' : 'text-muted-blue hover:text-parchment'
                        }`}
                        title="عرض ورقة مفردة"
                      >
                        <Columns size={12} />
                        <span>مفرد</span>
                      </button>
                      <button
                        onClick={() => setViewMode('continuous')}
                        className={`px-2 py-1 rounded-lg flex items-center gap-1 transition-all cursor-pointer ${
                          viewMode === 'continuous' ? 'bg-gold-bright text-ink font-bold shadow-sm' : 'text-muted-blue hover:text-parchment'
                        }`}
                        title="عرض متصل مع سكرول كامل لجميع الصفحات"
                      >
                        <Scroll size={12} />
                        <span>سكرول كامل</span>
                      </button>
                    </div>

                    {/* Emblem Maker Button */}
                    <button
                      onClick={() => setShowEmblemMaker(!showEmblemMaker)}
                      className="hidden sm:flex items-center gap-1.5 bg-bg-panel hover:bg-gold-bright/15 border border-border-panel text-parchment hover:text-gold-bright px-2.5 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer"
                      title="ابتكار وتوليد أختام وشعارات برمجية"
                    >
                      <Stamp size={13} className="text-gold-bright" />
                      <span>الأختام</span>
                    </button>

                    {/* Unified Multi-Format Export Button (PDF, PPTX, DOCX, PNG, HTML) */}
                    <button
                      onClick={() => setIsExportModalOpen(true)}
                      className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer hover:scale-[1.02]"
                      title="تصدير وتنزيل بكافة الصيغ (PDF, PowerPoint, Word, PNG, HTML)"
                    >
                      <Download size={13} />
                      <span>تصدير الملفات</span>
                    </button>

                    {/* Presenter Mode Button */}
                    <button
                      onClick={() => setIsPresenterOpen(true)}
                      className="flex items-center gap-1 bg-gold-bright text-ink hover:bg-gold px-2.5 py-1.5 rounded-xl font-bold text-xs shadow-md transition-all cursor-pointer"
                    >
                      <Play size={12} className="fill-ink" />
                      <span>{deck.format === 'document' ? 'المسرح' : 'العرض'}</span>
                    </button>

                    <div className="hidden md:flex items-center gap-1 bg-bg-panel border border-border-panel rounded-xl px-2 py-1">
                      <Palette size={12} className="text-gold-bright ml-1" />
                      <select
                        value={deck.theme}
                        onChange={(e) => {
                          const newTheme = e.target.value as SlideTheme;
                          setTheme(newTheme);
                          setDeck(prev => prev ? { ...prev, theme: newTheme } : null);
                        }}
                        className="bg-transparent border-none text-parchment text-xs outline-none cursor-pointer"
                      >
                        <option value="manuscript" className="bg-bg-panel text-parchment">مخطوطة أندلسية</option>
                        <option value="cosmic" className="bg-bg-panel text-parchment">سديم كوني</option>
                        <option value="academic" className="bg-bg-panel text-parchment">أكاديمي رخامي</option>
                        <option value="emerald" className="bg-bg-panel text-parchment">زمردي سلطاني</option>
                        <option value="minimal" className="bg-bg-panel text-parchment">مينيمالست</option>
                        <option value="royal_gold" className="bg-bg-panel text-parchment">ذهبي ملكي</option>
                      </select>
                    </div>
                  </>
                )}

                {/* SINGLE HIGH-VISIBILITY UNIFIED EXIT BUTTON */}
                <button
                  onClick={onClose}
                  className="flex items-center gap-1.5 bg-bg-panel hover:bg-red-500/20 text-muted-blue hover:text-red-300 font-bold px-3 py-1.5 rounded-xl text-xs transition-all cursor-pointer border border-border-panel hover:border-red-500/40"
                  title="الخروج والعودة للميزان (Esc)"
                >
                  <X size={15} />
                  <span>إغلاق</span>
                </button>
              </div>
            </div>
          )}

          {/* Programmatic Emblem / Logo Maker Dropdown Panel */}
          <AnimatePresence>
            {showEmblemMaker && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="bg-bg-panel2 border-b border-border-panel px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs z-30"
              >
                <div className="flex items-center gap-2">
                  <span className="font-bold text-gold-bright flex items-center gap-1">
                    <Stamp size={14} />
                    <span>الأختام والشعارات البرمجية:</span>
                  </span>
                  <div className="flex items-center gap-1 bg-bg-panel border border-border-panel rounded-xl p-1">
                    {[
                      { id: 'seal', label: 'ختم تاريخي' },
                      { id: 'monogram', label: 'طغراء' },
                      { id: 'geometric_star', label: 'نجمة إسلامية' },
                      { id: 'crest', label: 'درع أكاديمي' },
                      { id: 'isnad_chart', label: 'شبكة أسانيد' }
                    ].map(t => (
                      <button
                        key={t.id}
                        onClick={() => setEmblemType(t.id as any)}
                        className={`px-2 py-1 rounded-lg transition-all cursor-pointer ${
                          emblemType === t.id ? 'bg-gold-bright text-ink font-bold shadow-sm' : 'text-muted-blue hover:text-parchment'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleGenerateEmblem}
                    disabled={isGeneratingEmblem}
                    className="flex items-center gap-1 bg-gold-bright text-ink hover:bg-gold px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer"
                  >
                    <Sparkles size={12} className={isGeneratingEmblem ? 'animate-spin' : ''} />
                    <span>{isGeneratingEmblem ? 'جاري الابتكار...' : 'توليد وتطبيق الرمز ✦'}</span>
                  </button>
                  <button
                    onClick={() => setShowEmblemMaker(false)}
                    className="p-1 rounded-lg text-muted-blue hover:text-parchment cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* MAIN STUDIO BODY */}
          <div className="flex-1 flex overflow-hidden relative">
            {!deck ? (
              /* OUTLINE / GENERATION SETUP SCREEN */
              <div className="flex-1 flex items-center justify-center p-4 md:p-8 overflow-y-auto">
                <div className="w-full max-w-2xl bg-bg-panel2 border border-border-panel rounded-3xl p-5 md:p-8 shadow-2xl text-right">
                  <div className="text-center mb-5">
                    <div className="w-12 h-12 rounded-2xl bg-gold-bright/10 border border-gold/40 flex items-center justify-center text-gold-bright mx-auto mb-2 shadow-md">
                      <Wand2 size={24} className="animate-pulse" />
                    </div>
                    <h3 className="text-xl md:text-2xl font-display font-bold text-parchment mb-1">
                      منشئ العروض ووثائق التحقيق الأكاديمية
                    </h3>
                    <p className="text-muted-blue text-xs">
                      اختر نوع المخرج مع إمكانية غير محدودة للأوراق والشرائح وبث التنفيذ اللحظي
                    </p>
                  </div>

                  {error && (
                    <div className="mb-5 p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex flex-col gap-2">
                      <div className="flex items-center gap-2 font-bold">
                        <AlertCircle size={14} />
                        <span>عذراً، حدث خطأ أثناء التوليد</span>
                      </div>
                      <p className="opacity-90 leading-relaxed">{error}</p>
                      <button
                        onClick={handleGenerateDeck}
                        className="mt-1 self-start px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 rounded-xl font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <RefreshCw size={13} />
                        <span>إعادة المحاولة (بنفس الطلب)</span>
                      </button>
                    </div>
                  )}

                  <div className="space-y-4">
                    {/* Format Selection Switcher: Slides vs A4 Dossier */}
                    <div>
                      <label className="block text-xs font-bold text-parchment mb-1.5">
                        نوع المخرج المطلوب:
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setFormat('slides')}
                          className={`p-3 rounded-2xl border text-right transition-all cursor-pointer ${
                            format === 'slides'
                              ? 'bg-gold-bright/15 border-gold-bright text-gold-bright shadow-md'
                              : 'bg-bg-panel border-border-panel text-muted-blue hover:text-parchment'
                          }`}
                        >
                          <div className="flex items-center gap-2 font-bold text-xs mb-1">
                            <Layers size={14} />
                            <span>عروض تقديمية (16:9)</span>
                          </div>
                          <p className="text-[10.5px] opacity-75">
                            شرائح تفاعلية بمحاور متسلسلة وموازنات بصرية ملائمة للشاشات.
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => setFormat('document')}
                          className={`p-3 rounded-2xl border text-right transition-all cursor-pointer ${
                            format === 'document'
                              ? 'bg-gold-bright/15 border-gold-bright text-gold-bright shadow-md'
                              : 'bg-bg-panel border-border-panel text-muted-blue hover:text-parchment'
                          }`}
                        >
                          <div className="flex items-center gap-2 font-bold text-xs mb-1">
                            <FileText size={14} />
                            <span>وثائق تحقيق A4</span>
                          </div>
                          <p className="text-[10.5px] opacity-75">
                            أبحاث مكثفة، نقد أسانيد، شواهد مخطوطات، وهوامش وحواشي نقدية.
                          </p>
                        </button>
                      </div>
                    </div>

                    {/* Topic Input */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-bold text-parchment">
                          موضوع البحث أو القضية التاريخية
                        </label>
                        <SmartStarterButton
                          type="slide_topic"
                          currentInput={topic}
                          context={initialTopic || 'تحقيق وموازنة تاريخية في أمهات المصادر'}
                          selectedModel={model}
                          onGenerated={(txt) => setTopic(txt)}
                          variant="compact"
                          label={topic ? "إكمال العنوان ✨" : "توليد عنوان بالسياق ✨"}
                          title={`توليد أو إكمال عنوان العرض حسب السياق عبر (${model})`}
                        />
                      </div>
                      <input
                        type="text"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="مثال: موازنة الروايات حول مكتبة الإسكندرية والفتح الإسلامي..."
                        className="w-full bg-bg-panel border border-border-panel rounded-2xl px-4 py-2.5 text-parchment text-xs md:text-sm focus:outline-none focus:border-gold-bright"
                      />
                    </div>

                    {/* Model & Unlimited Slide/Page Count Controls */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-parchment mb-1.5 flex items-center gap-1">
                          <Cpu size={13} className="text-gold-bright" />
                          <span>اختيار نموذج الذكاء الاصطناعي</span>
                        </label>
                        <select
                          value={model}
                          onChange={(e) => setModel(e.target.value)}
                          className="w-full bg-bg-panel border border-border-panel rounded-2xl px-3 py-2 text-parchment text-xs focus:outline-none focus:border-gold-bright cursor-pointer"
                        >
                          {models.map((m, idx) => {
                            const raw = m.name.replace('models/', '');
                            return <option key={`${raw}-${idx}`} value={raw}>{m.displayName || raw}</option>;
                          })}
                          {model && !models.some(m => m.name.replace('models/', '') === model || m.name === model) && (
                            <option value={model}>{model}</option>
                          )}
                          {models.length === 0 && !model && <option value="gemini-3.6-flash">Gemini 2.5 Flash</option>}
                        </select>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="block text-xs font-bold text-parchment">
                            عدد {format === 'document' ? 'الأوراق' : 'الشرائح'}:
                          </label>
                          <span className="text-gold-bright font-mono font-bold text-xs">
                            {slideCount} (عدد مفتوح)
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min={1}
                            max={100}
                            value={slideCount}
                            onChange={(e) => setSlideCount(Math.max(1, Number(e.target.value)))}
                            className="w-16 bg-bg-panel border border-border-panel rounded-xl px-2 py-1.5 text-center text-xs font-bold text-parchment focus:outline-none focus:border-gold-bright"
                          />
                          <div className="flex flex-wrap gap-1 flex-1">
                            {[3, 5, 8, 12, 20].map(cnt => (
                              <button
                                key={cnt}
                                type="button"
                                onClick={() => setSlideCount(cnt)}
                                className={`px-2 py-1 rounded-lg text-[10.5px] font-mono transition-all ${
                                  slideCount === cnt ? 'bg-gold-bright text-ink font-bold' : 'bg-bg-panel border border-border-panel text-muted-blue hover:text-parchment'
                                }`}
                              >
                                {cnt}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Theme & Orientation Selection */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-parchment mb-1.5 flex items-center gap-1">
                          <Palette size={13} className="text-gold-bright" />
                          <span>النمط البصري (Theme)</span>
                        </label>
                        <select
                          value={theme}
                          onChange={(e) => setTheme(e.target.value as SlideTheme)}
                          className="w-full bg-bg-panel border border-border-panel rounded-2xl px-3 py-2 text-parchment text-xs focus:outline-none focus:border-gold-bright cursor-pointer"
                        >
                          <option value="manuscript">📜 مخطوطة أندلسية كلاسيكية</option>
                          <option value="cosmic">🌌 سديم كوني كحلي فخم</option>
                          <option value="academic">🏛️ أكاديمي رخامي ومراجع</option>
                          <option value="emerald">🌿 زمردي سلطاني</option>
                          <option value="royal_gold">👑 ذهبي ملكي فاخر</option>
                          <option value="minimal">🖋️ مينيمالست مونوكروم حبري</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-parchment mb-1.5">
                          اتجاه الورقة للوثائق (A4 Orientation)
                        </label>
                        <div className="flex bg-bg-panel rounded-2xl border border-border-panel p-1">
                          <button
                            type="button"
                            onClick={() => setPaperOrientation('portrait')}
                            className={`flex-1 py-1.5 text-xs rounded-xl font-bold transition-all cursor-pointer ${
                              paperOrientation === 'portrait' ? 'bg-gold-bright text-ink shadow-sm' : 'text-muted-blue hover:text-parchment'
                            }`}
                          >
                            عمودي
                          </button>
                          <button
                            type="button"
                            onClick={() => setPaperOrientation('landscape')}
                            className={`flex-1 py-1.5 text-xs rounded-xl font-bold transition-all cursor-pointer ${
                              paperOrientation === 'landscape' ? 'bg-gold-bright text-ink shadow-sm' : 'text-muted-blue hover:text-parchment'
                            }`}
                          >
                            أفقي
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3">
                      <button
                        onClick={handleGenerateDeck}
                        disabled={isGenerating || !topic.trim()}
                        className={`w-full py-3.5 rounded-2xl font-bold text-xs md:text-sm flex items-center justify-center gap-2 shadow-xl transition-all cursor-pointer ${
                          isGenerating || !topic.trim()
                            ? 'bg-gold/30 text-ink/50 cursor-default'
                            : 'bg-gold-bright text-ink hover:bg-gold hover:scale-[1.01]'
                        }`}
                      >
                        <Sparkles size={16} />
                        <span>توليد وبث {format === 'document' ? 'وثيقة التحقيق الشاملة A4' : 'العرض التقديمي'} لحظياً ⚡</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* ACTIVE DECK WORKSPACE */
              <div className="flex-1 flex overflow-hidden w-full h-full relative">
                
                {/* 1. OUTLINE SIDEBAR (RESPONSIVE: DOCKED ON DESKTOP, DRAWER OVERLAY ON MOBILE) */}
                <AnimatePresence>
                  {showSidebar && (
                    <>
                      {/* Mobile backdrop */}
                      <div 
                        onClick={() => setShowSidebar(false)}
                        className="fixed inset-0 bg-black/60 z-30 md:hidden"
                      />
                      
                      <motion.div
                        initial={{ width: 0, opacity: 0 }}
                        animate={{ width: 270, opacity: 1 }}
                        exit={{ width: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed md:relative right-0 top-0 bottom-0 z-40 md:z-20 w-72 md:w-[270px] border-l border-border-panel bg-bg-panel2 flex flex-col justify-between overflow-hidden shadow-2xl h-full"
                      >
                        {/* Sidebar Header on Mobile */}
                        <div className="flex items-center justify-between p-3 border-b border-border-panel">
                          <span className="text-xs font-bold text-parchment flex items-center gap-1.5">
                            <ListOrdered size={14} className="text-gold-bright" />
                            <span>{deck.format === 'document' ? 'أوراق الوثيقة' : 'مخطط الشرائح'} ({deck.slides.length})</span>
                          </span>
                          <button
                            onClick={() => setShowSidebar(false)}
                            className="p-1 rounded-lg text-muted-blue hover:text-parchment cursor-pointer md:hidden"
                          >
                            <X size={16} />
                          </button>
                        </div>

                        {/* Items List */}
                        <div className="flex-1 p-3 overflow-y-auto space-y-2">
                          {deck.slides.map((s, idx) => (
                            <div
                              key={s.id}
                              onClick={() => {
                                setSelectedSlideIndex(idx);
                                setIsLiveForging(false);
                                if (window.innerWidth < 768) setShowSidebar(false);
                              }}
                              className={`p-2.5 rounded-xl border text-right transition-all cursor-pointer relative group ${
                                selectedSlideIndex === idx
                                  ? 'bg-gold-bright/15 border-gold-bright shadow-sm'
                                  : 'bg-bg-panel border-border-panel/70 hover:border-gold-bright/40'
                              }`}
                            >
                              <div className="flex items-center justify-between text-[10.5px] mb-1">
                                <span className="font-mono text-muted-blue">#{idx + 1}</span>
                                <span className={`px-2 py-0.5 rounded-md font-bold text-[9.5px] ${
                                  selectedSlideIndex === idx ? 'bg-gold-bright text-ink' : 'bg-bg-panel2 text-muted-blue'
                                }`}>
                                  {s.tag || 'ورقة'}
                                </span>
                              </div>
                              <h4 className="text-xs font-bold text-parchment truncate">{s.title}</h4>
                              {s.subtitle && (
                                <p className="text-[10px] text-muted-blue truncate mt-0.5">{s.subtitle}</p>
                              )}

                              {/* Duplicate / Delete on hover */}
                              <div className="absolute left-2 top-2 hidden group-hover:flex items-center gap-1 bg-bg-panel/90 rounded-lg p-0.5 border border-border-panel shadow-sm">
                                <button
                                  onClick={(e) => handleDuplicateSlide(idx, e)}
                                  className="p-1 text-muted-blue hover:text-gold-bright transition-colors"
                                  title="تكرار"
                                >
                                  <Copy size={11} />
                                </button>
                                {deck.slides.length > 1 && (
                                  <button
                                    onClick={(e) => handleDeleteSlide(idx, e)}
                                    className="p-1 text-muted-blue hover:text-red-400 transition-colors"
                                    title="حذف"
                                  >
                                    <Trash2 size={11} />
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Sidebar Footer */}
                        <div className="p-3 border-t border-border-panel bg-bg-panel/40 flex flex-col gap-2 text-[11px]">
                          <button
                            onClick={() => handleAddSlide()}
                            className="w-full py-2 bg-gold-bright/10 hover:bg-gold-bright/20 border border-gold-bright/30 text-gold-bright rounded-xl font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                          >
                            <Plus size={13} />
                            <span>إضافة ورقة تحقيق جديدة +</span>
                          </button>
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>

                {/* 2. MAIN WORKSPACE / CANVAS VIEW */}
                <div 
                  ref={continuousScrollContainerRef}
                  className="flex-1 flex flex-col justify-between p-2 sm:p-4 md:p-6 overflow-y-auto relative bg-[#060A14]/60 scroll-smooth w-full"
                >
                  {/* Canvas Sticky Toolbar */}
                  <div className="flex items-center justify-between mb-3 bg-bg-panel border border-border-panel rounded-2xl px-3 sm:px-4 py-2 text-xs shadow-md shrink-0 sticky top-0 z-20">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setShowSidebar(!showSidebar)}
                        className="p-1.5 rounded-xl bg-bg-panel2 text-muted-blue hover:text-parchment transition-colors cursor-pointer"
                        title={showSidebar ? "إخفاء المخطط" : "إظهار المخطط"}
                      >
                        {showSidebar ? <PanelLeftClose size={15} /> : <PanelLeftOpen size={15} />}
                      </button>

                      <span className="font-bold text-parchment flex items-center gap-1 truncate max-w-[180px] sm:max-w-md">
                        <span>{deck.title}</span>
                        <span className="text-[10px] text-muted-blue font-mono font-normal">
                          ({selectedSlideIndex + 1}/{deck.slides.length})
                        </span>
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {isLiveForging && (
                        <button
                          onClick={() => setIsLiveForging(false)}
                          className="flex items-center gap-1 bg-gold-bright text-ink px-2.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer text-xs shadow-md"
                          title="إيقاف البث وعرض الوثيقة مباشرة"
                        >
                          <FileText size={13} />
                          <span>عرض الوثيقة مباشرة</span>
                        </button>
                      )}

                      <button
                        onClick={() => setViewMode(viewMode === 'single' ? 'continuous' : 'single')}
                        className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer text-xs ${
                          viewMode === 'continuous'
                            ? 'bg-gold-bright text-ink shadow-sm'
                            : 'bg-bg-panel2 hover:bg-gold-bright/10 text-parchment hover:text-gold-bright border border-border-panel'
                        }`}
                        title={viewMode === 'single' ? 'عرض متتالي لجميع الأوراق' : 'عرض ورقة واحدة'}
                      >
                        <ScrollText size={13} />
                        <span className="hidden sm:inline">{viewMode === 'single' ? 'سحب متتالي' : 'ورقة مفردة'}</span>
                      </button>

                      <button
                        onClick={() => setShowRefineInput(!showRefineInput)}
                        className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer text-xs ${
                          showRefineInput 
                            ? 'bg-gold-bright text-ink shadow-sm' 
                            : 'bg-bg-panel2 hover:bg-gold-bright/10 text-parchment hover:text-gold-bright border border-border-panel'
                        }`}
                        title="تحسين وتعديل محتوى الصفحة"
                      >
                        <Wand2 size={13} />
                        <span className="hidden sm:inline">تحسين ذكي</span>
                      </button>

                      <button
                        onClick={onClose}
                        className="flex items-center gap-1 bg-red-600/20 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/40 px-2.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer text-xs"
                        title="خروج من الاستوديو"
                      >
                        <LogOut size={13} />
                        <span>خروج</span>
                      </button>
                    </div>
                  </div>

                  {/* Refine Popover Bar */}
                  <AnimatePresence>
                    {showRefineInput && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="mb-3 p-3 rounded-2xl bg-bg-panel2 border border-gold-bright/40 shadow-xl flex items-center gap-2 shrink-0"
                      >
                        <Wand2 size={15} className="text-gold-bright shrink-0" />
                        <input
                          type="text"
                          value={refineInstruction}
                          onChange={(e) => setRefineInstruction(e.target.value)}
                          placeholder="اكتب ما تريده، مثلاً: صغ الورقة بلغة أندلسية، أو أضف إسناداً للمصدر..."
                          className="flex-1 bg-bg-panel border border-border-panel rounded-xl px-3 py-1.5 text-xs text-parchment focus:outline-none focus:border-gold-bright"
                          onKeyDown={(e) => e.key === 'Enter' && handleRefineCurrentSlide()}
                        />
                        <button
                          onClick={() => handleRefineCurrentSlide()}
                          disabled={isRefining || !refineInstruction.trim()}
                          className="bg-gold-bright text-ink px-3.5 py-1.5 rounded-xl font-bold text-xs cursor-pointer hover:bg-gold transition-colors flex items-center gap-1 whitespace-nowrap"
                        >
                          <Sparkles size={12} className={isRefining ? 'animate-spin' : ''} />
                          <span>{isRefining ? 'جارٍ...' : 'تطبيق'}</span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* 3. MAIN PAPER SHEET / SLIDE CONTAINER WITH FULL RESPONSIVENESS */}
                  <div className="flex-1 flex flex-col items-center justify-start p-1 sm:p-2 overflow-y-auto space-y-6 w-full">
                    {viewMode === 'continuous' ? (
                      /* CONTINUOUS MULTI-PAGE SCROLL STREAM */
                      <div className="w-full max-w-4xl space-y-6 pb-12">
                        {deck.slides.map((s, idx) => (
                          <div 
                            key={s.id} 
                            id={`slide-sheet-${idx}`}
                            className="w-full relative shadow-2xl rounded-3xl transition-all duration-300 scroll-mt-6"
                          >
                            <div className="flex items-center justify-between text-xs text-muted-blue mb-1 px-2">
                              <span className="font-bold text-parchment">ورقة {idx + 1} من {deck.slides.length}</span>
                              <span className="font-mono text-[10px] opacity-60">ID: {s.id}</span>
                            </div>
                            <SlideRenderer
                              slide={s}
                              theme={deck.theme}
                              format={deck.format || format}
                              paperOrientation={deck.paperOrientation || paperOrientation}
                              isEditable={true}
                              onUpdateSlide={(up) => {
                                setDeck(prev => {
                                  if (!prev) return prev;
                                  const updated = [...prev.slides];
                                  updated[idx] = { ...updated[idx], ...up };
                                  return { ...prev, slides: updated };
                                });
                              }}
                              slideNumber={idx + 1}
                              totalSlides={deck.slides.length}
                              institutionHeader={deck.institutionHeader}
                            />
                          </div>
                        ))}
                      </div>
                    ) : (
                      /* SINGLE PAGE VIEW (WITH INNER SCROLL) */
                      currentSlide && (
                        <div className={`w-full ${deck.format === 'document' ? (paperOrientation === 'portrait' ? 'max-w-3xl' : 'max-w-5xl') : 'max-w-4xl'} relative shadow-2xl rounded-3xl flex items-center justify-center transition-all duration-300 my-auto`}>
                          {isLiveForging ? (
                            <LiveCursorForge
                              slide={currentSlide}
                              theme={deck.theme}
                              format={deck.format || format}
                              paperOrientation={deck.paperOrientation || paperOrientation}
                              modelName={deck.modelUsed || model}
                              onComplete={handleSlideForgeComplete}
                              onSkip={handleSlideForgeComplete}
                              slideNumber={selectedSlideIndex + 1}
                              totalSlides={deck.slides.length}
                              allSlides={deck.slides}
                            />
                          ) : (
                            <SlideRenderer
                              slide={currentSlide}
                              theme={deck.theme}
                              format={deck.format || format}
                              paperOrientation={deck.paperOrientation || paperOrientation}
                              isEditable={true}
                              onUpdateSlide={handleUpdateCurrentSlide}
                              slideNumber={selectedSlideIndex + 1}
                              totalSlides={deck.slides.length}
                              institutionHeader={deck.institutionHeader}
                            />
                          )}
                        </div>
                      )
                    )}
                  </div>

                  {/* Bottom Canvas Navigation Bar */}
                  <div className="mt-2 flex items-center justify-between bg-bg-panel border border-border-panel rounded-2xl px-3 sm:px-4 py-2 text-xs shadow-md shrink-0 sticky bottom-0 z-20">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedSlideIndex(prev => Math.max(0, prev - 1));
                          setIsLiveForging(false);
                        }}
                        disabled={selectedSlideIndex === 0}
                        className="p-1.5 rounded-lg bg-bg-panel2 text-muted-blue hover:text-parchment disabled:opacity-30 cursor-pointer"
                        title="الصفحة السابقة"
                      >
                        <ChevronRight size={15} />
                      </button>
                      <span className="font-mono text-parchment font-bold text-xs">
                        {deck.format === 'document' ? 'ورقة' : 'شريحة'} {selectedSlideIndex + 1} من {deck.slides.length}
                      </span>
                      <button
                        onClick={() => {
                          setSelectedSlideIndex(prev => Math.min(deck.slides.length - 1, prev + 1));
                          setIsLiveForging(false);
                        }}
                        disabled={selectedSlideIndex === deck.slides.length - 1}
                        className="p-1.5 rounded-lg bg-bg-panel2 text-muted-blue hover:text-parchment disabled:opacity-30 cursor-pointer"
                        title="الصفحة التالية"
                      >
                        <ChevronLeft size={15} />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={onClose}
                        className="text-xs text-red-400 hover:text-red-300 font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <LogOut size={12} />
                        <span>خروج</span>
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* FULLSCREEN PRESENTER MODE */}
      {isPresenterOpen && deck && (
        <SlidePresenter
          deck={deck}
          initialSlideIndex={selectedSlideIndex}
          onClose={() => setIsPresenterOpen(false)}
        />
      )}

      {/* MULTI-FORMAT EXPORT MODAL (PDF, PowerPoint, Word, PNG/JPG, Markdown, JSON) */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        title={deck?.title || topic || 'ميزان التاريخ'}
        deck={deck}
        targetElementId="slide-presentation-canvas"
      />
    </>
  );
};
