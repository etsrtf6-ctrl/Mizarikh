import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Scale, Filter, Dices, Cpu, RefreshCw, BookOpen, History, Search, Layers, ChevronRight, ChevronLeft, Globe, Palette, SlidersHorizontal, Settings, Home, ArrowUp, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ScaleEmblem } from './components/ScaleEmblem';
import { ComparisonPanel } from './components/ComparisonPanel';
import { CaseCard } from './components/CaseCard';
import { NadimAssistant } from './components/NadimAssistant';
import { BorhanAssistant } from './components/BorhanAssistant';
import { ControlCenter } from './components/ControlCenter';
import { SlideStudioModal } from './components/slides/SlideStudioModal';
import { SmartStarterButton } from './components/SmartStarterButton';
import { ProviderHubModal } from './components/ProviderHubModal';
import { HistoricalImageStudio } from './components/HistoricalImageStudio';
import { HistoricalJuryModal } from './components/HistoricalJuryModal';
import { StorageManager, HistoryItem, SavedItem, AppSettings } from './lib/storage';
import { CASES, ERAS, SUGGESTED_CLAIMS, getNextUniqueSuggestions } from './data';
import { Case, AnalysisResult, AIModel, HistoricalImage } from './types';

export default function App() {
  const [query, setQuery] = useState('');
  const [balanceSearch, setBalanceSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AnalysisResult | null>(null);
  const [selected, setSelected] = useState<Case | null>(null);
  const [activeEra, setActiveEra] = useState('all');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [models, setModels] = useState<AIModel[]>([]);
  const [loadingModels, setLoadingModels] = useState(false);
  const [shuffling, setShuffling] = useState(false);
  const [analysisDuration, setAnalysisDuration] = useState<number | null>(null);
  const [analysisStartTime, setAnalysisStartTime] = useState<number | null>(null);
  const [scrolledDown, setScrolledDown] = useState(false);
  const seenClaimsRef = useRef<string[]>([]);
  const headerScrollRef = useRef<HTMLDivElement>(null);

  const scrollHeader = (direction: 'left' | 'right') => {
    if (headerScrollRef.current) {
      const scrollAmount = direction === 'left' ? -220 : 220;
      headerScrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // Unified Storage State
  const [settings, setSettings] = useState<AppSettings>(() => StorageManager.getSettings());
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [saved, setSaved] = useState<SavedItem[]>([]);
  const [isControlCenterOpen, setIsControlCenterOpen] = useState(false);

  // Advanced Multi-Provider & Visual Modals State
  const [isProviderHubOpen, setIsProviderHubOpen] = useState(false);
  const [isImageStudioOpen, setIsImageStudioOpen] = useState(false);
  const [imageStudioTopic, setImageStudioTopic] = useState('');
  const [isJuryModalOpen, setIsJuryModalOpen] = useState(false);
  const [juryClaim, setJuryClaim] = useState('');

  // Slide Studio State
  const [isSlideStudioOpen, setIsSlideStudioOpen] = useState(false);
  const [slideStudioTopic, setSlideStudioTopic] = useState('');
  const [slideStudioSourceData, setSlideStudioSourceData] = useState<any>(null);

  // Global Return Home Handler: closes all modals and scrolls to top
  const handleReturnHome = () => {
    setSelected(null);
    setIsSlideStudioOpen(false);
    setIsControlCenterOpen(false);
    setIsProviderHubOpen(false);
    setIsImageStudioOpen(false);
    setIsJuryModalOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenJury = (claimText: string) => {
    setJuryClaim(claimText);
    setIsJuryModalOpen(true);
  };

  const handleOpenImageStudio = (topicText: string) => {
    setImageStudioTopic(topicText);
    setIsImageStudioOpen(true);
  };

  // Keyboard shortcut listener: Escape key returns home and closes all open dialogs
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleReturnHome();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Scroll position detector for floating Home / Top button
  useEffect(() => {
    const handleScroll = () => {
      setScrolledDown(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Sync state from storage
  const refreshData = () => {
    setHistory(StorageManager.getHistory());
    setSaved(StorageManager.getSaved());
  };

  useEffect(() => {
    refreshData();
  }, []);

  // Sync theme with settings
  useEffect(() => {
    const theme = settings.theme;
    localStorage.setItem('app-theme', theme);
    if (theme === 'dark') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', theme);
    }
  }, [settings.theme]);

  const handleSettingsChange = (newFields: Partial<AppSettings>) => {
    const updated = StorageManager.saveSettings(newFields);
    setSettings(updated);
  };

  const fetchModels = async () => {
    setLoadingModels(true);
    try {
      const res = await fetch('/api/models');
      const data = await res.json();
      if (data.models) {
        setModels(data.models);
        // Sync selectedModel with settings if it is in valid state
        const savedModel = settings.selectedModel;
        const exists = data.models.some((m: any) => m.name.replace('models/', '') === savedModel);
        if (!exists && data.models.length > 0) {
          const firstModel = data.models[0].name.replace('models/', '');
          handleSettingsChange({ selectedModel: firstModel });
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingModels(false);
    }
  };

  useEffect(() => {
    const initial = getNextUniqueSuggestions(3, seenClaimsRef.current, activeEra);
    seenClaimsRef.current.push(...initial);
    setSuggestions(initial);
    fetchModels();
  }, []);

  const handleShuffleSuggestions = async () => {
    setShuffling(true);
    try {
      const response = await fetch('/api/generate-suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          model: settings.selectedModel,
          exclude: seenClaimsRef.current,
          category: activeEra,
          count: 3
        })
      });
      if (response.ok) {
        const data = await response.json();
        if (data.suggestions && Array.isArray(data.suggestions) && data.suggestions.length >= 1) {
          seenClaimsRef.current.push(...data.suggestions);
          setSuggestions(data.suggestions);
          return;
        }
      }
    } catch (err) {
      console.warn("API suggestions rotation notice:", err);
    } finally {
      setShuffling(false);
    }

    // Dynamic registry fallback guaranteeing fresh non-repeating items
    const nextUnique = getNextUniqueSuggestions(3, seenClaimsRef.current, activeEra);
    seenClaimsRef.current.push(...nextUnique);
    setSuggestions(nextUnique);
  };

  const handleSuggestionClick = (claim: string) => {
    setQuery(claim);
    handleAsk(claim);
  };

  const filtered = useMemo(
    () => {
      let result = activeEra === 'all' ? CASES : CASES.filter((c) => c.era === activeEra);
      if (balanceSearch.trim()) {
        const q = balanceSearch.toLowerCase();
        result = result.filter(c => 
          c.title.toLowerCase().includes(q) || 
          c.claim.toLowerCase().includes(q) || 
          c.reality.toLowerCase().includes(q)
        );
      }
      return result;
    },
    [activeEra, balanceSearch]
  );

  useEffect(() => {
    let interval: any;
    if (loading && analysisStartTime) {
      interval = setInterval(() => {
        setAnalysisDuration(performance.now() - analysisStartTime);
      }, 100);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [loading, analysisStartTime]);

  async function handleAsk(overrideQuery?: string) {
    const q = overrideQuery || query;
    const trimmed = q.trim();
    if (!trimmed || loading) return;
    setLoading(true);
    setError(null);
    setAnalysisStartTime(performance.now());
    setAnalysisDuration(0);
    setAiResult({ markdown: '', thought: '', thoughts: [] });
    
    let finalMarkdown = '';
    let currentThoughts: string[] = [];

    try {
      const response = await fetch('/api/weigh-claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          claim: trimmed, 
          model: settings.selectedModel,
          detailLevel: settings.detailLevel,
          providerKeys: settings.providerKeys
        }),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = 'تعذّر المعالجة';
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          errorMessage = errorText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder('utf-8');
      
      if (reader) {
        let buffer = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';
          
          for (const line of lines) {
            if (line.trim() === '') continue;
            if (line.startsWith('data: ')) {
              const dataStr = line.slice(6);
              if (dataStr === '[DONE]') break;
              try {
                const data = JSON.parse(dataStr);
                if (data.error) {
                  throw new Error(data.error);
                } else if (data.text) {
                  finalMarkdown += data.text;
                  setAiResult(prev => ({ ...prev, markdown: finalMarkdown }));
                } else if (data.thought) {
                  currentThoughts = [...currentThoughts.slice(-4), data.thought];
                  setAiResult(prev => ({ ...prev, thought: data.thought, thoughts: currentThoughts }));
                }
              } catch (e) {
                console.error("Error parsing stream chunk", e, dataStr);
              }
            }
          }
        }

        // Successfully completed stream, log to local history
        if (finalMarkdown) {
          const finalResultObj = { ...aiResult, markdown: finalMarkdown, thoughts: currentThoughts };
          StorageManager.addHistoryItem(
            trimmed, 
            finalResultObj, 
            settings.selectedModel, 
            settings.detailLevel,
            activeEra === 'all' ? undefined : activeEra,
            settings.nadimTone
          );
          refreshData();
          
          // Re-fetch the newly added item from history to get the enriched object for UI
          const newHistory = StorageManager.getHistory();
          const justAdded = newHistory.find(h => h.query === trimmed);
          if (justAdded) {
            setAiResult(justAdded.result);
          }
        }
      }
    } catch (err: any) {
      setError(err.message || 'تعذّر وزن هذه الدعوى الآن. حاول صياغتها بشكل أوضح، أو أعد المحاولة.');
    } finally {
      setLoading(false);
    }
  }

  const handleUpdateResult = (updatedFields: Partial<AnalysisResult>, sourceQuery: string) => {
    setAiResult(prev => {
      if (!prev) return prev;
      const updated = { ...prev, ...updatedFields };
      StorageManager.updateHistoryItemResult(sourceQuery, updatedFields);
      refreshData();
      return updated;
    });
  };

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAsk();
    }
  }

  const handleRestoreResult = (item: HistoryItem) => {
    setQuery(item.query);
    setAiResult(item.result);
    
    // Restore relevant settings if they exist to provide full context
    if (item.model) handleSettingsChange({ selectedModel: item.model });
    if (item.detailLevel) handleSettingsChange({ detailLevel: item.detailLevel as any });
    if (item.era) setActiveEra(item.era);
    if (item.tone) handleSettingsChange({ nadimTone: item.tone as any });

    setTimeout(() => {
      window.scrollTo({ top: 350, behavior: 'smooth' });
    }, 100);
  };

  const handleClearAllData = () => {
    StorageManager.clearAll();
    setSettings(StorageManager.getSettings());
    refreshData();
  };

  return (
    <div className="min-h-screen pb-16">
      {/* TOP COMPREHENSIVE NAVIGATION & CONTROL BAR */}
      <header className="sticky top-0 z-30 bg-bg-panel border-b border-border-panel py-2 px-3 sm:px-4 shadow-md" dir="rtl">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-3">
          
          {/* Zone 1: Brand & Direct Home Action */}
          <button 
            onClick={handleReturnHome}
            className="flex items-center gap-2 hover:opacity-85 transition-opacity cursor-pointer text-right group shrink-0"
            title="العودة للواجهة الرئيسية (Esc)"
          >
            <div className="w-8 h-8 rounded-xl bg-gold-bright/15 border border-gold-bright/40 flex items-center justify-center text-gold-bright group-hover:scale-105 transition-transform shadow-sm">
              <Scale size={16} />
            </div>
            <div className="flex flex-col">
              <span className="font-display font-bold text-parchment text-sm sm:text-base leading-tight tracking-tight">
                ميزان التاريخ
              </span>
              <span className="text-[9.5px] text-muted-blue font-ui hidden xs:inline">
                ديوان التحقيق
              </span>
            </div>
          </button>

          {/* Left / Right Scroll buttons for toolbar on small screens */}
          <div className="flex items-center gap-1 shrink-0 lg:hidden">
            <button
              onClick={() => scrollHeader('right')}
              className="p-1 rounded-full text-muted-blue hover:text-gold-bright hover:bg-bg-panel2 transition-colors cursor-pointer"
              title="تمرير للأمام"
            >
              <ChevronRight size={14} />
            </button>
            <button
              onClick={() => scrollHeader('left')}
              className="p-1 rounded-full text-muted-blue hover:text-gold-bright hover:bg-bg-panel2 transition-colors cursor-pointer"
              title="تمرير للخلف"
            >
              <ChevronLeft size={14} />
            </button>
          </div>

          {/* Zone 2: All Toolbar Buttons & Interactive Controls (Horizontally Scrollable) */}
          <div 
            ref={headerScrollRef}
            className="flex-1 flex items-center gap-1.5 overflow-x-auto header-scroll-container py-1 px-1 text-[12px] font-ui whitespace-nowrap"
          >
            {/* 1. Direct Return Home */}
            <button
              onClick={handleReturnHome}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-parchment hover:text-gold-bright hover:bg-bg-panel2 border border-border-panel transition-all font-medium cursor-pointer shrink-0"
              title="الواجهة الرئيسية"
            >
              <Home size={13} className="text-gold-bright" />
              <span>الرئيسية</span>
            </button>

            {/* 2. Slide Studio */}
            <button
              onClick={() => {
                setSlideStudioTopic(query || (aiResult?.title || ''));
                setSlideStudioSourceData(aiResult || undefined);
                setIsSlideStudioOpen(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full text-gold-bright hover:bg-gold-bright/15 border border-gold-bright/30 hover:border-gold-bright/50 transition-all font-medium cursor-pointer shrink-0 shadow-sm"
              title="استوديو توليد وتصدير الشرائح والوثائق الأكاديمية"
            >
              <Layers size={13} />
              <span>slidedocstudio</span>
            </button>

            {/* 3. Historical Images & Manuscripts */}
            <button
              onClick={() => handleOpenImageStudio(query || 'مخطوط تاريخي إسلامي')}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-parchment hover:text-gold-bright hover:bg-bg-panel2 border border-border-panel transition-all font-medium cursor-pointer shrink-0"
              title="استوديو المخطوطات والمنمنمات والتوليد البصري الحر"
            >
              <Palette size={13} className="text-gold-bright" />
              <span>المخطوطات والصور</span>
              <span className="bg-emerald-500/20 text-emerald-400 text-[9.5px] px-1.5 py-0.2 rounded-full font-bold">
                مجاني
              </span>
            </button>

            {/* 4. Historical Jury */}
            <button
              onClick={() => handleOpenJury(query || (aiResult?.claim || 'دعوى تاريخية'))}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-parchment hover:text-gold-bright hover:bg-bg-panel2 border border-border-panel transition-all font-medium cursor-pointer shrink-0"
              title="هيئة تحكيم المؤرخين متعددة النماذج"
            >
              <Scale size={13} className="text-gold-bright" />
              <span>هيئة المحكمين</span>
            </button>

            {/* 5. Provider Hub */}
            <button
              onClick={() => setIsProviderHubOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-parchment hover:text-gold-bright hover:bg-bg-panel2 border border-border-panel transition-all font-medium cursor-pointer shrink-0"
              title="بوابة المزودين والنماذج وإدارة المفاتيح"
            >
              <Cpu size={13} className="text-gold-bright" />
              <span>بوابة المزودين</span>
              <span className="bg-gold-bright/20 text-gold-bright text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold">
                {models.length}
              </span>
            </button>

            {/* 6. History / Records */}
            <button
              onClick={() => setIsControlCenterOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-parchment hover:text-gold-bright hover:bg-bg-panel2 border border-border-panel transition-all font-medium cursor-pointer shrink-0"
              title="سجل الموازنات والمحفوظات التاريخية"
            >
              <History size={13} className="text-gold-bright" />
              <span>ديوان الموازنات</span>
              {history.length > 0 && (
                <span className="bg-gold-bright/20 text-gold-bright text-[10px] font-bold px-1.5 py-0.2 rounded-full font-mono">
                  {history.length}
                </span>
              )}
            </button>

            {/* 7. Theme Selector Pill */}
            <div className="flex items-center gap-1.5 bg-bg-panel2 border border-border-panel rounded-full px-2 py-0.5 text-muted-blue text-[11.5px] shrink-0">
              <Palette size={12} className="text-gold-bright" />
              <select
                value={settings.theme}
                onChange={(e) => handleSettingsChange({ theme: e.target.value as any })}
                className="bg-transparent border-none outline-none text-parchment cursor-pointer text-[11.5px] font-medium"
                title="تغيير المظهر والسمة البصرية"
              >
                                <option value="dark" className="bg-bg-panel text-parchment">كوني غامق</option>
                <option value="midnight" className="bg-bg-panel text-parchment">ليلي أسود</option>
                <option value="ocean" className="bg-bg-panel text-parchment">أعماق المحيط</option>
                <option value="emerald" className="bg-bg-panel text-parchment">زمردي أصيل</option>
                <option value="desert" className="bg-bg-panel text-parchment">صحراوي دافئ</option>
                <option value="light" className="bg-bg-panel text-parchment">مخطوطة فاتح</option>
                <option value="sand" className="bg-bg-panel text-parchment">نهاري ساطع</option>
              </select>
            </div>

            {/* 8. AI Model Selector Pill */}
            <div className="flex items-center gap-1.5 bg-bg-panel2 border border-border-panel rounded-full px-2 py-0.5 text-muted-blue text-[11.5px] shrink-0">
              <Cpu size={12} className="text-gold-bright" />
              {loadingModels ? (
                <span className="text-[10px] text-gold-bright">تحديث...</span>
              ) : (
                <select
                  value={settings.selectedModel}
                  onChange={(e) => handleSettingsChange({ selectedModel: e.target.value })}
                  className="bg-transparent border-none outline-none text-parchment cursor-pointer text-[11.5px] max-w-[115px] truncate font-medium"
                  dir="ltr"
                  title="اختيار نموذج الذكاء الاصطناعي"
                >
                  {models.map((m, idx) => {
                    const rawName = m.name.replace('models/', '');
                    return <option key={`${rawName}-${idx}`} value={rawName} className="bg-bg-panel text-parchment">{m.displayName || rawName}</option>;
                  })}
                  {models.length === 0 && <option value="gemini-3.6-flash">Gemini 2.5 Flash</option>}
                </select>
              )}
              <button 
                onClick={fetchModels} 
                className="hover:text-gold-bright transition-colors outline-none cursor-pointer" 
                title="تحديث قائمة النماذج آلياً"
              >
                <RefreshCw size={10} className={loadingModels ? 'animate-spin' : ''} />
              </button>
            </div>

            {/* 9. Detail Level Selector Pill */}
            <div className="flex items-center gap-1.5 bg-bg-panel2 border border-border-panel rounded-full px-2 py-0.5 text-muted-blue text-[11.5px] shrink-0">
              <SlidersHorizontal size={12} className="text-gold-bright" />
              <select
                value={settings.detailLevel}
                onChange={(e) => handleSettingsChange({ detailLevel: e.target.value as any })}
                className="bg-transparent border-none outline-none text-parchment cursor-pointer text-[11.5px] font-medium"
                title="عمق التحقيق والتفصيل"
              >
                <option value="brief" className="bg-bg-panel text-parchment">موجز مركز</option>
                <option value="standard" className="bg-bg-panel text-parchment">تحقيق قياسي</option>
                <option value="academic" className="bg-bg-panel text-parchment">أكاديمي موسع</option>
              </select>
            </div>

            {/* 10. Language Selector Pill */}
            <div className="flex items-center gap-1.5 bg-bg-panel2 border border-border-panel rounded-full px-2 py-0.5 text-muted-blue text-[11.5px] shrink-0">
              <Globe size={12} className="text-gold-bright" />
              <select
                value={settings.language}
                onChange={(e) => handleSettingsChange({ language: e.target.value as any })}
                className="bg-transparent border-none outline-none text-parchment cursor-pointer text-[11.5px] font-medium"
                title="لغة الواجهة والتقارير"
              >
                <option value="ar" className="bg-bg-panel text-parchment">العربية الفصحى</option>
                <option value="darija" className="bg-bg-panel text-parchment">الدارجة المغربية</option>
                <option value="en" className="bg-bg-panel text-parchment">English</option>
              </select>
            </div>
          </div>

          {/* Zone 3: Settings Button */}
          <div className="shrink-0">
            <button
              onClick={() => setIsControlCenterOpen(true)}
              className="flex items-center gap-1.5 bg-gold-bright/15 hover:bg-gold-bright/25 border border-gold-bright/40 text-gold-bright px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer shadow-sm shrink-0"
              title="لوحة الإعدادات والتحكم الشاملة"
            >
              <Settings size={13} />
              <span className="font-ui hidden sm:inline">الإعدادات</span>
            </button>
          </div>

        </div>
      </header>

      <header className="text-center pt-10 px-6 pb-10 border-b border-border-panel relative overflow-hidden" style={{ background: 'radial-gradient(ellipse at top, var(--color-bg-panel) 0%, var(--color-bg-deep) 70%)' }}>

        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="flex justify-center mb-2 relative z-10">
          <ScaleEmblem />
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="font-display text-parchment text-[clamp(2.2rem,5vw,3.2rem)] font-bold mb-3 relative z-10"
        >
          ميزان التاريخ
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="text-muted-blue text-[17px] max-w-[560px] mx-auto leading-[1.9] relative z-10"
        >
          دعاوى شائعة عن التاريخ الإسلامي، تُوزَن مقابل ما توثّقه المصادر — بميزان علمي، لا بميزان الهوى.
        </motion.p>

        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="w-full max-w-3xl mx-auto mt-8 relative z-10 px-4">
          <div className="flex flex-col sm:flex-row gap-2.5 bg-bg-panel border border-border-panel rounded-xl p-[0.6rem] pl-4 shadow-sm sm:items-center">
            <textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="اكتب دعوى تاريخية تريد وزنها… مثال: هل أحرق المسلمون مكتبة الإسكندرية؟"
              rows={1}
              className="font-ui flex-1 bg-transparent border-none text-parchment text-[15px] resize-none leading-[1.6] py-1.5 px-1 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-bright"
            />
            <div className="flex items-center gap-2 self-end sm:self-center">
              <SmartStarterButton
                type="claim"
                currentInput={query}
                context={activeEra !== 'all' ? `العصر التاريخي المختار: ${activeEra}` : 'التاريخ العام والمرويات المتداولة'}
                category={activeEra}
                selectedModel={settings.selectedModel}
                onGenerated={(text) => setQuery(text)}
                variant="compact"
                label={query ? "إكمال ذكي ✨" : "توليد بداية بالسياق ✨"}
                title={`توليد أو إكمال ذكي حسب السياق عبر نموذج (${settings.selectedModel})`}
              />
              <button
                onClick={() => handleAsk()}
                disabled={loading || !query.trim()}
                className={`font-ui border-none rounded-lg px-5 py-2 font-bold text-[14px] flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  loading || !query.trim() ? 'bg-gold/40 text-ink/50 cursor-default' : 'bg-gold-bright text-ink hover:bg-gold cursor-pointer'
                } focus:outline-none focus-visible:ring-2 focus-visible:ring-parchment relative`}
              >
                <Scale size={16} />
                {loading ? 'يُوزَن…' : 'زِن الدعوى'}
                
                {analysisDuration !== null && analysisDuration > 0 && (
                  <div className="absolute -top-7 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-bg-panel border border-border-panel px-2.5 py-1 rounded-full text-[10px] text-gold-bright whitespace-nowrap shadow-xl">
                    <Cpu size={10} className={loading ? 'animate-spin' : ''} />
                    <span className="font-mono">{(analysisDuration / 1000).toFixed(2)}s</span>
                    {loading && <span className="opacity-70">| قيد الموازنة</span>}
                    {!loading && <span className="opacity-70">| تمت المعالجة</span>}
                  </div>
                )}
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {suggestions.map((claim, idx) => (
              <button
                key={idx}
                onClick={() => handleSuggestionClick(claim)}
                className="font-ui text-[12.5px] bg-bg-panel2 border border-border-panel text-muted-blue px-3 py-1.5 rounded-full hover:border-gold-bright hover:text-parchment transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-gold-bright shadow-sm cursor-pointer"
              >
                {claim}
              </button>
            ))}
            <button
              onClick={handleShuffleSuggestions}
              className="p-1.5 text-gold-bright hover:text-gold transition-colors focus:outline-none cursor-pointer"
              title="توليد دعاوى أخرى عبر النموذج المختار"
            >
              <Dices size={18} className={shuffling ? 'animate-spin' : ''} />
            </button>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }} 
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 bg-rubric/10 border border-rubric/20 rounded-xl p-4 flex flex-col items-center gap-3 shadow-sm"
            >
              <div className="flex items-center gap-2 text-rubric text-[14.5px] font-ui text-center leading-relaxed max-w-[500px]">
                <X size={20} className="shrink-0 text-rubric/70" />
                <span>{error}</span>
              </div>
              <button
                onClick={() => handleAsk()}
                disabled={loading}
                className="flex items-center gap-2 bg-rubric text-white hover:bg-rubric/90 px-5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                <span>إعادة المحاولة (Retry Request)</span>
              </button>
            </motion.div>
          )}
        </motion.div>

        <AnimatePresence>
          {(loading || (aiResult && (aiResult.markdown || aiResult.claim || aiResult.title))) && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="w-full max-w-[98vw] mx-auto mt-8 px-4 text-right"
              dir="rtl"
            >
              <ComparisonPanel
                title={aiResult?.title}
                claim={aiResult?.claim || query}
                reality={aiResult?.reality}
                note={aiResult?.note}
                verdict={aiResult?.verdict}
                markdown={aiResult?.markdown}
                thought={aiResult?.thought}
                thoughts={aiResult?.thoughts}
                deepResearchMarkdown={aiResult?.deepResearchMarkdown}
                groundingMarkdown={aiResult?.groundingMarkdown}
                live={loading}
                autoPlaySpeech={settings.autoPlaySpeech}
                selectedModel={settings.selectedModel}
                detailLevel={settings.detailLevel}
                language={settings.language}
                analysisDuration={analysisDuration}
                onUpdateResult={handleUpdateResult}
                onOpenSlideStudio={(topic, data) => {
                  setSlideStudioTopic(topic);
                  setSlideStudioSourceData(data || aiResult);
                  setIsSlideStudioOpen(true);
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <nav className="font-ui flex gap-2 flex-wrap justify-center pt-8 px-6 pb-2 max-w-[900px] mx-auto">
        <div className="relative w-full max-w-[440px] mb-4 flex items-center bg-bg-panel2 border border-border-panel rounded-xl pl-2 pr-4 py-1">
          <input
            type="text"
            placeholder="البحث في الموازنات..."
            value={balanceSearch}
            onChange={(e) => setBalanceSearch(e.target.value)}
            className="flex-1 bg-transparent border-none text-parchment text-[14px] focus:outline-none py-1.5"
            dir="rtl"
          />
          <SmartStarterButton
            type="claim"
            context="كلمات مفتاحية للبحث في القضايا التاريخية"
            currentInput={balanceSearch}
            selectedModel={settings.selectedModel}
            onGenerated={(text) => setBalanceSearch(text)}
            variant="icon"
            title={`توليد كلمة بحث ذكية بالسياق عبر (${settings.selectedModel})`}
          />
          <Search size={16} className="text-muted-blue mr-1" />
        </div>
        <div className="flex gap-2 flex-wrap justify-center w-full">
          <span className="inline-flex items-center gap-1.5 text-muted-blue text-[12.5px] ml-1.5">
            <Filter size={13} /> تصفية حسب العصر
          </span>
          {ERAS.map((era) => (
            <button
              key={era.id}
              onClick={() => setActiveEra(era.id)}
              className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold cursor-pointer transition-all border focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-bright ${
                activeEra === era.id
                  ? 'bg-gold-bright text-ink border-gold-bright'
                  : 'bg-transparent text-muted-blue border-border-panel hover:border-gold'
              }`}
            >
              {era.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="max-w-[1000px] mx-auto mt-6 px-6 grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4">
        {filtered.map((item) => (
          <CaseCard key={item.id} item={item} onClick={() => setSelected(item)} />
        ))}
      </main>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 bg-[#060912]/80 flex items-center justify-center p-6 z-50 text-right"
            dir="rtl"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[620px]"
            >
              <ComparisonPanel
                title={selected.title}
                claim={selected.claim}
                reality={selected.reality}
                note={selected.note}
                verdict={selected.verdict}
                markdown={selected.markdown}
                deepResearchMarkdown={selected.deepResearchMarkdown}
                groundingMarkdown={selected.groundingMarkdown}
                onClose={() => setSelected(null)}
                autoPlaySpeech={settings.autoPlaySpeech}
                selectedModel={settings.selectedModel}
                detailLevel={settings.detailLevel}
                language={settings.language}
                onOpenSlideStudio={(topic, data) => {
                  setSlideStudioTopic(topic);
                  setSlideStudioSourceData(data || selected);
                  setSelected(null);
                  setIsSlideStudioOpen(true);
                }}
                onOpenJury={(claimText) => handleOpenJury(claimText)}
                onOpenImageStudio={(topicText) => handleOpenImageStudio(topicText)}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="font-ui text-center text-muted-blue text-[12.5px] mt-12 opacity-70">
        الميزان أداة توثيقية تعليمية؛ كل قضية تُشفَع بمرجع للمراجعة والتحقّق المستقل.
      </footer>

      {/* 1. Global Provider Hub Modal */}
      <ProviderHubModal
        isOpen={isProviderHubOpen}
        onClose={() => setIsProviderHubOpen(false)}
        settings={settings}
        onSettingsChange={handleSettingsChange}
        models={models}
        onRefreshModels={fetchModels}
        loadingModels={loadingModels}
      />

      {/* 2. Historical Image & Archive Studio Modal */}
      <HistoricalImageStudio
        isOpen={isImageStudioOpen}
        onClose={() => setIsImageStudioOpen(false)}
        initialTopic={imageStudioTopic}
        onSelectImage={(img) => {
          console.log("Selected image:", img);
        }}
      />

      {/* 3. Cross-Model Historical Jury Modal */}
      <HistoricalJuryModal
        isOpen={isJuryModalOpen}
        onClose={() => setIsJuryModalOpen(false)}
        claim={juryClaim}
      />

      {/* 4. Slide Studio Modal (Canva & CodeForge Live Presentation Engine) */}
      <SlideStudioModal
        isOpen={isSlideStudioOpen}
        onClose={() => setIsSlideStudioOpen(false)}
        initialTopic={slideStudioTopic}
        initialSourceData={slideStudioSourceData}
        models={models}
        selectedModel={settings.selectedModel}
      />

      {/* ControlCenter sidebar drawer */}
      <ControlCenter
        isOpen={isControlCenterOpen}
        onClose={() => setIsControlCenterOpen(false)}
        onRestoreResult={handleRestoreResult}
        onSettingsChange={handleSettingsChange}
        settings={settings}
        history={history}
        saved={saved}
        onClearAllData={handleClearAllData}
        onRefreshData={refreshData}
        onRefreshModels={fetchModels}
        models={models}
        loadingModels={loadingModels}
      />

      {/* Dual AI Companions: Nadim (Conversational & Critical) & Borhan (Deep Reasoning) */}
      <NadimAssistant 
        contextClaim={selected} 
        selectedModel={settings.selectedModel}
        models={models}
        loadingModels={loadingModels}
        onRefreshModels={fetchModels}
        onSettingsChange={handleSettingsChange}
      />

      <BorhanAssistant
        contextClaim={selected} 
        selectedModel={settings.selectedModel}
        models={models}
        loadingModels={loadingModels}
        onRefreshModels={fetchModels}
        onSettingsChange={handleSettingsChange}
      />

      {/* Floating Global Exit / Return Home Button (Visible everywhere) */}
      <AnimatePresence>
        {(scrolledDown || selected || isSlideStudioOpen || isControlCenterOpen || aiResult) && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="fixed bottom-6 right-6 z-40"
            dir="rtl"
          >
            <button
              onClick={handleReturnHome}
              className="flex items-center gap-2 bg-[#0a0f1d] hover:bg-gold-bright text-parchment hover:text-ink border-2 border-gold-bright/60 hover:border-gold-bright px-4 py-2.5 rounded-full shadow-[0_8px_30px_rgba(0,0,0,0.6)] transition-all font-bold text-xs font-ui cursor-pointer group"
              title="العودة للرئيسية وإغلاق كافة النوافذ (Esc)"
            >
              <Home size={16} className="text-gold-bright group-hover:text-ink group-hover:fill-ink transition-colors" />
              <span>الرئيسية (Esc)</span>
              <ArrowUp size={13} className="text-gold-bright group-hover:text-ink opacity-70 group-hover:opacity-100" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
