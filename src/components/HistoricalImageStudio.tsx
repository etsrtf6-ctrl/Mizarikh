import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Image as ImageIcon, Sparkles, Search, Download, Copy, Check, 
  ExternalLink, Layers, RefreshCw, Wand2, BookOpen, Compass, Eye
} from 'lucide-react';
import { HistoricalImage } from '../types';

interface HistoricalImageStudioProps {
  isOpen: boolean;
  onClose: () => void;
  initialTopic?: string;
  onSelectImage?: (image: HistoricalImage) => void;
}

export const HistoricalImageStudio: React.FC<HistoricalImageStudioProps> = ({
  isOpen,
  onClose,
  initialTopic = '',
  onSelectImage
}) => {
  const [activeTab, setActiveTab] = useState<'pollinations' | 'web_search'>('pollinations');
  const [topic, setTopic] = useState(initialTopic);
  const [style, setStyle] = useState<'manuscript' | 'miniature' | 'archaeological' | 'oil_painting' | 'cinematic' | 'calligraphy'>('manuscript');
  const [aspectRatio, setAspectRatio] = useState<'square' | 'wide' | 'doc'>('wide');
  const [loading, setLoading] = useState(false);
  const [generatedResult, setGeneratedResult] = useState<any>(null);
  const [historyGenerated, setHistoryGenerated] = useState<any[]>([]);
  const [copied, setCopied] = useState(false);

  // Web search state
  const [webQuery, setWebQuery] = useState(initialTopic || 'مخطوط إسلامي أندلسي');
  const [webImages, setWebImages] = useState<HistoricalImage[]>([]);
  const [loadingWeb, setLoadingWeb] = useState(false);

  useEffect(() => {
    if (initialTopic) {
      setTopic(initialTopic);
      setWebQuery(initialTopic);
    }
  }, [initialTopic]);

  useEffect(() => {
    if (isOpen && activeTab === 'web_search' && webImages.length === 0) {
      handleSearchWeb();
    }
  }, [isOpen, activeTab]);

  const handleGeneratePollinations = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setGeneratedResult(null);

    let width = 1024;
    let height = 1024;
    if (aspectRatio === 'wide') {
      width = 1280;
      height = 720;
    } else if (aspectRatio === 'doc') {
      width = 896;
      height = 1152;
    }

    try {
      const res = await fetch('/api/generate-image-pollinations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          style,
          width,
          height
        })
      });

      if (!res.ok) throw new Error('فشل التوليد');
      const data = await res.json();
      if (data.success && data.imageUrl) {
        setGeneratedResult(data);
        setHistoryGenerated(prev => [data, ...prev.slice(0, 8)]);
      }
    } catch (err) {
      console.error("Pollinations generation error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchWeb = async (customQ?: string) => {
    const q = customQ || webQuery;
    if (!q.trim()) return;
    setLoadingWeb(true);
    try {
      const res = await fetch('/api/search-web-images', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q, limit: 12 })
      });
      const data = await res.json();
      if (data.images) {
        setWebImages(data.images);
      }
    } catch (err) {
      console.error("Web search error:", err);
    } finally {
      setLoadingWeb(false);
    }
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md" dir="rtl">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-bg-panel border border-border-panel w-full max-w-5xl max-h-[92vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-parchment"
        >
          {/* Header */}
          <div className="p-4 border-b border-border-panel flex items-center justify-between bg-bg-panel2/70">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gold-bright/15 text-gold-bright border border-gold-bright/30">
                <Wand2 size={22} />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-parchment flex items-center gap-2">
                  محترف الرسوم والمخطوطات التاريخية
                  <span className="text-[10.5px] font-ui bg-gold-bright/20 text-gold-bright border border-gold-bright/40 px-2 py-0.5 rounded-full font-bold">
                    Pollinations AI + ويكيميديا الأرشيفية
                  </span>
                </h3>
                <p className="text-xs text-muted-blue">
                  توليد صور ومخطوطات تاريخية ذكية مجاناً + جلب وثائق ومسكوكات حقيقية من الويب للشرائح والوثائق
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex bg-bg-panel p-1 rounded-xl border border-border-panel text-xs">
                <button
                  onClick={() => setActiveTab('pollinations')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                    activeTab === 'pollinations' ? 'bg-gold-bright text-ink' : 'text-muted-blue hover:text-parchment'
                  }`}
                >
                  توليد بالذكاء (Pollinations) ✨
                </button>
                <button
                  onClick={() => setActiveTab('web_search')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                    activeTab === 'web_search' ? 'bg-gold-bright text-ink' : 'text-muted-blue hover:text-parchment'
                  }`}
                >
                  مستكشف الأرشيف والويب 🌐
                </button>
              </div>

              <button
                onClick={onClose}
                className="p-2 rounded-xl text-muted-blue hover:text-parchment hover:bg-bg-panel2 transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scroll">
            {activeTab === 'pollinations' && (
              <div className="space-y-6">
                {/* Generation Control Panel */}
                <div className="p-5 bg-bg-panel2/60 border border-border-panel rounded-2xl space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-parchment font-display">
                      موضوع الصورة أو الواقعة التاريخية المراد استنباطها:
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="مثال: معركة حطين، مكتبة بيت الحكمة ببغداد، ديوان الرسائل الأندلسي..."
                        className="flex-1 bg-bg-panel border border-border-panel rounded-xl px-4 py-2.5 text-xs text-parchment placeholder:text-muted-blue/40 focus:outline-none focus:border-gold-bright"
                      />
                      <button
                        onClick={handleGeneratePollinations}
                        disabled={loading || !topic.trim()}
                        className="px-5 py-2.5 rounded-xl bg-gold-bright hover:bg-gold text-ink font-bold text-xs flex items-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer shadow-md"
                      >
                        {loading ? <RefreshCw size={14} className="animate-spin" /> : <Sparkles size={14} />}
                        <span>{loading ? 'جار الاستنباط والتوليد...' : 'توليد الصورة مجاناً ⚡'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Style Selectors */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                    {[
                      { id: 'manuscript', label: 'مخطوط مذهب', hint: 'تذهيب وزخارف كوفية' },
                      { id: 'miniature', label: 'منمنمة إسلامية', hint: 'مدرسة بغداد وفارس' },
                      { id: 'archaeological', label: 'كشف أثري ومسكوكات', hint: 'نقوش حجرية وعملات' },
                      { id: 'oil_painting', label: 'لوحة زيتية استشراقية', hint: 'إضاءة درامية ورداء كلاسيكي' },
                      { id: 'cinematic', label: 'مشهد سينمائي ملحمي', hint: 'عمارة تاريخية واقعية' },
                      { id: 'calligraphy', label: 'ختم سلطاني ملكي', hint: 'طغراء وهندسة نجمية' }
                    ].map((s) => (
                      <button
                        key={s.id}
                        onClick={() => setStyle(s.id as any)}
                        className={`p-2.5 rounded-xl border text-right transition-all cursor-pointer ${
                          style === s.id
                            ? 'bg-gold-bright/15 border-gold-bright text-gold-bright'
                            : 'bg-bg-panel border-border-panel text-muted-blue hover:text-parchment'
                        }`}
                      >
                        <span className="block font-display font-bold text-xs">{s.label}</span>
                        <span className="block text-[10px] opacity-70 mt-0.5">{s.hint}</span>
                      </button>
                    ))}
                  </div>

                  {/* Dimensions & Ratio */}
                  <div className="flex items-center justify-between border-t border-border-panel/40 pt-3">
                    <span className="text-xs text-muted-blue">أبعاد الصورة والنسبة:</span>
                    <div className="flex gap-2">
                      {[
                        { id: 'wide', label: 'عريض للشرائح (16:9)' },
                        { id: 'square', label: 'مربع (1:1)' },
                        { id: 'doc', label: 'وثائقي رأسي (A4)' }
                      ].map((r) => (
                        <button
                          key={r.id}
                          onClick={() => setAspectRatio(r.id as any)}
                          className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                            aspectRatio === r.id
                              ? 'bg-gold-bright/20 border border-gold-bright text-gold-bright'
                              : 'bg-bg-panel border border-border-panel text-muted-blue'
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Generated Result Showcase */}
                {generatedResult && (
                  <div className="p-5 bg-bg-panel2/80 border border-gold-bright/40 rounded-2xl space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-display font-bold text-sm text-gold-bright flex items-center gap-1.5">
                        <Sparkles size={16} />
                        الصورة التاريخية المولدة:
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleCopyUrl(generatedResult.imageUrl)}
                          className="px-3 py-1.5 rounded-xl bg-bg-panel border border-border-panel hover:border-gold-bright text-xs text-muted-blue hover:text-gold-bright flex items-center gap-1 transition-all"
                        >
                          {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                          <span>{copied ? 'تم نسخ الرابط' : 'نسخ رابط الصورة'}</span>
                        </button>

                        {onSelectImage && (
                          <button
                            onClick={() => {
                              onSelectImage({
                                id: `gen-${Date.now()}`,
                                url: generatedResult.imageUrl,
                                title: topic,
                                source: 'توليد ذكي عبر Pollinations AI',
                                isGenerated: true,
                                promptUsed: generatedResult.promptUsed
                              });
                              onClose();
                            }}
                            className="px-4 py-1.5 rounded-xl bg-gold-bright hover:bg-gold text-ink font-bold text-xs transition-colors flex items-center gap-1"
                          >
                            <Layers size={13} />
                            <span>إدراج في الشرائح/الوثيقة</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="relative rounded-xl overflow-hidden border border-border-panel/80 bg-black max-h-[450px] flex items-center justify-center">
                      <img
                        src={generatedResult.imageUrl}
                        alt={topic}
                        className="w-full h-auto max-h-[450px] object-contain"
                        loading="lazy"
                      />
                    </div>

                    <div className="p-3 bg-bg-panel rounded-xl border border-border-panel/50 text-[11px] text-muted-blue font-mono space-y-1">
                      <span className="text-gold-bright font-bold font-ui block">الوصف البصري الإنجليزي المستنبط تلقائياً:</span>
                      <p className="leading-relaxed select-text" dir="ltr">{generatedResult.promptUsed}</p>
                    </div>
                  </div>
                )}

                {/* History Gallery */}
                {historyGenerated.length > 1 && (
                  <div className="space-y-2 pt-2">
                    <h5 className="font-display font-bold text-xs text-parchment">توليدات الجلسة السابقة:</h5>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {historyGenerated.map((item, idx) => (
                        <div
                          key={idx}
                          onClick={() => setGeneratedResult(item)}
                          className="group relative rounded-xl overflow-hidden border border-border-panel hover:border-gold-bright aspect-video cursor-pointer"
                        >
                          <img src={item.thumbUrl || item.imageUrl} alt="" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs font-bold text-gold-bright">
                            عرض
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Web Search Tab */}
            {activeTab === 'web_search' && (
              <div className="space-y-6">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search size={16} className="absolute right-3 top-3 text-muted-blue" />
                    <input
                      type="text"
                      value={webQuery}
                      onChange={(e) => setWebQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSearchWeb()}
                      placeholder="ابحث في الأرشيف العالمي: خريطة الإدريسي، جامع قرطبة، دينار أموي..."
                      className="w-full bg-bg-panel2 border border-border-panel rounded-xl pr-10 pl-4 py-2.5 text-xs text-parchment focus:outline-none focus:border-gold-bright"
                    />
                  </div>
                  <button
                    onClick={() => handleSearchWeb()}
                    disabled={loadingWeb}
                    className="px-5 py-2.5 rounded-xl bg-gold-bright hover:bg-gold text-ink font-bold text-xs flex items-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {loadingWeb ? <RefreshCw size={14} className="animate-spin" /> : <Search size={14} />}
                    <span>بحث في الأرشيف</span>
                  </button>
                </div>

                {/* Quick categories */}
                <div className="flex flex-wrap gap-2">
                  {['مخطوطات أندلسية', 'خرائط العالم التاريخية', 'منمنمات مدرسة بغداد', 'مسكوكات وعملات إسلامية', 'العمارة الفاطمية والأموية'].map((tag) => (
                    <button
                      key={tag}
                      onClick={() => {
                        setWebQuery(tag);
                        handleSearchWeb(tag);
                      }}
                      className="px-3 py-1 bg-bg-panel2 hover:bg-bg-panel border border-border-panel hover:border-gold-bright rounded-full text-xs text-muted-blue hover:text-gold-bright transition-all"
                    >
                      {tag}
                    </button>
                  ))}
                </div>

                {/* Results Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {webImages.map((img) => (
                    <div
                      key={img.id}
                      className="group bg-bg-panel2/60 border border-border-panel hover:border-gold-bright rounded-2xl overflow-hidden flex flex-col transition-all"
                    >
                      <div className="relative aspect-video bg-black overflow-hidden">
                        <img
                          src={img.thumbUrl || img.url}
                          alt={img.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                        <span className="absolute top-2 right-2 bg-black/70 backdrop-blur-md text-[10px] text-gold-bright px-2 py-0.5 rounded-full border border-gold-bright/30">
                          {img.source.includes('ويكيميديا') ? 'ويكيميديا كومنز' : 'أرشيف موثق'}
                        </span>
                      </div>

                      <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2">
                        <div>
                          <h5 className="font-display font-bold text-xs text-parchment line-clamp-1">{img.title}</h5>
                          <p className="text-[11px] text-muted-blue line-clamp-2 mt-0.5">{img.description}</p>
                        </div>

                        <div className="pt-2 border-t border-border-panel/40 flex items-center justify-between">
                          <span className="text-[10px] text-muted-blue/60 truncate max-w-[120px]">{img.source}</span>

                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => handleCopyUrl(img.url)}
                              className="p-1.5 rounded-lg bg-bg-panel hover:bg-bg-panel2 text-muted-blue hover:text-gold-bright text-xs"
                              title="نسخ الرابط"
                            >
                              <Copy size={12} />
                            </button>

                            {onSelectImage && (
                              <button
                                onClick={() => {
                                  onSelectImage(img);
                                  onClose();
                                }}
                                className="px-2.5 py-1 rounded-lg bg-gold-bright hover:bg-gold text-ink font-bold text-[11px] transition-colors"
                              >
                                إدراج
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
