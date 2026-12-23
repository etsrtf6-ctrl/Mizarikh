import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, History, Bookmark, Settings, BarChart3, Search, Trash2, 
  Download, Upload, RefreshCcw, Check, Sparkles, Volume2, VolumeX, HelpCircle, FileText, SlidersHorizontal, Home
} from 'lucide-react';
import { StorageManager, HistoryItem, SavedItem, AppSettings, extractConfidence, extractVerdict } from '../lib/storage';
import { AnalysisResult } from '../types';
import { TRANSLATIONS, Language } from '../lib/translations';
import { AudioSettingsModal } from './AudioSettingsModal';

interface ControlCenterProps {
  isOpen: boolean;
  onClose: () => void;
  onRestoreResult: (item: HistoryItem) => void;
  onSettingsChange: (settings: Partial<AppSettings>) => void;
  settings: AppSettings;
  history: HistoryItem[];
  saved: SavedItem[];
  onClearAllData: () => void;
  onRefreshData: () => void;
  onRefreshModels?: () => void;
  models?: any[];
  loadingModels?: boolean;
}

function renderConfidenceAndVisuals(item: HistoryItem | SavedItem, language: Language = 'ar') {
  const rating = item.result.confidenceRating || (item.result.markdown ? extractConfidence(item.result.markdown)?.rating : null) || 0;
  const explanation = item.result.confidenceExplanation || (item.result.markdown ? extractConfidence(item.result.markdown)?.explanation : null);
  const verdictKey = item.result.verdict || (item.result.markdown ? extractVerdict(item.result.markdown)?.key : null);
  
  if (!rating) return null;

  // Choose colors based on verdict
  let ratingColor = 'text-gold-bright';
  let barColor = 'bg-gold-bright';
  if (verdictKey === 'fact') {
    ratingColor = 'text-emerald-500';
    barColor = 'bg-emerald-500';
  } else if (verdictKey === 'myth') {
    ratingColor = 'text-rose-500';
    barColor = 'bg-rose-500';
  } else if (verdictKey === 'partial') {
    ratingColor = 'text-amber-500';
    barColor = 'bg-amber-500';
  } else if (verdictKey === 'debate') {
    ratingColor = 'text-muted-blue';
    barColor = 'bg-muted-blue';
  }

  const curT = TRANSLATIONS[language];

  return (
    <div className="mt-2.5 p-2.5 rounded-xl border border-border-panel/40 bg-bg-panel/40 space-y-1.5" onClick={(e) => e.stopPropagation()}>
      <div className={`flex items-center justify-between text-[11px] font-ui ${language === 'en' ? 'flex-row' : 'flex-row-reverse'}`}>
        <span className="text-muted-blue/80 font-medium">{curT.confidenceLabel}:</span>
        <div className={`flex items-center gap-1 ${language === 'en' ? 'flex-row' : 'flex-row-reverse'}`}>
          <span className={`${ratingColor} font-bold font-mono mr-1`}>{rating}/5</span>
          <div className="flex text-[10px] gap-0.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <span key={s} className={s <= rating ? ratingColor : 'text-muted-blue/20'}>
                ★
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Segmented Progress Graphics */}
      <div className="grid grid-cols-5 gap-1.5 h-1.5">
        {[1, 2, 3, 4, 5].map((block) => (
          <div 
            key={block} 
            className={`h-full rounded-sm transition-all duration-300 ${
              block <= rating 
                ? barColor 
                : 'bg-border-panel/30'
            }`}
          />
        ))}
      </div>

      {/* Tiny descriptive summary */}
      {explanation && (
        <p className={`text-[10.5px] text-muted-blue/80 font-ui leading-normal bg-bg-panel2/50 px-2 py-1 rounded border border-border-panel/20 select-text cursor-text ${language === 'en' ? 'text-left' : 'text-right'}`} title={explanation}>
          {explanation}
        </p>
      )}
    </div>
  );
}

export function ControlCenter({
  isOpen,
  onClose,
  onRestoreResult,
  onSettingsChange,
  settings,
  history,
  saved,
  onClearAllData,
  onRefreshData,
  onRefreshModels,
  models = [],
  loadingModels = false
}: ControlCenterProps) {
  const [activeTab, setActiveTab] = useState<'history' | 'saved' | 'settings' | 'stats'>('history');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedSetting, setCopiedSetting] = useState(false);
  const [isAudioModalOpen, setIsAudioModalOpen] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Filter history
  const filteredHistory = useMemo(() => {
    if (!history || !Array.isArray(history)) return [];
    if (!searchQuery || !searchQuery.trim()) return history;
    const q = searchQuery.toLowerCase();
    return history.filter(item => 
      (item.query && item.query.toLowerCase().includes(q)) || 
      (item.result && item.result.title && item.result.title.toLowerCase().includes(q))
    );
  }, [history, searchQuery]);

  // Filter saved
  const filteredSaved = useMemo(() => {
    if (!saved || !Array.isArray(saved)) return [];
    if (!searchQuery || !searchQuery.trim()) return saved;
    const q = searchQuery.toLowerCase();
    return saved.filter(item => 
      (item.query && item.query.toLowerCase().includes(q)) || 
      (item.result && item.result.title && item.result.title.toLowerCase().includes(q))
    );
  }, [saved, searchQuery]);

  // Stats calculation
  const stats = useMemo(() => {
    if (!history || !Array.isArray(history)) return { total: 0, tilt: 0, counts: { myth: 0, partial: 0, fact: 0, debate: 0 } };
    const total = history.length;
    const counts = { myth: 0, partial: 0, fact: 0, debate: 0 };
    
    history.forEach(item => {
      if (!item || !item.result) return;
      // Find verdict
      let v = item.result.verdict;
      if (!v && item.result.markdown) {
        const md = item.result.markdown.toLowerCase();
        if (md.includes('خرافة') || md.includes('تضخيم')) v = 'myth';
        else if (md.includes('حقيقة موثقة')) v = 'fact';
        else if (md.includes('دقة جزئية')) v = 'partial';
        else if (md.includes('خلاف')) v = 'debate';
      }
      
      if (v && counts[v as keyof typeof counts] !== undefined) {
        counts[v as keyof typeof counts]++;
      }
    });

    // Mizan dynamic tilt (myth drags to left, fact to right, partial/debate in center)
    // Scale goes from -50 (all myths) to +50 (all facts)
    let tilt = 0;
    if (total > 0) {
      const score = (counts.fact * 1) + (counts.partial * 0.2) + (counts.debate * 0) - (counts.myth * 1);
      tilt = Math.round((score / total) * 35); // Max out at +- 35 degrees rotation
    }

    return { total, counts, tilt };
  }, [history]);

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
      history,
      saved,
      settings
    }));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `mizan_backup_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (parsed.settings) {
            StorageManager.saveSettings(parsed.settings);
            onSettingsChange(parsed.settings);
          }
          if (parsed.history && Array.isArray(parsed.history)) {
            localStorage.setItem('mizan_history_v1', JSON.stringify(parsed.history));
          }
          if (parsed.saved && Array.isArray(parsed.saved)) {
            localStorage.setItem('mizan_saved_v1', JSON.stringify(parsed.saved));
          }
          onRefreshData();
          setCopiedSetting(true);
          setTimeout(() => setCopiedSetting(false), 2000);
        } catch (err) {
          alert('تعذر استيراد الملف؛ تأكد من أنه ملف نسخ احتياطي صالح للميزان.');
        }
      };
    }
  };

  const extractTitle = (item: HistoryItem) => {
    if (!item || !item.result) return 'Untitled';
    if (item.result.title) return item.result.title;
    if (item.result.markdown) {
      const match = item.result.markdown.match(/###\s*📌\s*(.+)/);
      if (match) return match[1].trim();
    }
    return item.query || 'Untitled';
  };

  const getVerdictLabelAndClass = (item: HistoryItem) => {
    if (!item || !item.result) return { label: '...', color: 'text-muted-blue', bg: 'bg-muted-blue/5', border: 'border-border-panel' };
    let v = item.result.verdict;
    if (!v && item.result.markdown) {
      const md = item.result.markdown;
      if (md.includes('خرافة') || md.includes('تضخيم') || md.toLowerCase().includes('myth') || md.includes('والو')) v = 'myth';
      else if (md.includes('حقيقة موثقة') || md.toLowerCase().includes('fact') || md.includes('تابتة')) v = 'fact';
      else if (md.includes('دقة جزئية') || md.toLowerCase().includes('partial') || md.includes('شوية')) v = 'partial';
      else if (md.includes('خلاف') || md.toLowerCase().includes('debate') || md.includes('سجال')) v = 'debate';
    }
    
    const curT = TRANSLATIONS[settings.language || 'ar'];
    const map = {
      myth: { label: curT.mythLabel, color: 'text-rubric', border: 'border-rubric', bg: 'bg-rubric/10' },
      partial: { label: curT.partialLabel, color: 'text-[#D97706]', border: 'border-[#D97706]', bg: 'bg-[#D97706]/10' },
      fact: { label: curT.factLabel, color: 'text-[#059669]', border: 'border-[#059669]', bg: 'bg-[#059669]/10' },
      debate: { label: curT.debateLabel, color: 'text-muted-blue', border: 'border-muted-blue', bg: 'bg-muted-blue/10' },
    };
    
    const validVerdict = v && map[v as keyof typeof map] ? v : null;
    return validVerdict ? map[validVerdict as keyof typeof map] : { label: settings.language === 'en' ? 'Analyzing...' : 'جاري القراءة', color: 'text-muted-blue', bg: 'bg-muted-blue/5', border: 'border-border-panel' };
  };

  const currentLang = settings.language || 'ar';
  const isRtl = currentLang !== 'en';
  const t = TRANSLATIONS[currentLang];

  const formatDate = (timestamp: number) => {
    if (!timestamp) return '...';
    const date = new Date(timestamp);
    return date.toLocaleDateString(currentLang === 'en' ? 'en-US' : 'ar-EG', { 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className={`fixed inset-0 bg-ink/40 backdrop-blur-md z-40 flex ${isRtl ? 'justify-start' : 'justify-end'}`}
          >
            {/* Drawer body */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full sm:w-[460px] h-full bg-bg-panel ${isRtl ? 'border-r' : 'border-l'} border-border-panel flex flex-col shadow-2xl relative ${isRtl ? 'text-right' : 'text-left'}`}
              dir={isRtl ? 'rtl' : 'ltr'}
            >
              {/* Header */}
              <div className={`p-5 border-b border-border-panel bg-bg-panel2 flex justify-between items-center ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                <div className={`flex items-center gap-2.5 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                  <div className="bg-gold-bright/10 p-2 rounded-xl text-gold-bright border border-gold-bright/20">
                    <History size={18} />
                  </div>
                  <div>
                    <h3 className="font-display text-parchment font-bold text-lg leading-none">{t.diwanButton}</h3>
                    <span className="font-ui text-muted-blue text-[11px]">
                      {currentLang === 'en' ? 'Controls, historical logs, and metrics' : currentLang === 'darija' ? 'السجل والأرشيف دياولك كاملين هنا' : 'مكتبة الضبط، السجل، والإحصاء الذكي'}
                    </span>
                  </div>
                </div>
                <div className={`flex items-center gap-1.5 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                  <button
                    onClick={onClose}
                    className="flex items-center gap-1 bg-bg-panel hover:bg-gold-bright/15 text-parchment hover:text-gold-bright border border-border-panel hover:border-gold-bright px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer"
                    title={currentLang === 'en' ? 'Return to Home (Esc)' : 'العودة للرئيسية (Esc)'}
                  >
                    <Home size={12} className="text-gold-bright" />
                    <span>{currentLang === 'en' ? 'Home' : 'الرئيسية'}</span>
                  </button>
                  <button
                    onClick={onClose}
                    className="text-muted-blue hover:text-rubric transition-colors p-1.5 rounded-lg hover:bg-bg-panel cursor-pointer"
                    title={t.close}
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* Tabs Navigation */}
              <div className="flex border-b border-border-panel bg-bg-panel2/60 px-2 pt-1">
                <button
                  onClick={() => setActiveTab('history')}
                  className={`flex-1 font-ui text-[12.5px] font-semibold py-3 text-center border-b-2 transition-colors flex items-center justify-center gap-1.5 ${
                    activeTab === 'history' 
                      ? 'border-gold-bright text-gold-bright' 
                      : 'border-transparent text-muted-blue hover:text-parchment'
                  }`}
                >
                  <History size={14} />
                  <span>{t.historyTab}</span>
                </button>
                <button
                  onClick={() => setActiveTab('saved')}
                  className={`flex-1 font-ui text-[12.5px] font-semibold py-3 text-center border-b-2 transition-colors flex items-center justify-center gap-1.5 ${
                    activeTab === 'saved' 
                      ? 'border-gold-bright text-gold-bright' 
                      : 'border-transparent text-muted-blue hover:text-parchment'
                  }`}
                >
                  <Bookmark size={14} />
                  <span>{t.savedTab}</span>
                </button>
                <button
                  onClick={() => setActiveTab('stats')}
                  className={`flex-1 font-ui text-[12.5px] font-semibold py-3 text-center border-b-2 transition-colors flex items-center justify-center gap-1.5 ${
                    activeTab === 'stats' 
                      ? 'border-gold-bright text-gold-bright' 
                      : 'border-transparent text-muted-blue hover:text-parchment'
                  }`}
                >
                  <BarChart3 size={14} />
                  <span>{currentLang === 'en' ? 'Mizan Gauge' : currentLang === 'darija' ? 'ميزان الوعي' : 'ميزان الوعي'}</span>
                </button>
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`flex-1 font-ui text-[12.5px] font-semibold py-3 text-center border-b-2 transition-colors flex items-center justify-center gap-1.5 ${
                    activeTab === 'settings' 
                      ? 'border-gold-bright text-gold-bright' 
                      : 'border-transparent text-muted-blue hover:text-parchment'
                  }`}
                >
                  <Settings size={14} />
                  <span>{t.settingsTab}</span>
                </button>
              </div>

              {/* Tab Content area */}
              <div className="flex-1 overflow-y-auto custom-scroll p-5">
                
                {/* 1. History Tab */}
                {activeTab === 'history' && (
                  <div className="space-y-4 h-full flex flex-col">
                    {/* Search and action */}
                    <div className={`flex gap-2 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                      <div className="relative flex-1">
                        <Search size={16} className={`absolute ${isRtl ? 'right-3' : 'left-3'} top-3 text-muted-blue`} />
                        <input
                          type="text"
                          placeholder={currentLang === 'en' ? 'Search archive logs...' : currentLang === 'darija' ? 'قلب ف السجل دياولك...' : 'ابحث في السجل الأرشيفي...'}
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className={`font-ui w-full bg-bg-panel2 border border-border-panel rounded-xl ${isRtl ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2.5 text-parchment text-[13.5px] focus:outline-none focus:border-gold-bright focus:ring-1 focus:ring-gold-bright`}
                        />
                      </div>
                      {history.length > 0 && (
                        <button
                          onClick={() => {
                            if(confirm(currentLang === 'en' ? "Are you sure you want to clear your entire history?" : "هل أنت متأكد من رغبتك في تصفير السجل؟")) {
                              StorageManager.clearHistory();
                              onRefreshData();
                            }
                          }}
                          className="p-2.5 text-muted-blue hover:text-rubric hover:bg-rubric/10 border border-border-panel rounded-xl transition-all"
                          title={currentLang === 'en' ? 'Clear History' : 'تصفير السجل'}
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>

                    {/* List */}
                    <div className="flex-1 space-y-2 overflow-y-auto custom-scroll pr-1">
                      {filteredHistory.length === 0 ? (
                        <div className="text-center py-16 text-muted-blue">
                          <History size={32} className="mx-auto mb-3 opacity-30 text-gold-bright" />
                          <p className="font-ui text-[13.5px]">{t.noHistory}</p>
                          <p className="font-ui text-[11px] mt-1">
                            {currentLang === 'en' ? 'Weigh historical claims to save them automatically here.' : currentLang === 'darija' ? 'وزن شي قضية تاريخية وغاتحفظ هنا راسها' : 'قم بوزن دعاوى تاريخية وستُحفظ تلقائياً هنا.'}
                          </p>
                        </div>
                      ) : (
                        filteredHistory.map((item) => {
                          const vInfo = getVerdictLabelAndClass(item);
                          return (
                            <div
                              key={item.id}
                              onClick={() => {
                                onRestoreResult(item);
                                onClose();
                              }}
                              className="group p-3.5 bg-bg-panel2/70 border border-border-panel rounded-xl hover:border-gold-bright hover:bg-bg-panel2 transition-all cursor-pointer relative"
                            >
                              <div className={`flex justify-between items-start mb-1.5 gap-2 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                                <h4 className="font-display font-bold text-parchment text-[14px] leading-snug group-hover:text-gold-bright transition-colors line-clamp-2">
                                  {extractTitle(item)}
                                </h4>
                                <span className={`shrink-0 font-ui text-[10px] px-2 py-0.5 rounded-full border ${vInfo.color} ${vInfo.bg} ${vInfo.border} font-semibold`}>
                                  {vInfo.label}
                                </span>
                              </div>
                              <p className="font-ui text-[12px] text-muted-blue line-clamp-2 mb-2">
                                {item.query}
                              </p>
                              
                              {renderConfidenceAndVisuals(item, currentLang)}

                              <div className={`flex justify-between items-center text-[10px] text-muted-blue/60 border-t border-border-panel/40 pt-2 mt-2 font-mono ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                                <span>{currentLang === 'en' ? 'Model' : 'النموذج'}: {item.model}</span>
                                <div className={`flex items-center gap-2 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                                  <span>{formatDate(item.timestamp)}</span>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if(confirm(currentLang === 'en' ? "Are you sure you want to delete this record?" : "هل أنت متأكد من رغبتك في حذف هذا السجل؟")) {
                                        StorageManager.deleteHistoryItem(item.id);
                                        onRefreshData();
                                      }
                                    }}
                                    className="text-muted-blue/40 hover:text-rubric p-1 rounded hover:bg-rubric/10 transition-all opacity-0 group-hover:opacity-100"
                                    title={currentLang === 'en' ? 'Delete from history' : 'حذف من السجل'}
                                  >
                                    <Trash2 size={11} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}

                {/* 2. Saved/Bookmarks Tab */}
                {activeTab === 'saved' && (
                  <div className="space-y-4 h-full flex flex-col">
                    <div className="relative">
                      <Search size={16} className={`absolute ${isRtl ? 'right-3' : 'left-3'} top-3 text-muted-blue`} />
                      <input
                        type="text"
                        placeholder={currentLang === 'en' ? 'Search bookmarks...' : currentLang === 'darija' ? 'قلب ف المحفوظات دياولك...' : 'ابحث في محفوظاتك الخاصة...'}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={`font-ui w-full bg-bg-panel2 border border-border-panel rounded-xl ${isRtl ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2.5 text-parchment text-[13.5px] focus:outline-none focus:border-gold-bright focus:ring-1 focus:ring-gold-bright`}
                      />
                    </div>

                    <div className="flex-1 space-y-2 overflow-y-auto custom-scroll pr-1">
                      {filteredSaved.length === 0 ? (
                        <div className="text-center py-16 text-muted-blue">
                          <Bookmark size={32} className="mx-auto mb-3 opacity-30 text-gold-bright" />
                          <p className="font-ui text-[13.5px]">{t.noSaved}</p>
                          <p className="font-ui text-[11px] mt-1">
                            {currentLang === 'en' ? 'Click on the bookmark icon in any result card to pin it here for quick access.' : currentLang === 'darija' ? 'برك على رمز الحفظ اللي ف النتائج باش تبان عندك هنا دغيا' : 'انقر على أيقونة الحفظ المتاحة في كرت النتائج لتثبيتها هنا للرجوع السريع.'}
                          </p>
                        </div>
                      ) : (
                        filteredSaved.map((item) => {
                          const vInfo = getVerdictLabelAndClass(item);
                          return (
                            <div
                              key={item.id}
                              onClick={() => {
                                onRestoreResult(item);
                                onClose();
                              }}
                              className="group p-3.5 bg-bg-panel2/70 border border-border-panel rounded-xl hover:border-gold-bright hover:bg-bg-panel2 transition-all cursor-pointer relative"
                            >
                              <div className={`flex justify-between items-start mb-1.5 gap-2 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                                <h4 className="font-display font-bold text-parchment text-[14px] leading-snug group-hover:text-gold-bright transition-colors line-clamp-2">
                                  {extractTitle(item)}
                                </h4>
                                <span className={`shrink-0 font-ui text-[10px] px-2 py-0.5 rounded-full border ${vInfo.color} ${vInfo.bg} ${vInfo.border} font-semibold`}>
                                  {vInfo.label}
                                </span>
                              </div>
                              <p className="font-ui text-[12px] text-muted-blue line-clamp-2 mb-2">
                                {item.query}
                              </p>

                              {renderConfidenceAndVisuals(item, currentLang)}

                              <div className={`flex justify-between items-center text-[10px] text-muted-blue/60 border-t border-border-panel/40 pt-2 mt-2 font-mono ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                                <span>
                                  {currentLang === 'en' ? 'Depth' : 'العمق'}:{' '}
                                  {item.detailLevel === 'academic'
                                    ? (currentLang === 'en' ? 'Academic' : 'أكاديمي')
                                    : item.detailLevel === 'brief'
                                    ? (currentLang === 'en' ? 'Brief' : 'موجز')
                                    : (currentLang === 'en' ? 'Standard' : 'متزن')}
                                </span>
                                <div className={`flex items-center gap-1 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                                  <span>{formatDate(item.timestamp)}</span>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      StorageManager.toggleSaveItem(item.query, item.result, item.model, item.detailLevel, item.era, item.tone);
                                      onRefreshData();
                                    }}
                                    className="text-gold-bright p-1 rounded hover:bg-gold-bright/10 transition-all"
                                    title={currentLang === 'en' ? 'Remove bookmark' : 'إزالة الحفظ'}
                                  >
                                    <Bookmark size={11} className="fill-current" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}

                {/* 3. Mizan stats Tab */}
                {activeTab === 'stats' && (
                  <div className="space-y-6">
                    {/* The Scale Balance visualization */}
                    <div className="bg-bg-panel2 border border-border-panel p-5 rounded-2xl relative overflow-hidden text-center">
                      <h4 className="font-display font-bold text-parchment text-[14.5px] mb-6">
                        {currentLang === 'en' ? 'Cognitive Credibility Scale' : currentLang === 'darija' ? 'ميزان د المصداقية والمعرفة' : 'ميزان المصداقية المعرفي'}
                      </h4>
                      
                      <div className="relative w-44 h-24 mx-auto flex items-end justify-center">
                        {/* Background scale arc */}
                        <div className="absolute inset-0 border-t border-dashed border-border-panel rounded-t-full opacity-40"></div>
                        
                        {/* Needle/Tipping Balance scale */}
                        <motion.div 
                          animate={{ rotate: stats.tilt }}
                          transition={{ type: 'spring', stiffness: 80, damping: 15 }}
                          className="relative flex flex-col items-center origin-bottom pb-4"
                          style={{ height: '70px', bottom: '0px' }}
                        >
                          <div className="w-1.5 h-16 bg-gold-bright rounded-t-full relative">
                            {/* Balance dishes */}
                            <div className="absolute -left-12 top-2 w-4 h-0.5 bg-gold-bright"></div>
                            <div className="absolute -right-12 top-2 w-4 h-0.5 bg-gold-bright"></div>
                            
                            {/* Dish plates */}
                            <div className="absolute -left-[54px] top-2.5 w-7 h-1 bg-rubric rounded-full"></div>
                            <div className="absolute -right-[54px] top-2.5 w-7 h-1 bg-[#059669] rounded-full"></div>
                          </div>
                          
                          {/* Scale fulcrum */}
                          <div className="w-4.5 h-4.5 rounded-full bg-gold border border-bg-panel absolute bottom-0"></div>
                        </motion.div>
                      </div>

                      <div className={`flex justify-between text-[11px] text-muted-blue font-ui mt-3 px-3 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                        <span className="text-rubric font-semibold">
                          {currentLang === 'en' ? 'Refutation (Myth)' : currentLang === 'darija' ? 'تكذيب (خرافة)' : 'تفنيد (خرافة)'}
                        </span>
                        <span className="text-[#059669] font-semibold">
                          {currentLang === 'en' ? 'Documentation (Fact)' : currentLang === 'darija' ? 'توثيق (حقيقة)' : 'توثيق (حقيقة)'}
                        </span>
                      </div>

                      <div className={`mt-5 text-[12.5px] text-parchment font-ui leading-relaxed bg-bg-panel p-3.5 rounded-xl border border-border-panel/40 ${isRtl ? 'text-right' : 'text-left'}`}>
                        {stats.total === 0 ? (
                          <span>
                            {currentLang === 'en' ? 'Start weighing claims and examining rumors to see where your awareness leans!' : currentLang === 'darija' ? 'بدا تحقق من الإشاعات باش تشوف ميزان الوعي ديالك فين غايميل!' : 'ابدأ بوزن القضايا والتحقق من الشائعات لترى أين تميل دفة الوعي والتمحيص لديك!'}
                          </span>
                        ) : stats.tilt < -10 ? (
                          <span className="text-rubric/90">
                            {currentLang === 'en' ? 'Your scale tilts towards **Debunking Myths** and exposing false claims. Excellent historical awareness!' : currentLang === 'darija' ? 'الكفة ديالك مايلة لجهة **طرد الخرافات** وتكذيب الهضرة الخاوية. تبارك الله عليك!' : 'لقد مالت كفتك نحو **تفجير الخرافات** وتفنيد المزاعم الزائفة. وعي تاريخي مميز وممحص!'}
                          </span>
                        ) : stats.tilt > 10 ? (
                          <span className="text-[#059669]">
                            {currentLang === 'en' ? 'Your scale tilts towards **Documented Facts** and verified histories. Islamic history is full of noble truth!' : currentLang === 'darija' ? 'الكفة ديالك مايلة لجهة **الحقائق الثابتة**. التاريخ الإسلامي عامر بالوقائع الحقيقية الزاهية!' : 'لقد مالت كفتك نحو **الحقائق الموثقة** والوقائع المثبتة. التاريخ الإسلامي زاهر بالحق العريق!'}
                          </span>
                        ) : (
                          <span>
                            {currentLang === 'en' ? 'You are currently in the **Golden Balance Area**; viewing claims and facts with academic neutrality.' : currentLang === 'darija' ? 'نتا دابا ف **الميزان الدهبي**؛ كتشوف الإشاعات والحقائق بحياد تام وبلا انحياز.' : 'أنت الآن في منطقة **الموازنة الذهبية المعرفية**؛ تنظر بحياد وموضوعية للمزاعم والحقائق على حد سواء.'}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Numerical breakdown */}
                    <div className="space-y-3">
                      <h4 className="font-display font-bold text-parchment text-[14px]">
                        {currentLang === 'en' ? `Weighted Record Statistics (${stats.total})` : currentLang === 'darija' ? `إحصائيات المحاضر الموزونة (${stats.total})` : `إحصائيات المحاضر الموزونة (${stats.total})`}
                      </h4>
                      
                      <div className="grid grid-cols-2 gap-2.5 font-ui">
                        <div className={`bg-bg-panel2 p-3 rounded-xl border border-border-panel flex items-center justify-between ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                          <span className="text-rubric text-[12.5px] font-semibold">{t.mythLabel}</span>
                          <span className="text-parchment font-bold text-base">{stats.counts.myth}</span>
                        </div>
                        <div className={`bg-bg-panel2 p-3 rounded-xl border border-border-panel flex items-center justify-between ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                          <span className="text-[#D97706] text-[12.5px] font-semibold">{t.partialLabel}</span>
                          <span className="text-parchment font-bold text-base">{stats.counts.partial}</span>
                        </div>
                        <div className={`bg-bg-panel2 p-3 rounded-xl border border-border-panel flex items-center justify-between ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                          <span className="text-[#059669] text-[12.5px] font-semibold">{t.factLabel}</span>
                          <span className="text-parchment font-bold text-base">{stats.counts.fact}</span>
                        </div>
                        <div className={`bg-bg-panel2 p-3 rounded-xl border border-border-panel flex items-center justify-between ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                          <span className="text-muted-blue text-[12.5px] font-semibold">{t.debateLabel}</span>
                          <span className="text-parchment font-bold text-base">{stats.counts.debate}</span>
                        </div>
                      </div>
                    </div>

                    {/* Quote */}
                    <div className="p-4 bg-gold-bright/5 border border-gold-bright/10 rounded-xl text-center">
                      <p className="font-ui text-xs italic text-gold-bright leading-relaxed">
                        {currentLang === 'en' 
                          ? '"History is the shining mirror of the past and the upright scale of the future; he who verifies its weight is saved from the illusion of the speculants."' 
                          : currentLang === 'darija' 
                          ? '"التاريخ هو المراية ديال الماضي، والميزان المقاد ديال المستقبل؛ اللي ضبط وزنو سلم من الكدوب والتبوريد د الغالطين."'
                          : '"إن التاريخ هو مرآة الماضي المضيئة، وميزان المستقبل القويم؛ فمن تيقن وزنه سلم من وهم المتوهمين."'}
                      </p>
                      <span className="block font-display text-[10px] text-muted-blue mt-2">
                        {currentLang === 'en' ? '— The Bureau of Balances & Verification' : '— ديوان التمحيص والتحقيق'}
                      </span>
                    </div>
                  </div>
                )}

                {/* 4. Settings Tab */}
                {activeTab === 'settings' && (
                  <div className="space-y-6 text-right">
                    {/* Model Selection - IMPORTANT for the user */}
                    <div className="space-y-2.5">
                      <div className={`flex justify-between items-center ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                        <label className={`font-display font-bold text-parchment text-[14px] block ${isRtl ? 'text-right' : 'text-left'}`}>
                          {t.modelLabel}
                        </label>
                        <button 
                          onClick={onRefreshModels}
                          disabled={loadingModels}
                          className="flex items-center gap-1.5 text-[10px] text-gold-bright hover:text-white transition-colors disabled:opacity-50"
                        >
                          <RefreshCcw size={10} className={loadingModels ? "animate-spin" : ""} />
                          <span>{loadingModels ? t.modelLoading : (currentLang === 'en' ? 'Update List' : 'تحديث القائمة')}</span>
                        </button>
                      </div>
                      <div className="grid grid-cols-1 gap-2 font-ui">
                        <select
                          value={settings.selectedModel}
                          onChange={(e) => onSettingsChange({ selectedModel: e.target.value })}
                          className={`w-full bg-bg-panel2 border border-border-panel rounded-xl px-4 py-3 text-parchment text-[13.5px] focus:outline-none focus:border-gold-bright focus:ring-1 focus:ring-gold-bright appearance-none cursor-pointer ${isRtl ? 'text-right' : 'text-left'}`}
                          dir={isRtl ? 'rtl' : 'ltr'}
                        >
                          {models.length > 0 ? (
                            models.map((m, idx) => {
                              const name = m.name.replace('models/', '');
                              const displayName = m.displayName || name;
                              const isResearch = name.includes('research') || name.includes('thinking');
                              return (
                                <option key={`${name}-${idx}`} value={name} className="bg-bg-panel text-parchment py-2">
                                  {isResearch ? `🔍 ${displayName}` : displayName}
                                </option>
                              );
                            })
                          ) : (
                            <option value={settings.selectedModel}>{settings.selectedModel}</option>
                          )}
                        </select>
                        <p className={`text-[10px] text-muted-blue/60 ${isRtl ? 'text-right' : 'text-left'}`}>
                          {currentLang === 'en' ? 'Models with 🔍 support deep historical research.' : 'النماذج التي تحتوي على 🔍 تدعم البحث التاريخي المعمق.'}
                        </p>
                      </div>
                    </div>

                    {/* Language Settings - TOP PRIORITY */}
                    <div className="space-y-2.5">
                      <label className={`font-display font-bold text-parchment text-[14px] block ${isRtl ? 'text-right' : 'text-left'}`}>
                        {t.languageLabel}
                      </label>
                      <div className="grid grid-cols-3 gap-2 font-ui">
                        {[
                          { id: 'ar', label: 'العربية الفصحى' },
                          { id: 'darija', label: 'الدارجة المغربية' },
                          { id: 'en', label: 'English (US)' }
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            onClick={() => onSettingsChange({ language: opt.id as any })}
                            className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                              settings.language === opt.id
                                ? 'bg-gold-bright/10 border-gold-bright text-gold-bright font-bold'
                                : 'bg-bg-panel2 border-border-panel text-muted-blue hover:text-parchment'
                            }`}
                          >
                            <span className="block text-[12.5px]">{opt.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* TTS Feature Toggle */}
                    <div className="p-4 bg-bg-panel2/50 border border-border-panel rounded-2xl space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${settings.autoPlaySpeech ? 'bg-gold-bright/20 text-gold-bright' : 'bg-muted-blue/10 text-muted-blue'}`}>
                            {settings.autoPlaySpeech ? <Volume2 size={18} /> : <VolumeX size={18} />}
                          </div>
                          <div>
                            <span className="font-display font-bold text-parchment text-[14px] block">{t.autoSpeechLabel}</span>
                            <span className="text-[10px] text-muted-blue block">
                              {currentLang === 'en' ? 'Narrate verdicts using AI voice' : 'تمكين القراءة الصوتية للحكم والنتائج'}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => onSettingsChange({ autoPlaySpeech: !settings.autoPlaySpeech })}
                          className={`relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none ${
                            settings.autoPlaySpeech ? 'bg-gold-bright' : 'bg-muted-blue/20'
                          }`}
                        >
                          <motion.div
                            animate={{ x: settings.autoPlaySpeech ? 22 : 2 }}
                            className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                          />
                        </button>
                      </div>

                      <div className="pt-2 border-t border-border-panel/40 flex justify-between items-center">
                        <span className="text-[12px] text-muted-blue">
                          {currentLang === 'en' ? 'Voice Persona & Model Engineering' : 'اختيار نموذج الصوت، نبرة الإلقاء، وشخصية المتحدث:'}
                        </span>
                        <button
                          onClick={() => setIsAudioModalOpen(true)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gold-bright/10 hover:bg-gold-bright/20 border border-gold-bright/30 text-gold-bright font-bold text-[12px] transition-all cursor-pointer"
                        >
                          <SlidersHorizontal size={14} />
                          <span>{currentLang === 'en' ? 'Configure Voices' : 'إعدادات الصوت المتقدمة'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Detail Level Setting */}
                    <div className="space-y-2.5">
                      <label className={`font-display font-bold text-parchment text-[14px] block ${isRtl ? 'text-right' : 'text-left'}`}>
                        {t.detailLevelLabel}
                      </label>
                      <div className="grid grid-cols-3 gap-2 font-ui">
                        {[
                          { id: 'brief', label: currentLang === 'en' ? 'Brief' : currentLang === 'darija' ? 'موجز وخفيف' : 'موجز وسريع', desc: currentLang === 'en' ? 'Focused answers' : currentLang === 'darija' ? 'هضرة خفيفة' : 'إجابة مركزة' },
                          { id: 'standard', label: currentLang === 'en' ? 'Balanced' : currentLang === 'darija' ? 'علمي متزن' : 'علمي متزن', desc: currentLang === 'en' ? 'Full coverage' : currentLang === 'darija' ? 'محيط بكلشي' : 'إحاطة شاملة' },
                          { id: 'academic', label: currentLang === 'en' ? 'Academic' : currentLang === 'darija' ? 'أكاديمي نقد متعمق' : 'أكاديمي نقد متعمق', desc: currentLang === 'en' ? 'Critical analysis' : currentLang === 'darija' ? 'نقد الأسانيد والمراجع' : 'نقد أسانيد ومصادر' }
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            onClick={() => onSettingsChange({ detailLevel: opt.id as any })}
                            className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                              settings.detailLevel === opt.id
                                ? 'bg-gold-bright/10 border-gold-bright text-gold-bright font-bold'
                                : 'bg-bg-panel2 border-border-panel text-muted-blue hover:text-parchment'
                            }`}
                          >
                            <span className="block text-[12.5px]">{opt.label}</span>
                            <span className="text-[9.5px] opacity-75 block mt-0.5">{opt.desc}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Nadim Tone Setting */}
                    <div className="space-y-2.5">
                      <label className={`font-display font-bold text-parchment text-[14px] block ${isRtl ? 'text-right' : 'text-left'}`}>
                        {t.nadimToneLabel}
                      </label>
                      <div className="grid grid-cols-2 gap-2 font-ui">
                        {[
                          { id: 'classical', label: t.toneClassical, desc: currentLang === 'en' ? 'Classical Arabic' : currentLang === 'darija' ? 'بلاغة وفصاحة عريقة' : 'بلاغة وفصاحة سلفية' },
                          { id: 'academic', label: t.toneAcademic, desc: currentLang === 'en' ? 'Scientific neutrality' : currentLang === 'darija' ? 'حياد علمي ونقد' : 'حياد علمي ونقد' },
                          { id: 'simplified', label: t.toneSimplified, desc: currentLang === 'en' ? 'Friendly & warm' : currentLang === 'darija' ? 'تواصل دافئ وسلس' : 'تواصل دافئ وسلس' },
                          { id: 'critical', label: t.toneCritical, desc: currentLang === 'en' ? 'Strict analysis' : currentLang === 'darija' ? 'نقد صارم' : 'نقد علمي صارم' },
                          { id: 'poetic', label: t.tonePoetic, desc: currentLang === 'en' ? 'Literary beauty' : currentLang === 'darija' ? 'بلاغة أدبية' : 'بلاغة أدبية راقية' },
                          { id: 'sage', label: t.toneSage, desc: currentLang === 'en' ? 'Reason & Wisdom' : currentLang === 'darija' ? 'حكمة وتبصر' : 'حكمة وتبصر' },
                          { id: 'chronicler', label: t.toneChronicler, desc: currentLang === 'en' ? 'Biographies' : currentLang === 'darija' ? 'تفاصيل السير' : 'تفاصيل السير الدقيقة' }
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            onClick={() => onSettingsChange({ nadimTone: opt.id as any })}
                            className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col justify-center items-center gap-0.5 ${
                              settings.nadimTone === opt.id
                                ? 'bg-gold-bright/10 border-gold-bright text-gold-bright font-bold'
                                : 'bg-bg-panel2 border-border-panel text-muted-blue hover:text-parchment'
                            }`}
                          >
                            <span className="block text-[12px] leading-tight">{opt.label}</span>
                            <span className="text-[8.5px] opacity-75 block font-normal">{opt.desc}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Auto-Speech options */}
                    <div className="space-y-3 pt-2">
                      <h4 className={`font-display font-bold text-parchment text-[14px] block ${isRtl ? 'text-right' : 'text-left'}`}>
                        {t.autoSpeechLabel}
                      </h4>
                      <div className={`flex items-center justify-between p-3.5 bg-bg-panel2 border border-border-panel rounded-xl ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                        <div className={isRtl ? 'text-right' : 'text-left'}>
                          <span className="font-ui text-[13px] font-semibold text-parchment block">
                            {currentLang === 'en' ? 'Auto-Play Narration (TTS)' : 'تلاوة النتيجة تلقائياً (TTS)'}
                          </span>
                          <span className="font-ui text-[10.5px] text-muted-blue block">
                            {currentLang === 'en' ? 'Play narration automatically as soon as the result is ready.' : currentLang === 'darija' ? 'خدم النطق الصوتي ديريكتومون غير تسالي المخطوطة كاملة.' : 'تشغيل ميزة النطق الصوتي التلقائي فور استلام المخطوطة بالكامل.'}
                          </span>
                        </div>
                        <button
                          onClick={() => onSettingsChange({ autoPlaySpeech: !settings.autoPlaySpeech })}
                          className={`p-2 rounded-xl transition-all shrink-0 ${
                            settings.autoPlaySpeech 
                              ? 'bg-[#059669]/10 text-[#059669] border border-[#059669]/20' 
                              : 'bg-bg-panel text-muted-blue border border-border-panel'
                          }`}
                        >
                          {settings.autoPlaySpeech ? <Volume2 size={20} /> : <VolumeX size={20} />}
                        </button>
                      </div>
                    </div>

                    {/* Backup & Import data */}
                    <div className="space-y-3 pt-2 text-right">
                      <h4 className={`font-display font-bold text-parchment text-[14px] block ${isRtl ? 'text-right' : 'text-left'}`}>
                        {currentLang === 'en' ? 'Backup & Data Management' : 'النسخ الاحتياطي وإدارة البيانات'}
                      </h4>
                      <div className="grid grid-cols-2 gap-2 font-ui">
                        <button
                          onClick={handleExport}
                          className="flex items-center justify-center gap-2 p-3 bg-bg-panel2 border border-border-panel rounded-xl text-[12.5px] text-parchment hover:border-gold-bright transition-all cursor-pointer"
                        >
                          <Download size={14} />
                          <span>{currentLang === 'en' ? 'Export Archive' : 'تصدير أرشيف الموازنات'}</span>
                        </button>
                        
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="flex items-center justify-center gap-2 p-3 bg-bg-panel2 border border-border-panel rounded-xl text-[12.5px] text-parchment hover:border-gold-bright transition-all cursor-pointer"
                        >
                          <Upload size={14} />
                          <span>{currentLang === 'en' ? 'Import Backup' : 'استيراد نسخة محفوظة'}</span>
                        </button>
                        
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleImport}
                          accept=".json"
                          className="hidden"
                        />
                      </div>
                      
                      {copiedSetting && (
                        <div className="text-center font-ui text-[12px] text-[#059669] font-bold bg-[#059669]/10 p-2 rounded-lg">
                          {currentLang === 'en' ? 'All settings and backup imported successfully!' : 'تم استيراد كافة البيانات والضبط بنجاح!'}
                        </div>
                      )}
                    </div>

                    {/* Destructive Actions */}
                    <div className="border-t border-border-panel pt-4">
                      <button
                        onClick={() => {
                          const confMsg = currentLang === 'en' 
                            ? "Warning! This will permanently erase all local records, bookmarks, histories, and settings. Are you sure?" 
                            : "تحذير! سيؤدي هذا لتصفير وإلغاء كل البيانات المخزنة محلياً، بما في ذلك السجلات والمحفوظات والمحادثات واسترجاع الضبط المبدئي. هل توافق؟";
                          if (confirm(confMsg)) {
                            onClearAllData();
                            onClose();
                          }
                        }}
                        className="font-ui w-full flex items-center justify-center gap-2 p-3 bg-rubric/10 border border-rubric/20 text-rubric text-[13px] rounded-xl hover:bg-rubric/20 transition-all font-bold cursor-pointer"
                      >
                        <Trash2 size={15} />
                        <span>{t.clearData}</span>
                      </button>
                    </div>
                  </div>
                )}

              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Audio Settings Modal */}
      <AudioSettingsModal
        isOpen={isAudioModalOpen}
        onClose={() => setIsAudioModalOpen(false)}
        settings={settings}
        onSettingsChange={onSettingsChange}
      />
    </>
  );
}
