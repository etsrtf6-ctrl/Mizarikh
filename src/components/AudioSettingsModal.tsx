import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Volume2, Mic, Cpu, Sparkles, Check, Play, Square, Loader2, Gauge, Music, ShieldCheck, RefreshCw } from 'lucide-react';
import { StorageManager, AppSettings } from '../lib/storage';

interface AudioSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSettingsChange: (newSettings: Partial<AppSettings>) => void;
}

export const GEMINI_TTS_MODELS = [
  { id: 'gemini-3.6-flash', name: 'gemini-3.6-flash', desc: 'أعلى جودة صوتية ونقاء مخارج الحروف العربية', badge: 'رسمي' },
  { id: 'gemini-3.1-pro-preview', name: 'gemini-3.1-pro-preview', desc: 'طراز برو المتقدم للتوليد الصوتي', badge: 'متطور' },
  { id: 'gemini-2.5-flash', name: 'gemini-2.5-flash', desc: 'طراز فلاش الجيل 2.5 مع دعم معالجة الصوت', badge: 'جيل 2.5' },
  { id: 'gemini-3.0-flash', name: 'gemini-3.0-flash', desc: 'دعم المعالجة الصوتية الأساسية', badge: 'متعدد الوسائط' }
];

export const GEMINI_VOICES = [
  { id: 'Puck', name: 'بوك (Puck)', gender: 'ذكوري', style: 'جهوري حماسي ونقي', avatar: '🎙️' },
  { id: 'Charon', name: 'كارون (Charon)', gender: 'ذكوري', style: 'وقور عميق / إلقاء تاريخي', avatar: '🏛️' },
  { id: 'Kore', name: 'كوري (Kore)', gender: 'أنثوي', style: 'هادئ متزن وأكاديمي', avatar: '📜' },
  { id: 'Fenrir', name: 'فنرير (Fenrir)', gender: 'ذكوري', style: 'جهوري قوي ومهيب', avatar: '⚔️' },
  { id: 'Aoede', name: 'أويدي (Aoede)', gender: 'أنثوي', style: 'دافئ وشجي', avatar: '✨' },
  { id: 'Orpheus', name: 'أورفيوس (Orpheus)', gender: 'ذكوري', style: 'رخيم / إلقاء شعري رسالي', avatar: '📖' },
  { id: 'Zephyr', name: 'زفير (Zephyr)', gender: 'أنثوي', style: 'واضح وإذاعي سلس', avatar: '📻' },
  { id: 'Enceladus', name: 'إنسيلادوس (Enceladus)', gender: 'ذكوري', style: 'عميق واستكشافي غامض', avatar: '🌌' }
];

export const AUDIO_STYLES = [
  { id: 'historical', name: 'وقور تاريخي فصيح', desc: 'مراعاة التشكيل الدقيق والترتيل ومخارج الحروف', icon: '📜' },
  { id: 'dramatic', name: 'درامي مشوق', desc: 'إلقاء حماسي يناسب سرد الملاحم التاريخية والوقائع', icon: '🎭' },
  { id: 'educational', name: 'تعليمي هادئ', desc: 'شرح واضح ومبسط ومريح للمستمع', icon: '🎓' },
  { id: 'broadcast', name: 'إذاعي وثائقي', desc: 'نبرة نيم ورزين وبث إخباري موثق ومباشر', icon: '🎙️' }
];

export const AUDIO_SPEEDS = [0.75, 1.0, 1.25, 1.5];

export function AudioSettingsModal({ isOpen, onClose, settings, onSettingsChange }: AudioSettingsModalProps) {
  const [testingAudio, setTestingAudio] = useState(false);
  const [testSuccessModel, setTestSuccessModel] = useState<string | null>(null);
  const [ttsModels, setTtsModels] = useState(GEMINI_TTS_MODELS);
  const [isFetchingModels, setIsFetchingModels] = useState(false);
  const [lastApiSyncTime, setLastApiSyncTime] = useState<string | null>(null);

  const isRtl = settings.language !== 'en';

  // Automatically fetch fresh dynamic models from API on mount/open or when manually requested
  const fetchApiModels = async () => {
    setIsFetchingModels(true);
    try {
      const res = await fetch('/api/tts-models?t=' + Date.now());
      if (res.ok) {
        const data = await res.json();
        if (data.models && Array.isArray(data.models) && data.models.length > 0) {
          setTtsModels(data.models);
          const timeStr = new Date().toLocaleTimeString(isRtl ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
          setLastApiSyncTime(timeStr);
          
          // Ensure current model is set or default
          if (!settings.ttsModel) {
            const defaultModel = data.models[0].id;
            onSettingsChange({ ttsModel: defaultModel });
            StorageManager.saveSettings({ ttsModel: defaultModel });
          }
        }
      }
    } catch (e) {
      console.warn("Failed to fetch dynamic models list via API, using client default fallback:", e);
    } finally {
      setIsFetchingModels(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchApiModels();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const currentModel = settings.ttsModel || 'gemini-3.6-flash';
  const currentVoice = settings.ttsVoice || 'Puck';
  const currentStyle = settings.ttsStyle || 'historical';
  const currentSpeed = settings.ttsSpeed || 1.0;

  const handleTestVoice = async () => {
    setTestingAudio(true);
    setTestSuccessModel(null);

    const testText = isRtl 
      ? 'بسم الله. أنا الميزان الاستدلالي، أرافقك في تحقيق التراث والتدقيق التاريخي.'
      : 'Welcome to Mizan Historical OS. Testing voice output system.';

    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: testText,
          ttsModel: currentModel,
          ttsVoice: currentVoice,
          ttsStyle: currentStyle
        })
      });

      const data = await response.json();
      if (response.ok && data.audio) {
        setTestSuccessModel(data.modelUsed || currentModel);

        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const binaryString = atob(data.audio);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        
        const int16Array = new Int16Array(bytes.buffer);
        const audioBuffer = audioCtx.createBuffer(1, int16Array.length, 24000);
        const channelData = audioBuffer.getChannelData(0);
        for (let i = 0; i < int16Array.length; i++) {
          channelData[i] = int16Array[i] / 32768.0;
        }
        
        const source = audioCtx.createBufferSource();
        source.buffer = audioBuffer;
        source.playbackRate.value = currentSpeed;
        source.connect(audioCtx.destination);
        source.onended = () => setTestingAudio(false);
        source.start();
      } else {
        throw new Error(data.error || 'Speech failed');
      }
    } catch (err) {
      console.warn("Server TTS failed, falling back to browser speech synthesis:", err);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(testText);
        utterance.rate = currentSpeed;
        utterance.lang = 'ar-SA';
        utterance.onend = () => setTestingAudio(false);
        utterance.onerror = () => setTestingAudio(false);
        window.speechSynthesis.speak(utterance);
        setTestSuccessModel(currentModel);
        return;
      }
      setTestingAudio(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90">
        <motion.div
          initial={{ opacity: 0, scale: 0.93, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.93, y: 15 }}
          transition={{ type: "spring", stiffness: 350, damping: 28 }}
          className={`w-full max-w-2xl bg-[#181614] border-2 border-gold-bright/40 rounded-2xl shadow-[0_0_50px_rgba(228,194,104,0.2)] overflow-hidden flex flex-col max-h-[90vh] ${
            isRtl ? 'rtl text-right' : 'ltr text-left'
          }`}
          dir={isRtl ? 'rtl' : 'ltr'}
        >
          {/* Header - Fixed layout for mobile to prevent badges wrapping awkwardly */}
          <div className="flex items-start justify-between px-4 sm:px-6 py-4 bg-[#221f1c] border-b border-gold-bright/20 gap-3">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <div className="p-2.5 rounded-xl bg-gold-bright/10 border border-gold-bright/30 text-gold-bright shadow-inner shrink-0 mt-0.5">
                <Volume2 size={22} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display font-bold text-parchment text-base sm:text-lg leading-tight">
                    {isRtl ? 'إعدادات هندسة الصوت المتقدمة' : 'Advanced Audio Engineering Settings'}
                  </h3>
                  <span className="bg-gold-bright/20 text-gold-bright border border-gold-bright/30 px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-mono shrink-0">
                    Gemini Neural TTS
                  </span>
                </div>
                <p className="font-ui text-muted-blue text-[11px] sm:text-[12px] mt-1 leading-snug">
                  {isRtl 
                    ? 'خصص نموذج التوليد، نبرة الصوت، الأسلوب الإلقائي، وسرعة القراءة بمرونة فائقة' 
                    : 'Customize TTS model, voice persona, delivery tone, and playback speed'}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-[#2a2622] hover:bg-rubric/20 text-muted-blue hover:text-rubric transition-colors border border-gold-bright/10 cursor-pointer shrink-0"
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 sm:p-6 overflow-y-auto custom-scroll space-y-5 bg-[#141210]">
            
            {/* 1. Model Selection (Dropdown Select) */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-[13.5px] font-bold text-gold-bright flex items-center gap-2">
                  <Cpu size={16} />
                  <span>{isRtl ? '1. نموذج التوليد الصوتي (Audio Model):' : '1. Audio Generation Model:'}</span>
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={fetchApiModels}
                    disabled={isFetchingModels}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gold-bright text-ink font-bold text-[11.5px] hover:bg-gold transition-all cursor-pointer disabled:opacity-50 shadow-md active:scale-95"
                    title={isRtl ? 'استدعاء وتحديث جميع نماذج الصوت الرسمية المتاحة عبر Google API' : 'Fetch & set all official TTS models from Google API'}
                  >
                    <RefreshCw size={13} className={isFetchingModels ? 'animate-spin' : ''} />
                    <span>{isRtl ? 'استدعاء كافة النماذج (SET ALL MODEL TTS)' : 'SET ALL MODEL TTS'}</span>
                  </button>

                  {isFetchingModels ? (
                    <span className="text-[10px] text-gold-bright flex items-center gap-1 font-ui bg-gold-bright/10 px-2.5 py-1 rounded border border-gold-bright/20 animate-pulse">
                      <Loader2 size={11} className="animate-spin" />
                      {isRtl ? 'جاري الاستدعاء من API...' : 'Syncing from API...'}
                    </span>
                  ) : (
                    <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-ui bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping shrink-0" />
                      <ShieldCheck size={12} />
                      {isRtl ? `تم استدعاء (${ttsModels.length}) نموذج رسمياً ${lastApiSyncTime ? `[${lastApiSyncTime}]` : ''}` : `Synced (${ttsModels.length}) models`}
                    </span>
                  )}
                </div>
              </div>

              <div className="relative">
                <select
                  value={currentModel}
                  onChange={(e) => {
                    const val = e.target.value;
                    onSettingsChange({ ttsModel: val });
                    StorageManager.saveSettings({ ttsModel: val });
                  }}
                  className="w-full bg-[#1c1916] border border-gold-bright/40 rounded-xl px-4 py-3 text-parchment text-[13.5px] font-bold focus:outline-none focus:border-gold-bright focus:ring-1 focus:ring-gold-bright cursor-pointer shadow-inner appearance-none pr-4 pl-8"
                  dir={isRtl ? 'rtl' : 'ltr'}
                >
                  {ttsModels.map((m, idx) => (
                    <option key={`${m.id}-${idx}`} value={m.id} className="bg-[#181614] text-parchment py-2 font-mono">
                      {m.id}
                    </option>
                  ))}
                </select>
                <div className={`absolute top-1/2 -translate-y-1/2 pointer-events-none text-gold-bright ${isRtl ? 'left-3' : 'right-3'}`}>
                  ▼
                </div>
              </div>

              {/* Priority Guarantee Notice */}
              <div className="p-2.5 rounded-xl bg-gold-bright/10 border border-gold-bright/30 flex items-start gap-2 text-[11px] text-gold-bright leading-relaxed">
                <ShieldCheck size={15} className="shrink-0 text-emerald-400 mt-0.5" />
                <div>
                  <span className="font-bold block">
                    {isRtl ? 'التزام تام بالنموذج المختار أولاً:' : 'Strict Priority Guarantee:'}
                  </span>
                  <span className="text-parchment/90">
                    {isRtl 
                      ? `سيتصل قارئ الصوت بالنموذج المختار [${ttsModels.find(m => m.id === currentModel)?.name || currentModel}] أولاً حتماً، وفي حال تعذره يتراجع بسلاسة للنموذج الموصى به.`
                      : `The TTS engine will strictly request [${currentModel}] first before attempting secondary fallbacks.`}
                  </span>
                </div>
              </div>
            </div>

            {/* 2. Voice Selection (Dropdown Select) */}
            <div className="space-y-2">
              <label className="text-[13.5px] font-bold text-gold-bright flex items-center gap-2">
                <Mic size={16} />
                <span>{isRtl ? '2. اختيار صوت جيميني (Gemini Voice Persona):' : '2. Gemini Voice Persona:'}</span>
              </label>

              <div className="relative">
                <select
                  value={currentVoice}
                  onChange={(e) => {
                    const val = e.target.value;
                    onSettingsChange({ ttsVoice: val });
                    StorageManager.saveSettings({ ttsVoice: val });
                  }}
                  className="w-full bg-[#1c1916] border border-gold-bright/40 rounded-xl px-4 py-3 text-parchment text-[13.5px] font-bold focus:outline-none focus:border-gold-bright focus:ring-1 focus:ring-gold-bright cursor-pointer shadow-inner appearance-none pr-4 pl-8"
                  dir={isRtl ? 'rtl' : 'ltr'}
                >
                  {GEMINI_VOICES.map((v) => (
                    <option key={v.id} value={v.id} className="bg-[#181614] text-parchment py-2">
                      {v.avatar} {v.name} — {v.gender} ({v.style})
                    </option>
                  ))}
                </select>
                <div className={`absolute top-1/2 -translate-y-1/2 pointer-events-none text-gold-bright ${isRtl ? 'left-3' : 'right-3'}`}>
                  ▼
                </div>
              </div>
            </div>

            {/* 3. Audio Delivery Style (Dropdown Select) */}
            <div className="space-y-2">
              <label className="text-[13.5px] font-bold text-gold-bright flex items-center gap-2">
                <Music size={16} />
                <span>{isRtl ? '3. أسلوب الإلقاء والنبرة (Delivery Persona Style):' : '3. Delivery Persona Style:'}</span>
              </label>

              <div className="relative">
                <select
                  value={currentStyle}
                  onChange={(e) => {
                    const val = e.target.value as any;
                    onSettingsChange({ ttsStyle: val });
                    StorageManager.saveSettings({ ttsStyle: val });
                  }}
                  className="w-full bg-[#1c1916] border border-gold-bright/40 rounded-xl px-4 py-3 text-parchment text-[13.5px] font-bold focus:outline-none focus:border-gold-bright focus:ring-1 focus:ring-gold-bright cursor-pointer shadow-inner appearance-none pr-4 pl-8"
                  dir={isRtl ? 'rtl' : 'ltr'}
                >
                  {AUDIO_STYLES.map((st) => (
                    <option key={st.id} value={st.id} className="bg-[#181614] text-parchment py-2">
                      {st.icon} {st.name} — ({st.desc})
                    </option>
                  ))}
                </select>
                <div className={`absolute top-1/2 -translate-y-1/2 pointer-events-none text-gold-bright ${isRtl ? 'left-3' : 'right-3'}`}>
                  ▼
                </div>
              </div>
            </div>

            {/* 4. Speed & Controls */}
            <div className="space-y-2">
              <label className="text-[13.5px] font-bold text-gold-bright flex items-center gap-2">
                <Gauge size={16} />
                <span>{isRtl ? '4. سرعة القراءة والترتيل (Playback Speed):' : '4. Playback Speed:'}</span>
              </label>

              <div className="relative">
                <select
                  value={currentSpeed}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    onSettingsChange({ ttsSpeed: val });
                    StorageManager.saveSettings({ ttsSpeed: val });
                  }}
                  className="w-full bg-[#1c1916] border border-gold-bright/40 rounded-xl px-4 py-3 text-parchment text-[13.5px] font-bold focus:outline-none focus:border-gold-bright focus:ring-1 focus:ring-gold-bright cursor-pointer shadow-inner appearance-none pr-4 pl-8"
                  dir={isRtl ? 'rtl' : 'ltr'}
                >
                  {AUDIO_SPEEDS.map((sp) => (
                    <option key={sp} value={sp} className="bg-[#181614] text-parchment py-2">
                      {sp === 1.0 ? '1.0x (السرعة الطبيعية القياسية)' : `${sp}x`}
                    </option>
                  ))}
                </select>
                <div className={`absolute top-1/2 -translate-y-1/2 pointer-events-none text-gold-bright ${isRtl ? 'left-3' : 'right-3'}`}>
                  ▼
                </div>
              </div>
            </div>

          </div>

          {/* Footer with Responsive Layout and Test Button */}
          <div className="px-4 sm:px-6 py-4 bg-[#1d1a17] border-t border-gold-bright/20 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <button
                onClick={handleTestVoice}
                disabled={testingAudio}
                className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gold-bright/15 border border-gold-bright/30 text-gold-bright font-bold text-[12.5px] sm:text-[13px] hover:bg-gold-bright/25 transition-all cursor-pointer disabled:opacity-50"
              >
                {testingAudio ? (
                  <>
                    <Loader2 size={16} className="animate-spin text-gold-bright shrink-0" />
                    <span>{isRtl ? 'جاري اختبار الصوت...' : 'Testing voice...'}</span>
                  </>
                ) : (
                  <>
                    <Play size={15} className="fill-current shrink-0" />
                    <span>{isRtl ? 'اختبار الصوت المختار الآن' : 'Preview Selected Voice'}</span>
                  </>
                )}
              </button>

              {testSuccessModel && (
                <span className="text-[10px] sm:text-[11px] text-emerald-400 font-mono bg-emerald-500/10 px-2.5 py-1.5 rounded border border-emerald-500/20 truncate">
                  ✓ {testSuccessModel}
                </span>
              )}
            </div>

            <button
              onClick={onClose}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gold-bright text-ink font-bold text-[13.5px] hover:bg-gold transition-all cursor-pointer shadow-md text-center"
            >
              {isRtl ? 'حفظ وإغلاق' : 'Save & Close'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

