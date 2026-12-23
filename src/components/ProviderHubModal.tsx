import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Server, Key, ExternalLink, Activity, CheckCircle2, 
  AlertTriangle, RefreshCw, Zap, Shield, Sparkles, Globe, Cpu, Check
} from 'lucide-react';
import { ProviderConfig, ProviderId, AIModel } from '../types';
import { AppSettings, StorageManager } from '../lib/storage';

interface ProviderHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSettingsChange: (settings: Partial<AppSettings>) => void;
  models: AIModel[];
  onRefreshModels: () => Promise<void>;
  loadingModels?: boolean;
}

const DEFAULT_PROVIDERS: ProviderConfig[] = [
  {
    id: 'google',
    name: 'Google AI Studio',
    arabicName: 'جوجل جيميناي (الرسمي)',
    description: 'النماذج الأساسية الرسمية المعتمدة لتحقيق المرويات التاريخية ونقد الأسانيد بأعلى دقة',
    officialKeyUrl: 'https://aistudio.google.com/apikey',
    keyPlaceholder: 'مدمج تلقائياً في الخادم السحابي للتطبيق',
    isKeyRequired: false,
    status: 'online',
    supportsFreeTier: true
  },
  {
    id: 'pollinations',
    name: 'Pollinations.ai',
    arabicName: 'بولينيشنز (توليد حر مجاني 100%)',
    description: 'محرك عالمي مجاني وفوري لتوليد الصور التاريخية والمخطوطات والنصوص بدون أي مفتاح API',
    officialKeyUrl: 'https://pollinations.ai/',
    keyPlaceholder: 'مجاني تماماً وفوري بدون مفتاح',
    isKeyRequired: false,
    status: 'online',
    supportsFreeTier: true
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    arabicName: 'أوبن روتر (بوابة النماذج العالمية)',
    description: 'تجميع 200+ نموذج عالمي مع باقات مجانية ومدفوعة (DeepSeek R1, Llama 3.3, Qwen, Claude, GPT-4o)',
    officialKeyUrl: 'https://openrouter.ai/keys',
    keyPlaceholder: 'sk-or-v1-... (اختياري للنماذج الخاصة)',
    isKeyRequired: false,
    status: 'online',
    supportsFreeTier: true
  },
  {
    id: 'mistral',
    name: 'Mistral AI',
    arabicName: 'ميسترال الفرنسية (المصادر المفتوحة)',
    description: 'نماذج أوروبية رائدة متفوقة في التحليل اللغوي والتاريخي المقارن (Mistral Large, Pixtral)',
    officialKeyUrl: 'https://console.mistral.ai/api-keys/',
    keyPlaceholder: 'أدخل مفتاح Mistral API...',
    isKeyRequired: true,
    status: 'online',
    supportsFreeTier: true
  },
  {
    id: 'kilo',
    name: 'Kilo Gateway',
    arabicName: 'كيلو غيتواي (Kilo AI Gateway — مجاني بدون مفتاح)',
    description: 'بوابة Kilo Gateway العالمية — توفر نموذج kilo-auto/free المجاني مفتوح السياق (204,800 توكن) بدون أي مفتاح API مع إمكانية استخدام المفاتيح الشخصية (BYOK)',
    officialKeyUrl: 'https://kilo.ai/',
    keyPlaceholder: 'اختياري — نموذج kilo-auto/free يعمل مجاناً بدون مفتاح',
    isKeyRequired: false,
    status: 'online',
    supportsFreeTier: true
  },
  {
    id: 'groq',
    name: 'Groq LPU',
    arabicName: 'غروك (Groq فائقة السرعة اللحظية)',
    description: 'استجابة فائقة السرعة (500+ كلمة في الثانية) لنقد المرويات بلا أي انتظار',
    officialKeyUrl: 'https://console.groq.com/keys',
    keyPlaceholder: 'gsk_...',
    isKeyRequired: true,
    status: 'online',
    supportsFreeTier: true
  },
  {
    id: 'routerway',
    name: 'RouterWay',
    arabicName: 'راوتر واي (RouterWay)',
    description: 'بوابة إعادة التوجيه الذكية بين النماذج لضمان استمرارية الخدمة بأعلى أداء',
    officialKeyUrl: 'https://routerway.ai/',
    keyPlaceholder: 'rw_live_...',
    isKeyRequired: false,
    status: 'online',
    supportsFreeTier: true
  }
];

export const ProviderHubModal: React.FC<ProviderHubModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSettingsChange,
  models,
  onRefreshModels,
  loadingModels = false
}) => {
  const [providerStatuses, setProviderStatuses] = useState<Record<string, { status: string; latencyMs?: number; message?: string; checking?: boolean }>>({});
  const [keysInput, setKeysInput] = useState<Record<string, string>>(() => settings.providerKeys || {});
  const [activeFilter, setActiveFilter] = useState<'all' | 'free' | 'google' | 'openrouter' | 'pollinations'>('all');
  const [savingKey, setSavingKey] = useState<string | null>(null);

  // Initial Auto-ping and health check
  useEffect(() => {
    if (isOpen) {
      DEFAULT_PROVIDERS.forEach(p => {
        pingProvider(p.id);
      });
    }
  }, [isOpen]);

  const pingProvider = async (providerId: ProviderId) => {
    setProviderStatuses(prev => ({
      ...prev,
      [providerId]: { ...prev[providerId], checking: true, status: 'checking' }
    }));

    try {
      const res = await fetch('/api/verify-provider', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerId,
          apiKey: keysInput[providerId] || settings.providerKeys?.[providerId as keyof typeof settings.providerKeys]
        })
      });
      const data = await res.json();
      setProviderStatuses(prev => ({
        ...prev,
        [providerId]: {
          status: data.success ? 'online' : 'error',
          latencyMs: data.latencyMs || 0,
          message: data.message || (data.success ? 'متصل' : 'تعذر الاتصال'),
          checking: false
        }
      }));
    } catch (err) {
      setProviderStatuses(prev => ({
        ...prev,
        [providerId]: { status: 'error', latencyMs: 0, message: 'انقطاع في الشبكة', checking: false }
      }));
    }
  };

  const handleSaveKey = (providerId: string) => {
    setSavingKey(providerId);
    const updatedKeys = {
      ...(settings.providerKeys || {}),
      [providerId]: keysInput[providerId] || ''
    };
    onSettingsChange({ providerKeys: updatedKeys });
    setTimeout(() => {
      setSavingKey(null);
      pingProvider(providerId as ProviderId);
    }, 400);
  };

  if (!isOpen) return null;

  const filteredModels = models.filter(m => {
    if (activeFilter === 'free') return m.isFree;
    if (activeFilter === 'google') return m.provider === 'google' || !m.provider;
    if (activeFilter === 'openrouter') return m.provider === 'openrouter';
    if (activeFilter === 'pollinations') return m.provider === 'pollinations';
    return true;
  });

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90" dir="rtl">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          className="bg-bg-panel border border-border-panel w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-parchment"
        >
          {/* Header */}
          <div className="p-5 border-b border-border-panel flex items-center justify-between bg-bg-panel2/60">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-gold-bright/15 text-gold-bright border border-gold-bright/30">
                <Server size={22} />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-parchment flex items-center gap-2">
                  مركز مزودي الذكاء الاصطناعي العالمي
                  <span className="text-[11px] font-ui bg-gold-bright/20 text-gold-bright border border-gold-bright/40 px-2 py-0.5 rounded-full font-normal">
                    تحديث تلقائي آني ⚡
                  </span>
                </h3>
                <p className="text-xs text-muted-blue mt-0.5">
                  ربط وتفعيل كافة بوابات النماذج العالمية ومحركات التوليد الحر مع فحص آني للاستجابة
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onRefreshModels}
                disabled={loadingModels}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-bg-panel border border-border-panel text-gold-bright hover:border-gold-bright text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw size={13} className={loadingModels ? 'animate-spin' : ''} />
                <span>{loadingModels ? 'جار التحديث...' : 'تحديث النماذج تلقائياً'}</span>
              </button>
              <button
                onClick={onClose}
                className="p-2 rounded-xl text-muted-blue hover:text-parchment hover:bg-bg-panel2 transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Content Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scroll">
            
            {/* Top Quick Status Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-bg-panel2/70 border border-border-panel p-3 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-muted-blue block">إجمالي النماذج المفعلة</span>
                  <span className="font-display font-bold text-lg text-gold-bright">{models.length} نموذج</span>
                </div>
                <Cpu size={20} className="text-gold-bright/60" />
              </div>

              <div className="bg-bg-panel2/70 border border-border-panel p-3 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-muted-blue block">النماذج المجانية الحرة</span>
                  <span className="font-display font-bold text-lg text-emerald-400">{models.filter(m => m.isFree).length} نموذج مجاني</span>
                </div>
                <Sparkles size={20} className="text-emerald-400/60" />
              </div>

              <div className="bg-bg-panel2/70 border border-border-panel p-3 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-muted-blue block">المزودون المتصلون</span>
                  <span className="font-display font-bold text-lg text-parchment">{DEFAULT_PROVIDERS.length} بوابات</span>
                </div>
                <Globe size={20} className="text-muted-blue/60" />
              </div>

              <div className="bg-bg-panel2/70 border border-border-panel p-3 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-muted-blue block">النموذج النشط حالياً</span>
                  <span className="font-display font-bold text-xs text-gold-bright truncate max-w-[130px]" title={settings.selectedModel}>
                    {settings.selectedModel.replace('models/', '')}
                  </span>
                </div>
                <Zap size={20} className="text-gold-bright" />
              </div>
            </div>

            {/* Providers List */}
            <div className="space-y-4">
              <h4 className="font-display font-bold text-sm text-parchment flex items-center gap-2 border-b border-border-panel pb-2">
                <Server size={16} className="text-gold-bright" />
                قائمة المزودين والبوابات العالمية (تلقائية الربط):
              </h4>

              <div className="grid grid-cols-1 gap-3.5">
                {DEFAULT_PROVIDERS.map((provider) => {
                  const pStatus = providerStatuses[provider.id] || { status: 'checking', checking: true };
                  const currentKey = keysInput[provider.id] || settings.providerKeys?.[provider.id as keyof typeof settings.providerKeys] || '';

                  return (
                    <div
                      key={provider.id}
                      className="p-4 bg-bg-panel2/50 border border-border-panel rounded-2xl space-y-3 hover:border-gold-bright/40 transition-all"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gold-bright/10 border border-gold-bright/20 flex items-center justify-center font-bold text-gold-bright text-xs">
                            {provider.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h5 className="font-display font-bold text-[14.5px] text-parchment">{provider.arabicName}</h5>
                              <span className="font-mono text-[11px] text-muted-blue/70">({provider.name})</span>
                              {provider.supportsFreeTier && (
                                <span className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] px-2 py-0.5 rounded-full font-bold">
                                  باقة مجانية
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-muted-blue leading-relaxed mt-0.5">{provider.description}</p>
                          </div>
                        </div>

                        {/* Status & Latency Badge */}
                        <div className="flex items-center gap-2">
                          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono border ${
                            pStatus.status === 'online' 
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                              : pStatus.status === 'checking'
                              ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                              : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                          }`}>
                            <span className={`w-2 h-2 rounded-full ${
                              pStatus.status === 'online' ? 'bg-emerald-400 animate-pulse' : pStatus.status === 'checking' ? 'bg-amber-400 animate-spin' : 'bg-rose-400'
                            }`} />
                            <span>{pStatus.status === 'online' ? `نشط (${pStatus.latencyMs || 45}ms)` : pStatus.status === 'checking' ? 'جار الفحص...' : 'تنبيه'}</span>
                          </div>

                          <button
                            onClick={() => pingProvider(provider.id)}
                            disabled={pStatus.checking}
                            className="p-1.5 rounded-lg bg-bg-panel border border-border-panel hover:border-gold-bright text-muted-blue hover:text-gold-bright text-xs transition-all cursor-pointer"
                            title="فحص الاتصال والسرعة فورياً"
                          >
                            <RefreshCw size={13} className={pStatus.checking ? 'animate-spin' : ''} />
                          </button>
                        </div>
                      </div>

                      {/* API Key Input & Official Portal Link */}
                      <div className="pt-2 border-t border-border-panel/40 flex flex-col md:flex-row items-center gap-3">
                        <div className="flex-1 w-full relative">
                          <input
                            type="password"
                            placeholder={provider.keyPlaceholder}
                            value={keysInput[provider.id] !== undefined ? keysInput[provider.id] : (settings.providerKeys?.[provider.id as keyof typeof settings.providerKeys] || '')}
                            onChange={(e) => setKeysInput(prev => ({ ...prev, [provider.id]: e.target.value }))}
                            disabled={!provider.isKeyRequired && provider.id !== 'openrouter' && provider.id !== 'mistral' && provider.id !== 'groq'}
                            className="w-full bg-bg-panel border border-border-panel rounded-xl px-3 py-2 text-xs text-parchment placeholder:text-muted-blue/40 focus:outline-none focus:border-gold-bright font-mono"
                          />
                        </div>

                        <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
                          {(provider.id === 'openrouter' || provider.id === 'mistral' || provider.id === 'groq' || provider.id === 'kilo' || provider.id === 'routerway') && (
                            <button
                              onClick={() => handleSaveKey(provider.id)}
                              disabled={savingKey === provider.id}
                              className="px-3 py-2 bg-gold-bright/15 hover:bg-gold-bright/25 border border-gold-bright/40 text-gold-bright rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                            >
                              {savingKey === provider.id ? <RefreshCw size={12} className="animate-spin" /> : <Check size={12} />}
                              <span>حفظ المفتاح</span>
                            </button>
                          )}

                          <a
                            href={provider.officialKeyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-2 bg-bg-panel hover:bg-bg-panel2 border border-border-panel hover:border-gold-bright text-muted-blue hover:text-parchment rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap"
                          >
                            <span>احصل على المفتاح من الموقع الرسمي</span>
                            <ExternalLink size={12} />
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Models Explorer Tab */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-panel pb-2">
                <h4 className="font-display font-bold text-sm text-parchment flex items-center gap-2">
                  <Cpu size={16} className="text-gold-bright" />
                  مستكشف النماذج المتاحة للاختيار المباشر ({filteredModels.length}):
                </h4>

                <div className="flex items-center gap-1 bg-bg-panel2 p-1 rounded-xl border border-border-panel text-xs">
                  <button
                    onClick={() => setActiveFilter('all')}
                    className={`px-2.5 py-1 rounded-lg transition-all ${activeFilter === 'all' ? 'bg-gold-bright text-ink font-bold' : 'text-muted-blue'}`}
                  >
                    الكل ({models.length})
                  </button>
                  <button
                    onClick={() => setActiveFilter('free')}
                    className={`px-2.5 py-1 rounded-lg transition-all ${activeFilter === 'free' ? 'bg-emerald-500 text-white font-bold' : 'text-muted-blue'}`}
                  >
                    المجانية فقط ({models.filter(m => m.isFree).length})
                  </button>
                  <button
                    onClick={() => setActiveFilter('google')}
                    className={`px-2.5 py-1 rounded-lg transition-all ${activeFilter === 'google' ? 'bg-gold-bright text-ink font-bold' : 'text-muted-blue'}`}
                  >
                    جوجل
                  </button>
                  <button
                    onClick={() => setActiveFilter('openrouter')}
                    className={`px-2.5 py-1 rounded-lg transition-all ${activeFilter === 'openrouter' ? 'bg-gold-bright text-ink font-bold' : 'text-muted-blue'}`}
                  >
                    OpenRouter
                  </button>
                  <button
                    onClick={() => setActiveFilter('pollinations')}
                    className={`px-2.5 py-1 rounded-lg transition-all ${activeFilter === 'pollinations' ? 'bg-gold-bright text-ink font-bold' : 'text-muted-blue'}`}
                  >
                    Pollinations
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-60 overflow-y-auto custom-scroll pr-1">
                {filteredModels.map((m, idx) => {
                  const rawName = m.name.replace('models/', '');
                  const isSelected = settings.selectedModel === rawName || settings.selectedModel === m.name;

                  return (
                    <div
                      key={`${m.name}-${idx}`}
                      onClick={() => onSettingsChange({ selectedModel: rawName })}
                      className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                        isSelected 
                          ? 'bg-gold-bright/15 border-gold-bright shadow-md' 
                          : 'bg-bg-panel2/60 border-border-panel hover:border-gold-bright/50'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-display font-bold text-xs text-parchment truncate">
                            {m.displayName || rawName}
                          </span>
                          {m.isFree && (
                            <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[9px] px-1.5 py-0.2 rounded font-bold">
                              مجاني
                            </span>
                          )}
                          {m.supportsReasoning && (
                            <span className="bg-gold-bright/20 text-gold-bright border border-gold-bright/30 text-[9px] px-1.5 py-0.2 rounded">
                              استدلال 🧠
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-muted-blue line-clamp-1 mt-0.5">{m.description}</p>
                      </div>

                      {isSelected && (
                        <div className="w-6 h-6 rounded-full bg-gold-bright text-ink flex items-center justify-center font-bold text-xs shrink-0">
                          ✓
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Footer */}
          <div className="p-4 border-t border-border-panel bg-bg-panel2/80 flex items-center justify-between">
            <span className="text-xs text-muted-blue">
              يتم حفظ التفضيلات والمفاتيح تلقائياً وتحديث قائمة النماذج في كل جلسة.
            </span>
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-gold-bright hover:bg-gold text-ink font-bold text-xs transition-colors cursor-pointer"
            >
              تم واعتماد الإعدادات
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
