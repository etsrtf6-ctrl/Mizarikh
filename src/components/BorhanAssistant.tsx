import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Send, Sparkles, Copy, Check, 
  Volume2, VolumeX, Loader2, Mic, MicOff, Settings, 
  ChevronDown, Download, Brain, SlidersHorizontal, Cpu, Zap,
  Key, RefreshCw, MessageSquare
} from 'lucide-react';
import { ChatMessage, Case } from '../types';
import { StorageManager, AppSettings } from '../lib/storage';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { AudioSettingsModal } from './AudioSettingsModal';
import { SmartStarterButton } from './SmartStarterButton';

interface BorhanAssistantProps {
  contextClaim?: Case | null;
  selectedModel: string;
  models?: any[];
  loadingModels?: boolean;
  onRefreshModels?: () => void;
  onSettingsChange?: (settings: Partial<AppSettings>) => void;
  onSwitchToNadim?: () => void;
}

export function BorhanAssistant({
  contextClaim,
  selectedModel,
  models = [],
  loadingModels = false,
  onRefreshModels,
  onSettingsChange,
  onSwitchToNadim
}: BorhanAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [promptInput, setPromptInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [thoughtsText, setThoughtsText] = useState<string>('');
  const [thinkingBudget, setThinkingBudget] = useState<number>(4096);
  const [loading, setLoading] = useState(false);
  const [apiKeyOverride, setApiKeyOverride] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [isAudioModalOpen, setIsAudioModalOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [thinkingOpen, setThinkingOpen] = useState(true);

  // Audio recording state
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Shared App Settings
  const [settings, setSettings] = useState<AppSettings>(StorageManager.getSettings());
  const { language, nadimTone, nadimMethodology, nadimHarshness, nadimTransparency, customInstructions } = settings;

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const claimId = contextClaim ? `borhan_claim_${contextClaim.title.replace(/\s+/g, '_')}` : 'borhan_global_chat';

  // Load chat history or welcome message
  useEffect(() => {
    const saved = StorageManager.getChatHistory(claimId);
    if (saved && saved.length > 0) {
      setMessages(saved);
    } else {
      resetWelcomeMessage(language);
    }
  }, [claimId, language]);

  const resetWelcomeMessage = (lang: string) => {
    let welcome = "مرحباً بك! أنا **برهان**، المساعد الاستدلالي بالذكاء العميق والمصمم بنموذج Gemini 2.5 Pro للتفكير الداخلي المباشر.\n\nأتميز بتحليل القضايا التاريخية والاستدلالية خطوة بخطوة وإبراز كواليس التفكير المنطقي قبل صياغة النتيجة النهائية. كيف يمكنني مساعدتك اليوم؟";
    if (lang === 'en') {
      welcome = "Welcome! I am **Borhan**, the Deep Reasoning AI Assistant powered by Gemini 2.5 Pro internal thinking.\n\nI break down complex historical and logical inquiries step-by-step before delivering authoritative conclusions. How can I assist you today?";
    } else if (lang === 'darija') {
      welcome = "مرحبا بيك! أنا **برهان**، المساعد الاستدلالي بالذكاء العميق بنموذج Gemini 2.5 Pro للتفكير الداخلي ديريكت.\n\nنحلل معاك القضايا التاريخية خطوة بخطوة ونبين ليك طريقة التفكير المنطقي قبل النتيجة اللخرانية. أشنو تبغي نعرفو اليوم؟";
    }

    const initial: ChatMessage[] = [{
      id: 'welcome_borhan',
      role: 'assistant',
      content: welcome,
      timestamp: Date.now()
    }];
    setMessages(initial);
  };

  useEffect(() => {
    if (messages.length > 0) {
      StorageManager.saveChatHistory(claimId, messages);
    }
  }, [messages, claimId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, thoughtsText, loading]);

  const handleSend = async (userQuery?: string) => {
    const textToSend = userQuery || promptInput;
    if (!textToSend.trim() || loading) return;

    const userMsgId = `usr_${Date.now()}`;
    const userMsg: ChatMessage = {
      id: userMsgId,
      role: 'user',
      content: textToSend.trim(),
      timestamp: Date.now()
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    if (!userQuery) setPromptInput('');
    setLoading(true);
    setThoughtsText('');
    setThinkingOpen(true);

    const assistantMsgId = `borhan_${Date.now()}`;
    const initialAssistantMsg: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      thoughts: [],
      timestamp: Date.now(),
      isThinking: true
    };

    setMessages([...newMessages, initialAssistantMsg]);

    let accumulatedThoughts = '';
    let accumulatedText = '';

    try {
      const response = await fetch('/api/borhan-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
          contextClaim,
          model: selectedModel || 'gemini-3.1-pro-preview',
          thinkingBudget,
          language,
          customInstructions,
          nadimTone,
          nadimMethodology,
          nadimHarshness,
          nadimTransparency,
          apiKeyOverride: apiKeyOverride || undefined
        })
      });

      if (!response.ok) {
        let errorMsg = 'تعذر الاتصال بمحرك التفكير لبرهان.';
        try {
          const errorData = await response.json();
          const rawError = errorData.error?.message || errorData.error || '';
          if (rawError.includes('429') || rawError.includes('quota') || rawError.includes('RESOURCE_EXHAUSTED')) {
            errorMsg = '⚠️ تم تجاوز حصة الاستخدام (Quota Exceeded). يرجى الانتظار قليلاً أو المحاولة لاحقاً، أو تغيير النموذج من الإعدادات.';
          } else if (rawError) {
            errorMsg = rawError;
          }
        } catch (e) {
          // If not JSON, keep default
        }
        throw new Error(errorMsg);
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
                  accumulatedText += `\n\n❌ **خطأ:** ${data.error}`;
                  setMessages(prev => prev.map(m => m.id === assistantMsgId ? { ...m, content: accumulatedText, isThinking: false } : m));
                } else if (data.thought) {
                  const thoughtText = data.thought;
                  // If it's a step, ensure it starts with a bullet on a new line
                  if (data.isStep) {
                    const cleanThought = thoughtText.replace(/^(\*|-|•|STEP:|THOUGHT:)\s*/i, '');
                    accumulatedThoughts += (accumulatedThoughts ? '\n' : '') + '* ' + cleanThought;
                  } else {
                    // For non-step chunks (like thinkingConfig), just append
                    accumulatedThoughts += thoughtText;
                  }
                  
                  setThoughtsText(accumulatedThoughts);
                  setMessages(prev => prev.map(m => m.id === assistantMsgId ? { 
                    ...m, 
                    thoughtContent: accumulatedThoughts,
                    thoughts: accumulatedThoughts.split('\n').filter(Boolean) 
                  } : m));
                } else if (data.text) {
                  accumulatedText += data.text;
                  // Turn off thinking indicator as soon as final response starts
                  setMessages(prev => prev.map(m => m.id === assistantMsgId ? { ...m, content: accumulatedText, isThinking: false } : m));
                }
              } catch (e) {
                console.error("Error parsing Borhan chunk", e);
              }
            }
          }
        }
      }
    } catch (err: any) {
      setMessages(prev => prev.map(m => m.id === assistantMsgId ? { 
        ...m, 
        content: err.message || 'عذراً، حدث خطأ أثناء التفكير الداخلي. يرجى المحاولة مرة أخرى.',
        isThinking: false 
      } : m));
    } finally {
      setLoading(false);
      setMessages(prev => prev.map(m => m.id === assistantMsgId ? { ...m, isThinking: false } : m));
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearHistory = () => {
    if (confirm(language === 'en' ? 'Are you sure you want to clear Borhan chat history?' : 'هل أنت متأكد من مسح سجل محادثات برهان؟')) {
      StorageManager.saveChatHistory(claimId, []);
      resetWelcomeMessage(language);
    }
  };

  const handleDownloadLog = () => {
    const text = messages.map(m => `[${m.role === 'user' ? 'المستخدم' : 'برهان'}]\n${m.content}\n\n`).join('---\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mizan-borhan-reasoning-${claimId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Mic recording handler
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        // Standard Web Speech API fallback or placeholder
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
          // Recording completed
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (e) {
      console.error("Microphone error", e);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // Quick Prompts
  const borhanPrompts = [
    { label: "تفكير داخلي: حرق مكتبة الإسكندرية", query: "حلل استدلالياً ومنطقياً خطوة بخطوة الادعاء القائل بأن المسلمين أحرقوا مكتبة الإسكندرية، مع التمييز بين الأساطير والحقائق." },
    { label: "استدلال: شفرة حجر رشيد", query: "فكك الحجج الاستشراقية والتاريخية المتعلقة باكتشاف شفرة حجر رشيد وقارن بين قراءات شامبليون والدراسات السابقة." },
    { label: "منطق الجرح والتعديل", query: "اشرح لي بالاستدلال المنطقي كيف يزن محدثو الإسلام أمانة الراوي وصحة المتن لحماية المرويات من التزييف." }
  ];

  return (
    <>
      {/* Floating Button for Borhan */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 left-6 z-50 group flex items-center gap-2.5 bg-bg-panel2 hover:bg-bg-deep text-gold-bright font-bold px-4 py-3 rounded-full border border-gold-bright/50 shadow-[0_10px_25px_rgba(139,92,246,0.3)] transition-all transform hover:scale-105 active:scale-95 cursor-pointer font-ui"
        title="برهان - المساعد الاستدلالي بالذكاء العميق"
      >
        <div className="relative flex items-center justify-center">
          <Zap size={20} className="text-[#8b5cf6] animate-pulse" />
          <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gold-bright opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-gold-bright"></span>
          </span>
        </div>
        <span className="text-xs font-semibold text-parchment tracking-wide hidden sm:inline">
          برهان (تفكير عميق)
        </span>
      </button>

      {/* Main Borhan Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 35, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 35, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 350, damping: 30 }}
            className="fixed bottom-6 left-6 z-50 w-[92vw] sm:w-[480px] h-[660px] max-h-[88vh] flex flex-col bg-bg-panel2 border border-gold-bright/40 shadow-[0_20px_50px_rgba(0,0,0,0.8)] rounded-2xl overflow-hidden font-ui text-parchment"
            dir="rtl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3.5 bg-bg-deep border-b border-border-panel">
              <div className="flex items-center gap-3">
                <div className="bg-gold-bright/20 p-2 rounded-xl text-gold-bright border border-gold-bright/30 shadow-inner">
                  <Cpu size={20} className="animate-spin text-[#8b5cf6]" style={{ animationDuration: '6s' }} />
                </div>
                <div>
                  <h3 className="font-display text-parchment font-bold text-base leading-none flex items-center gap-2">
                    ⚡ برهان - التفكير الداخلي
                    <span className="text-[10px] font-mono bg-gold-bright/20 text-parchment px-2 py-0.5 rounded-full border border-gold-bright/30">
                      Gemini 2.5 Pro
                    </span>
                  </h3>
                  <span className="text-[11px] text-muted-blue block mt-1">
                    المساعد الاستدلالي بالذكاء العميق والموازنة المنطقية
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {onSwitchToNadim && (
                  <button
                    type="button"
                    onClick={onSwitchToNadim}
                    className="text-[11px] font-bold text-gold-bright bg-gold-bright/10 hover:bg-gold-bright/20 border border-gold-bright/30 transition-all px-2.5 py-1 rounded-lg flex items-center gap-1 cursor-pointer"
                    title="الانتقال إلى النديم المساعد"
                  >
                    <MessageSquare size={13} />
                    <span>النديم</span>
                  </button>
                )}
                <button
                  onClick={handleDownloadLog}
                  disabled={messages.length <= 1}
                  className="text-muted-blue hover:text-gold-bright transition-colors p-1.5 rounded-lg hover:bg-bg-deep disabled:opacity-30"
                  title="تحميل سجل التفكير"
                >
                  <Download size={17} />
                </button>
                <button
                  onClick={() => setIsAudioModalOpen(true)}
                  className="text-muted-blue hover:text-gold-bright transition-colors p-1.5 rounded-lg hover:bg-bg-deep"
                  title="إعدادات الصوت"
                >
                  <SlidersHorizontal size={17} />
                </button>
                <button
                  onClick={() => setShowSettings(!showSettings)}
                  className={`text-muted-blue hover:text-gold-bright transition-colors p-1.5 rounded-lg hover:bg-bg-deep ${showSettings ? 'text-gold-bright bg-bg-deep' : ''}`}
                  title="إعدادات التفكير والمساعد"
                >
                  <Settings size={17} />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-muted-blue hover:text-rubric transition-colors p-1.5 rounded-lg hover:bg-bg-deep"
                >
                  <X size={19} />
                </button>
              </div>
            </div>

            {/* Borhan Settings Drawer */}
            <AnimatePresence>
              {showSettings && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="bg-bg-deep border-b border-border-panel px-5 py-4 overflow-y-auto custom-scroll max-h-[60vh] text-xs space-y-4"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-border-panel">
                    <span className="font-bold text-parchment flex items-center gap-1.5">
                      <Zap size={14} className="text-[#8b5cf6]" />
                      ميزانية التفكير الداخلي (Thinking Budget Tokens):
                    </span>
                    <span className="font-mono text-gold-bright font-bold bg-bg-panel2 px-2 py-0.5 rounded border border-border-panel">
                      {thinkingBudget} tokens
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {[2048, 4096, 8192, 16384].map((budget) => (
                      <button
                        key={budget}
                        onClick={() => setThinkingBudget(budget)}
                        className={`py-1.5 px-2 rounded-lg border text-[11px] font-mono transition-all ${
                          thinkingBudget === budget
                            ? 'bg-gold-bright text-parchment border-gold-bright font-bold shadow-sm'
                            : 'bg-bg-panel2 text-muted-blue border-border-panel hover:border-gold-bright/50'
                        }`}
                      >
                        {budget} Tokens
                      </button>
                    ))}
                  </div>

                  {/* API Key Input */}
                  <div className="space-y-1.5 pt-2">
                    <label className="text-muted-blue font-bold flex items-center gap-1.5">
                      <Key size={13} className="text-[#8b5cf6]" />
                      🔑 مفتاح Google AI API الخاص بك (اختياري):
                    </label>
                    <input
                      type="password"
                      placeholder="أدخل مفتاح API المخصص للتفكير العميق..."
                      value={apiKeyOverride}
                      onChange={(e) => setApiKeyOverride(e.target.value)}
                      className="w-full bg-bg-panel2 border border-border-panel rounded-lg px-3 py-1.5 text-parchment font-mono text-xs focus:outline-none focus:border-gold-bright"
                      dir="ltr"
                    />
                  </div>

                  <div className="pt-2 flex justify-between items-center text-[11px] text-muted-blue">
                    <span>تشارك جميع الإعدادات الصوتية والنبرة تلقائياً مع النديم.</span>
                    <button
                      onClick={handleClearHistory}
                      className="text-rubric hover:underline"
                    >
                      مسح السجل
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Chat Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-bg-deep/50">
              {messages.map((msg) => (
                <BorhanMessageItem 
                  key={msg.id} 
                  msg={msg} 
                  copiedId={copiedId} 
                  onCopy={handleCopy} 
                />
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggestions */}
            {messages.length <= 2 && (
              <div className="px-4 py-2 bg-bg-deep border-t border-border-panel flex gap-2 overflow-x-auto custom-scrollbar">
                {borhanPrompts.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(p.query)}
                    className="shrink-0 text-[11px] bg-bg-panel2 hover:bg-gold-bright/20 border border-border-panel hover:border-gold-bright/50 text-parchment px-3 py-1.5 rounded-lg transition-all"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            )}

            {/* Input Bar */}
            <div className="p-3 bg-bg-deep border-t border-border-panel flex items-center gap-2">
              <button
                type="button"
                onClick={isRecording ? stopRecording : startRecording}
                className={`p-2.5 rounded-xl border transition-all ${
                  isRecording 
                    ? 'bg-rubric text-parchment border-rubric animate-pulse' 
                    : 'bg-bg-panel2 text-muted-blue border-border-panel hover:text-gold-bright hover:border-gold-bright/50'
                }`}
                title={isRecording ? 'إيقاف التسجيل' : 'التسجيل الصوتي'}
              >
                {isRecording ? <MicOff size={16} /> : <Mic size={16} />}
              </button>

              <textarea
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="اكتب سؤالك الاستدلالي لـ برهان (مثال: اشرح لي بالتفصيل والمنطق...)"
                rows={1}
                className="flex-1 bg-bg-panel2 border border-border-panel focus:border-gold-bright text-parchment placeholder-muted-blue text-xs rounded-xl px-3.5 py-2.5 resize-none focus:outline-none transition-colors"
              />

              <SmartStarterButton
                type="borhan_question"
                currentInput={promptInput}
                context={contextClaim ? `${contextClaim.title || ''}: ${contextClaim.claim || ''}` : 'استدلال منهجي ونقد أسانيد'}
                selectedModel={selectedModel}
                onGenerated={(txt) => setPromptInput(txt)}
                variant="icon"
                className="text-parchment hover:text-parchment hover:bg-gold-bright/20"
                title={`توليد إشكال منهجي ذكي بالسياق لبرهان عبر (${selectedModel})`}
              />

              <button
                type="button"
                onClick={() => handleSend()}
                disabled={!promptInput.trim() || loading}
                className="bg-gold-bright hover:bg-gold-bright disabled:opacity-40 text-parchment font-bold p-2.5 rounded-xl transition-all shadow-md flex items-center justify-center cursor-pointer"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Audio Settings Modal */}
      <AudioSettingsModal 
        isOpen={isAudioModalOpen}
        onClose={() => setIsAudioModalOpen(false)}
        settings={settings}
        onSettingsChange={(newSet) => {
          setSettings(prev => ({ ...prev, ...newSet }));
          if (onSettingsChange) onSettingsChange(newSet);
          else StorageManager.saveSettings(newSet);
        }}
      />
    </>
  );
}

interface BorhanMessageItemProps {
  msg: ChatMessage;
  copiedId: string | null;
  onCopy: (text: string, id: string) => void;
}

function BorhanMessageItem({ msg, copiedId, onCopy }: BorhanMessageItemProps) {
  const [thinkingOpen, setThinkingOpen] = useState(true);

  return (
    <div className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
      <div className={`max-w-[92%] rounded-2xl p-4 text-xs leading-relaxed transition-all shadow-sm ${
        msg.role === 'user'
          ? 'bg-gold-bright text-parchment rounded-br-xs'
          : 'bg-bg-panel2 text-parchment border border-border-panel rounded-bl-xs'
      }`}>
        {/* User message */}
        {msg.role === 'user' && (
          <div className="font-sans whitespace-pre-wrap">{msg.content}</div>
        )}

        {/* Assistant Message with Internal Thinking Dropdown */}
        {msg.role === 'assistant' && (
          <div className="space-y-3">
            {/* Internal Thinking Dropdown matching user code snippet */}
            {(msg.thoughtContent || (msg.thoughts && msg.thoughts.length > 0) || msg.isThinking) ? (
              <details 
                className="thinking-dropdown border border-border-panel bg-bg-panel rounded-xl p-3 shadow-inner text-right mb-3" 
                open={thinkingOpen}
                onToggle={(e) => {
                  setThinkingOpen((e.target as HTMLDetailsElement).open);
                }}
              >
                <summary 
                  className="cursor-pointer font-bold text-parchment flex items-center gap-2 select-none text-xs"
                >
                  <span>🧠 عملية التفكير الداخلي الشفاف (محرك برهان الاستدلالي)</span>
                  {msg.isThinking && <Loader2 size={13} className="animate-spin text-[#8b5cf6]" />}
                </summary>
                <div className="thinking-content mt-2.5 p-3 bg-bg-deep rounded-lg text-muted-blue text-[11.5px] leading-relaxed max-h-[260px] overflow-y-auto border border-border-panel/60 text-right rtl shadow-inner">
                  {(msg.thoughtContent || (msg.thoughts && msg.thoughts.length > 0)) ? (
                    <div className="assistant-markdown-body text-gold-bright opacity-90">
                      <Markdown remarkPlugins={[remarkGfm]}>{msg.thoughtContent || msg.thoughts?.join('\n')}</Markdown>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-muted-blue py-1">
                      <Loader2 size={13} className="animate-spin text-[#8b5cf6]" />
                      <span>جاري توليد خطوات التفكير الداخلي وإسناد الأدلة...</span>
                    </div>
                  )}
                </div>
              </details>
            ) : null}

            {/* Final Response Box matching user code snippet */}
            <div className="response-box bg-bg-deep rounded-xl p-3.5 border border-border-panel mt-2">
              <strong className="text-parchment text-xs mb-2 block flex items-center justify-between border-b border-border-panel pb-1.5">
                <span className="flex items-center gap-1.5">
                  <Sparkles size={13} className="text-[#8b5cf6]" />
                  📝 الرد النهائي البرهاني:
                </span>
                <button
                  onClick={() => onCopy(msg.content, msg.id)}
                  className="text-muted-blue hover:text-gold-bright p-1"
                  title="نسخ الرد"
                >
                  {copiedId === msg.id ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                </button>
              </strong>
              <div className="final-text markdown-body text-parchment text-[13px] leading-relaxed">
                <Markdown remarkPlugins={[remarkGfm]}>{msg.content || (msg.isThinking ? '...' : '(لا يوجد رد نصي)')}</Markdown>
              </div>
            </div>
          </div>
        )}
      </div>
      <span className="text-[10px] text-[#64748b] mt-1 px-1 font-mono">
        {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
      </span>
    </div>
  );
}
