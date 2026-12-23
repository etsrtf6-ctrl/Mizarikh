import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, X, Send, History, Sparkles, Copy, Check, 
  Volume2, VolumeX, Square, Loader2, Mic, MicOff, Settings, 
  RefreshCw, Globe, ChevronDown, Download, AlertCircle, Terminal,
  Edit2, RotateCw, SlidersHorizontal, BrainCircuit, Brain, Workflow, Zap
} from 'lucide-react';
import { ChatMessage, Case } from '../types';
import { StorageManager, AppSettings } from '../lib/storage';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { AudioSettingsModal } from './AudioSettingsModal';
import { CognitiveFlowModal } from './CognitiveFlowModal';
import { InteractiveReasoningChain } from './InteractiveReasoningChain';
import { SmartStarterButton } from './SmartStarterButton';

interface NadimAssistantProps {
  contextClaim?: Case | null;
  selectedModel: string;
  models?: any[];
  loadingModels?: boolean;
  onRefreshModels?: () => void;
  onSettingsChange?: (settings: Partial<AppSettings>) => void;
  onSwitchToBorhan?: () => void;
}

const ReasoningAccordion = ({ 
  thoughts, 
  thinkingTimeSeconds, 
  isThinking, 
  language 
}: { 
  thoughts?: string[]; 
  thinkingTimeSeconds?: number; 
  isThinking?: boolean; 
  language: string; 
}) => {
  if ((!thoughts || thoughts.length === 0) && !isThinking) return null;

  return (
    <InteractiveReasoningChain
      thoughts={thoughts || []}
      isLoading={!!isThinking}
      type="chat"
      language={language as any}
      isRtl={language !== 'en'}
    />
  );
};

const AssistantMessage = ({ msg, language, onEditSubmit, onRegenerate, isLastUser }: { msg: ChatMessage; language: string; onEditSubmit?: (id: string, newContent: string) => void; onRegenerate?: (id: string) => void; isLastUser?: boolean; }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(msg.content);
  const [copied, setCopied] = useState(false);
  const [ttsLoading, setTtsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    return () => stopAudio();
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(msg.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const stopAudio = () => {
    if (sourceNodeRef.current) {
      try { sourceNodeRef.current.stop(); } catch(e){}
      sourceNodeRef.current.disconnect();
      sourceNodeRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(console.error);
      audioCtxRef.current = null;
    }
    setIsPlaying(false);
    setTtsLoading(false);
  };

  const handleReadAloud = async () => {
    if (isPlaying) {
      stopAudio();
      return;
    }

    if (!msg.content) return;

    setTtsLoading(true);
    const settings = StorageManager.getSettings();

    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          text: msg.content.replace(/[*#`_\-]/g, ''),
          ttsModel: settings.ttsModel || 'gemini-3.6-flash',
          ttsVoice: settings.ttsVoice || 'Puck',
          ttsStyle: settings.ttsStyle || 'historical'
        })
      });

      const responseText = await response.text();
      let data: any = {};
      try {
        if (responseText) data = JSON.parse(responseText);
      } catch (e) {
        console.warn("Invalid JSON response from /api/tts:", responseText);
      }

      if (response.ok && data.audio) {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        audioCtxRef.current = audioCtx;
        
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
        source.playbackRate.value = settings.ttsSpeed || 1.0;
        source.connect(audioCtx.destination);
        source.onended = () => setIsPlaying(false);
        sourceNodeRef.current = source;
        
        source.start();
        setIsPlaying(true);
      } else {
        console.warn("Server TTS failed, falling back to browser speech synthesis...");
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(msg.content.replace(/[*#`_\-]/g, ''));
          utterance.rate = settings.ttsSpeed || 1.0;
          utterance.lang = 'ar-SA';
          utterance.onend = () => setIsPlaying(false);
          utterance.onerror = () => setIsPlaying(false);
          window.speechSynthesis.speak(utterance);
          setIsPlaying(true);
          setTtsLoading(false);
          return;
        }
        console.error("Server TTS failed:", data.error || responseText);
      }
    } catch (err) {
      console.warn("Server TTS error, falling back to browser speech synthesis:", err);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(msg.content.replace(/[*#`_\-]/g, ''));
        utterance.rate = settings.ttsSpeed || 1.0;
        utterance.lang = 'ar-SA';
        utterance.onend = () => setIsPlaying(false);
        utterance.onerror = () => setIsPlaying(false);
        window.speechSynthesis.speak(utterance);
        setIsPlaying(true);
        setTtsLoading(false);
        return;
      }
    } finally {
      setTtsLoading(false);
    }
  };

  return (
    <div className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
      <div
        className={`max-w-[90%] w-full rounded-2xl px-4 py-3 font-ui text-[14.5px] leading-[1.7] assistant-markdown-body rtl text-right ${
          msg.role === 'user'
            ? 'bg-gold-bright text-ink rounded-br-sm inline-block w-auto'
            : 'bg-bg-panel2 border border-border-panel text-parchment rounded-tr-sm shadow-sm'
        }`}
      >
        {isEditing ? (
          <div className="flex flex-col gap-2 w-full">
            <textarea
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              className="w-full min-w-[240px] h-20 bg-white/20 text-parchment placeholder-parchment/50 border border-parchment/20 p-2 rounded-lg focus:outline-none focus:border-parchment/50 custom-scroll resize-none text-[13.5px]"
              dir={language === 'en' ? 'ltr' : 'rtl'}
            />
            <div className="flex items-center justify-end gap-2 mt-1">
              <button 
                onClick={() => { setIsEditing(false); setEditValue(msg.content); }}
                className="px-3 py-1 bg-parchment/10 hover:bg-parchment/20 rounded-md text-[11px] font-bold transition-colors"
              >
                {language === 'en' ? 'Cancel' : 'إلغاء'}
              </button>
              <button 
                onClick={() => {
                  if (editValue.trim() && editValue !== msg.content) {
                    onEditSubmit?.(msg.id, editValue.trim());
                  }
                  setIsEditing(false);
                }}
                className="px-3 py-1 bg-bg-panel text-gold-bright border border-border-panel hover:bg-bg-panel2 rounded-md text-[11px] font-bold transition-colors"
              >
                {language === 'en' ? 'Save & Send' : 'حفظ وإرسال'}
              </button>
            </div>
          </div>
        ) : (
          <>
            {msg.role === 'assistant' && (
              <ReasoningAccordion 
                thoughts={msg.thoughts} 
                thinkingTimeSeconds={msg.thinkingTimeSeconds} 
                isThinking={msg.isThinking} 
                language={language} 
              />
            )}
            <Markdown remarkPlugins={[remarkGfm]}>{msg.content}</Markdown>
          </>
        )}
      </div>

      {msg.role === 'user' && !isEditing && (
        <div className="flex gap-4 items-center mt-1.5 pr-1 text-muted-blue">
          <button 
            onClick={() => setIsEditing(true)} 
            className="hover:text-gold-bright transition-colors flex items-center gap-1 text-[11px]"
            title={language === 'en' ? 'Edit message' : 'تعديل الرسالة'}
          >
            <Edit2 size={12} /> {language === 'en' ? 'Edit' : 'تعديل'}
          </button>
        </div>
      )}

      {msg.role === 'assistant' && msg.content.length > 0 && (
        <div className="flex gap-4 items-center mt-2 pr-3">
          {onRegenerate && isLastUser && (
            <button onClick={() => onRegenerate(msg.id)} className="text-muted-blue hover:text-gold-bright transition-colors" title={language === 'en' ? 'Regenerate response' : 'إعادة توليد الإجابة'}>
              <RotateCw size={14} />
            </button>
          )}
          <button 
            onClick={handleReadAloud} 
            disabled={ttsLoading} 
            className={`text-muted-blue hover:text-gold-bright transition-colors flex items-center gap-1.5 ${ttsLoading ? 'opacity-50' : ''}`} 
            title={language === 'en' ? 'Read aloud' : 'استمع للجواب'}
          >
            {ttsLoading ? (
              <Loader2 size={15} className="animate-spin" />
            ) : isPlaying ? (
              <>
                <VolumeX size={15} className="text-rubric" />
                <div className="flex gap-0.5 items-end h-3">
                  <span className="w-[1.5px] bg-gold-bright h-2"></span>
                  <span className="w-[1.5px] bg-gold-bright h-3"></span>
                  <span className="w-[1.5px] bg-gold-bright h-1.5"></span>
                </div>
              </>
            ) : (
              <Volume2 size={15} />
            )}
          </button>
          
          <button onClick={handleCopy} className="text-muted-blue hover:text-gold-bright transition-colors" title={language === 'en' ? 'Copy text' : 'نسخ النص'}>
            {copied ? <Check size={15} className="text-gold-bright" /> : <Copy size={14} />}
          </button>
        </div>
      )}
    </div>
  );
};

export function NadimAssistant({ 
  contextClaim, 
  selectedModel: appSelectedModel, 
  models = [], 
  loadingModels = false,
  onRefreshModels,
  onSettingsChange,
  onSwitchToBorhan
}: NadimAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isAudioModalOpen, setIsAudioModalOpen] = useState(false);
  const [isCognitiveModalOpen, setIsCognitiveModalOpen] = useState(false);
  const [deepThinkingEnabled, setDeepThinkingEnabled] = useState(true);
  const [appSettings, setAppSettings] = useState<AppSettings>(() => StorageManager.getSettings());
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Settings states inside Chat
  const [chatModel, setChatModel] = useState(appSelectedModel);
  const [chatTone, setChatTone] = useState<'classical' | 'academic' | 'simplified' | 'critical' | 'poetic' | 'sage' | 'chronicler'>('classical');
  const [chatMethodology, setChatMethodology] = useState<'ibn_khaldun' | 'annales' | 'orientalist' | 'isnad'>('ibn_khaldun');
  const [chatHarshness, setChatHarshness] = useState<'diplomatic' | 'objective' | 'scalpel'>('objective');
  const [chatTransparency, setChatTransparency] = useState<'executive' | 'transparent' | 'blackbox'>('transparent');
  const [customInstructions, setCustomInstructions] = useState('');
  const [isGeneratingPersona, setIsGeneratingPersona] = useState(false);
  const [groundingEnabled, setGroundingEnabled] = useState(false);
  const [language, setLanguage] = useState<'ar' | 'darija' | 'en'>('ar');

  // Sync internal state with app settings when they change externally
  useEffect(() => {
    setChatModel(appSelectedModel);
  }, [appSelectedModel]);

  useEffect(() => {
    const settings = StorageManager.getSettings();
    setChatTone(settings.nadimTone || 'classical');
    setChatMethodology(settings.nadimMethodology || 'ibn_khaldun');
    setChatHarshness(settings.nadimHarshness || 'objective');
    setChatTransparency(settings.nadimTransparency || 'transparent');
    setCustomInstructions(settings.customInstructions || '');
    setLanguage(settings.language || 'ar');
  }, [isOpen]);

  // Speech Recognition / Voice Input states
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const recognitionRef = useRef<any>(null);

  const claimId = contextClaim?.id || 'general';

  // Load configuration and history
  useEffect(() => {
    const settings = StorageManager.getSettings();
    setChatModel(settings.selectedModel || appSelectedModel);
    setChatTone(settings.nadimTone || 'classical');
    setChatMethodology(settings.nadimMethodology || 'ibn_khaldun');
    setChatHarshness(settings.nadimHarshness || 'objective');
    setChatTransparency(settings.nadimTransparency || 'transparent');
    setCustomInstructions(settings.customInstructions || '');
    setLanguage(settings.language || 'ar');

    const saved = StorageManager.getChatHistory(claimId);
    if (saved) {
      setMessages(saved);
    } else {
      resetWelcomeMessage(settings.language || 'ar');
    }
  }, [contextClaim, claimId, appSelectedModel]);

  // Keep chatModel in sync if selectedModel prop changes
  useEffect(() => {
    setChatModel(appSelectedModel);
  }, [appSelectedModel]);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      
      // Select speech language based on app language
      rec.onstart = () => setIsListening(true);
      rec.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        setInput(prev => prev ? prev + ' ' + text : text);
      };
      rec.onerror = (e: any) => {
        console.error("Speech recognition error:", e);
        setIsListening(false);
      };
      rec.onend = () => setIsListening(false);
      recognitionRef.current = rec;
    }
  }, []);

  const resetWelcomeMessage = (lang: 'ar' | 'darija' | 'en') => {
    let content = '';
    if (lang === 'en') {
      content = contextClaim
        ? `Welcome, I am Nadim, the historical companion of Al-Mizan. Do you have a deeper query regarding "${contextClaim.title}" or its sources?`
        : 'Welcome, I am Nadim, the historical companion of Al-Mizan. Ask me any question on Islamic history, orientalism, and historical truth.';
    } else if (lang === 'darija') {
      content = contextClaim
        ? `مرحباً بيك، أنا النديم خادم ميزان التاريخ. عندك شي سؤال ولا بغيتي تفهم كتر على هاد القضية ديال "${contextClaim.title}" والمصادر ديالها؟`
        : 'أهلاً بيك، أنا النديم رفيقك ف ميزان التاريخ. سولني على أي حاجة بغيتي تفهمها ف تاريخ الإسلام، الاستشراق، ولا التدقيق د الروايات.';
    } else {
      content = contextClaim
        ? `أهلاً بك، أنا النديم خادم الميزان. هل لديك استفسار أعمق عن قضية "${contextClaim.title}" أو مراجعها ودقة رواياتها؟`
        : 'أهلاً بك، أنا النديم رفيقك في ميزان التاريخ. هل لديك استفسار أعمق عن وقائع التاريخ الإسلامي، أو كواليس المدارس الاستشراقية؟';
    }

    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content,
      },
    ]);
  };

  // Save chat history when messages change and it's not currently API loading
  useEffect(() => {
    if (messages.length > 1 && !loading) {
      StorageManager.saveChatHistory(claimId, messages);
    }
  }, [messages, claimId, loading]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const toggleListening = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.lang = language === 'en' ? 'en-US' : language === 'darija' ? 'ar-MA' : 'ar-SA';
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error("Failed to start speech recognition:", err);
      }
    }
  };

  async function handleSend(customText?: string, overrideHistory?: ChatMessage[]) {
    const textToSend = customText || input;
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const startTime = Date.now();
    const baseHistory = overrideHistory || messages;
    const userMessage: ChatMessage = { id: Date.now().toString(), role: 'user', content: trimmed };
    const newMessages = [...baseHistory, userMessage];
    setMessages(newMessages);
    if (!customText && !overrideHistory) setInput('');
    setLoading(true);

    const assistantMsgId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, { 
      id: assistantMsgId, 
      role: 'assistant', 
      content: '',
      thoughts: [],
      isThinking: deepThinkingEnabled || chatTransparency === 'blackbox',
      thinkingTimeSeconds: 0
    }]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          messages: newMessages, 
          contextClaim, 
          model: chatModel,
          nadimTone: chatTone,
          nadimMethodology: chatMethodology,
          nadimHarshness: chatHarshness,
          nadimTransparency: chatTransparency,
          deepThinking: deepThinkingEnabled,
          customInstructions,
          grounding: groundingEnabled,
          providerKeys: StorageManager.getSettings().providerKeys
        }),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = 'عذراً، تعثرت استعادة المخطوطة.';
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
        let finalContent = '';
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
                } else if (data.thought) {
                  const elapsed = Math.max(1, Math.round((Date.now() - startTime) / 1000));
                  setMessages(prev => prev.map(msg => 
                    msg.id === assistantMsgId ? { 
                      ...msg, 
                      thoughts: [...(msg.thoughts || []), data.thought],
                      isThinking: true,
                      thinkingTimeSeconds: elapsed
                    } : msg
                  ));
                } else if (data.text) {
                  finalContent += data.text;
                  const elapsed = Math.max(1, Math.round((Date.now() - startTime) / 1000));
                  setMessages(prev => prev.map(msg => 
                    msg.id === assistantMsgId ? { 
                      ...msg, 
                      content: finalContent,
                      thinkingTimeSeconds: msg.thinkingTimeSeconds || elapsed
                    } : msg
                  ));
                }
              } catch (e) {
                console.error("Error parsing stream chunk", e, dataStr);
              }
            }
          }
        }
      }
    } catch (err: any) {
      setMessages(prev => prev.map(msg => 
        msg.id === assistantMsgId ? { ...msg, content: err.message || 'عذراً، تعثرت استعادة المخطوطة. هل يمكنك إعادة المحاولة؟' } : msg
      ));
    } finally {
      setLoading(false);
      const totalElapsed = Math.max(1, Math.round((Date.now() - startTime) / 1000));
      setMessages(prev => prev.map(msg => 
        msg.id === assistantMsgId ? { 
          ...msg, 
          isThinking: false, 
          thinkingTimeSeconds: msg.thinkingTimeSeconds || totalElapsed 
        } : msg
      ));
    }
  }

  const handleEditSubmit = (msgId: string, newContent: string) => {
    const index = messages.findIndex(m => m.id === msgId);
    if (index === -1) return;
    const historyBefore = messages.slice(0, index);
    handleSend(newContent, historyBefore);
  };

  const handleRegenerate = (msgId: string) => {
    const index = messages.findIndex(m => m.id === msgId);
    if (index <= 0) return; // Cannot regenerate if it's the very first message without a prior user prompt
    const historyBefore = messages.slice(0, index - 1);
    const userMsgToResend = messages[index - 1];
    if (userMsgToResend && userMsgToResend.role === 'user') {
      handleSend(userMsgToResend.content, historyBefore);
    }
  };

  const handleClearHistory = () => {
    if (confirm(language === 'en' ? 'Are you sure you want to clear chat history?' : 'هل أنت متأكد من رغبتك في حذف سجل المحادثة؟')) {
      StorageManager.saveChatHistory(claimId, []);
      resetWelcomeMessage(language);
    }
  };

  const handleDownloadLog = () => {
    const text = messages.map(m => `[${m.role === 'user' ? 'المستخدم' : 'النديم'}]\n${m.content}\n\n`).join('---\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mizan-nadim-chat-${claimId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleGeneratePersona = async () => {
    setIsGeneratingPersona(true);
    try {
      const res = await fetch('/api/generate-persona', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language,
          methodology: chatMethodology,
          tone: chatTone,
          harshness: chatHarshness,
          transparency: chatTransparency
        })
      });
      if (res.ok) {
        const data = await res.json();
        setCustomInstructions(data.persona);
        if (onSettingsChange) {
          onSettingsChange({ customInstructions: data.persona });
        } else {
          StorageManager.saveSettings({ customInstructions: data.persona });
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingPersona(false);
    }
  };

  // Pre-defined quick prompt recommendations
  const quickPrompts = contextClaim 
    ? [
        { label: language === 'en' ? "What are the primary sources?" : language === 'darija' ? "شنو هما المصادر د الرواية؟" : "ما هي مصادر هذه الرواية؟", query: `ما هي المصادر التاريخية الأساسية التي روت قضية "${contextClaim.title}"، وما درجة صحتها وأسانيدها؟` },
        { label: language === 'en' ? "Is there Western criticism?" : language === 'darija' ? "شنو قالو المستشرقين عليها؟" : "هل هناك نقد غربي/استشراقي؟", query: `كيف تناولت مدارس الاستشراق المعاصرة أو الكلاسيكية قضية "${contextClaim.title}" وما النقد الموجه لها؟` },
        { label: language === 'en' ? "Summarize the final verdict" : language === 'darija' ? "لخص لي الحكم دغيا." : "لخص لي الحكم بنقاط موجزة", query: `لخص لي حقيقة قضية "${contextClaim.title}" في نقاط موجزة مع ذكر الخلاصة التاريخية المحققة.` }
      ]
    : [
        { label: "حقيقة حرق مكتبة الإسكندرية", query: "هل أحرق المسلمون بقيادة عمرو بن العاص مكتبة الإسكندرية عند فتح مصر؟" },
        { label: "هل أسلم نابليون بونابرت؟", query: "هل حقاً اعتنق نابليون بونابرت الإسلام خلال الحملة الفرنسية على مصر، أم كان ذلك تكتيكاً سياسياً؟" },
        { label: "عدالة هارون الرشيد", query: "هل كان الخليفة العباسي هارون الرشيد يقضي وقته بين مجالس اللهو والجواري كما يُصور في روايات الغرب القديمة؟" }
      ];

  const handleDownloadChat = () => {
    if (messages.length === 0) return;
    
    let content = `--- Mizan Chat History ---\n\n`;
    messages.forEach(msg => {
      content += `[${msg.role === 'user' ? 'User' : 'Nadim'}]:\n${msg.content}\n\n`;
    });
    
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Nadim_Chat_History_${new Date().getTime()}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const hasMessages = messages.length > 1;

  return (
    <>
      {/* Floating Messenger Launcher Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 z-40 bg-bg-panel border-2 border-gold-bright rounded-full p-4.5 text-gold-bright shadow-[0_0_20px_rgba(228,194,104,0.25)] hover:shadow-[0_0_25px_rgba(228,194,104,0.45)] hover:scale-110 active:scale-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-parchment ${isOpen ? 'scale-0 pointer-events-none' : 'scale-100'}`}
        aria-label="استشر النديم"
      >
        <div className="relative">
          <MessageSquare size={24} />
          <span className="absolute -top-1.5 -left-1.5 flex h-3.5 w-3.5">
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-gold"></span>
          </span>
        </div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 35, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 35, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 350, damping: 30 }}
            className="fixed bottom-6 right-6 z-50 w-[92vw] sm:w-[460px] h-[640px] max-h-[88vh] flex flex-col bg-bg-panel border border-border-panel shadow-[0_15px_40px_rgba(0,0,0,0.5)] rounded-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 bg-bg-panel2 border-b border-border-panel">
              <div className="flex items-center gap-3">
                <div className="bg-gold-bright/15 p-2 rounded-full text-gold-bright border border-gold-bright/20 shadow-inner">
                  <History size={19} className="animate-pulse" />
                </div>
                <div>
                  <h3 className="font-display text-parchment font-bold text-lg leading-none flex items-center gap-1.5">
                    النديم المساعد
                    <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  </h3>
                  <span className="font-ui text-muted-blue text-[11px] block mt-0.5">
                    {language === 'en' ? 'Mizan AI companion' : 'رفيق الميزان الذكي لدراسة التاريخ'}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {onSwitchToBorhan && (
                  <button
                    type="button"
                    onClick={onSwitchToBorhan}
                    className="text-[#c4b5fd] bg-[#8b5cf6]/20 hover:bg-[#8b5cf6]/30 border border-[#8b5cf6]/40 transition-colors px-2 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-sm"
                    title="الانتقال إلى مساعد برهان للتفكير الداخلي العميق"
                  >
                    <Zap size={15} className="text-[#a78bfa] animate-pulse" />
                    <span className="font-ui text-[11px] font-bold text-[#c4b5fd] hidden sm:inline">برهان</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsCognitiveModalOpen(true)}
                  className="text-gold-bright bg-gold-bright/10 hover:bg-gold-bright/20 border border-gold-bright/30 transition-colors px-2 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-sm"
                  title={language === 'en' ? 'Step-by-step Transparent Reasoning' : 'التفكير العميق الاستدلالي الشفاف خطوة بخطوة'}
                >
                  <BrainCircuit size={16} className={loading ? "animate-pulse text-gold-bright" : "text-gold-bright"} />
                  <span className="font-ui text-[11px] font-bold text-gold-bright hidden sm:inline">{language === 'en' ? 'Reasoning' : 'التفكير الشفاف'}</span>
                </button>
                <button
                  onClick={handleDownloadChat}
                  disabled={messages.length <= 1}
                  className="text-muted-blue hover:text-gold-bright transition-colors p-1.5 rounded-lg hover:bg-bg-panel disabled:opacity-30"
                  title={language === 'en' ? 'Download Chat' : 'تحميل المحادثة'}
                >
                  <Download size={18} />
                </button>
                <button
                  onClick={() => setIsAudioModalOpen(true)}
                  className="text-muted-blue hover:text-gold-bright transition-colors p-1.5 rounded-lg hover:bg-bg-panel"
                  title={language === 'en' ? 'Audio & Voice Engineering' : 'هندسة الصوت والأصوات المتقدمة'}
                >
                  <SlidersHorizontal size={18} />
                </button>
                <button
                  onClick={() => setShowSettings(!showSettings)}
                  className={`text-muted-blue hover:text-gold-bright transition-colors p-1.5 rounded-lg hover:bg-bg-panel ${showSettings ? 'text-gold-bright bg-bg-panel' : ''}`}
                  title={language === 'en' ? 'Companion Settings' : 'خصائص وميزات المساعد'}
                >
                  <Settings size={18} />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-muted-blue hover:text-rubric transition-colors p-1.5 rounded-lg hover:bg-bg-panel"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Quick Settings Drawer */}
            <AnimatePresence>
              {showSettings && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="bg-bg-panel2 border-b border-border-panel px-5 py-4 overflow-y-auto custom-scroll max-h-[60vh] font-ui text-parchment"
                >
                  <div className="flex flex-col gap-3.5">
                    {/* Model Switcher */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[12px] text-muted-blue">{language === 'en' ? 'AI Model:' : 'نموذج الذكاء:'}</span>
                        <button 
                          onClick={onRefreshModels}
                          disabled={loadingModels}
                          className="flex items-center gap-1 text-[11px] text-gold-bright hover:text-parchment hover:bg-gold-bright/15 bg-gold-bright/10 px-2 py-0.5 rounded-md border border-gold-bright/25 font-bold transition-all disabled:opacity-50 cursor-pointer"
                          title={language === 'en' ? 'Refresh available models list' : 'تحديث قائمة النماذج المتاحة'}
                        >
                          <RefreshCw size={11} className={loadingModels ? "animate-spin" : ""} />
                          <span>{language === 'en' ? 'Refresh' : 'تحديث النماذج'}</span>
                        </button>
                      </div>
                        <div className="relative max-w-[240px] w-full">
                          {loadingModels && (
                            <RefreshCw size={10} className="absolute -top-3 right-0 animate-spin text-gold-bright" />
                          )}
                          <select
                            value={chatModel}
                            onChange={(e) => {
                              const newModel = e.target.value;
                              setChatModel(newModel);
                              if (onSettingsChange) {
                                onSettingsChange({ selectedModel: newModel });
                              } else {
                                StorageManager.saveSettings({ selectedModel: newModel });
                              }
                            }}
                            className="w-full bg-bg-panel border border-border-panel text-[12px] text-parchment py-1.5 pl-7 pr-3 rounded-lg focus:outline-none focus:border-gold-bright appearance-none cursor-pointer"
                          >
                            {models.length > 0 ? (
                              models.map((m, idx) => {
                                const name = m.name.replace('models/', '');
                                return (
                                  <option key={`${name}-${idx}`} value={name} className="bg-bg-panel text-parchment py-2 font-mono">
                                    {name}
                                  </option>
                                );
                              })
                            ) : (
                              <>
                                <option value="gemini-3.6-flash">gemini-3.6-flash</option>
                                <option value="gemini-3.1-pro-preview">gemini-3.1-pro-preview</option>
                              </>
                            )}
                          </select>
                          <ChevronDown size={14} className="absolute left-2.5 top-2.5 text-muted-blue pointer-events-none" />
                        </div>
                    </div>

                    {/* Nadim Tone Switcher */}
                    <div className="space-y-2 border-t border-border-panel/50 pt-2.5">
                      <span className="text-[12px] text-muted-blue block">{language === 'en' ? 'Nadim Persona' : 'شخصية ونبرة نديم:'}</span>
                      <div className="grid grid-cols-4 gap-1.5 bg-bg-panel p-1 rounded-lg border border-border-panel">
                        {[
                          { id: 'classical', label: 'بليغ' },
                          { id: 'academic', label: 'أكاديمي' },
                          { id: 'simplified', label: 'مبسط' },
                          { id: 'critical', label: 'ناقد' },
                          { id: 'poetic', label: 'شاعر' },
                          { id: 'sage', label: 'حكيم' },
                          { id: 'chronicler', label: 'مؤرخ' }
                        ].map((t) => (
                          <button
                            key={t.id}
                            onClick={() => {
                              setChatTone(t.id as any);
                              if (onSettingsChange) {
                                onSettingsChange({ nadimTone: t.id as any });
                              } else {
                                StorageManager.saveSettings({ nadimTone: t.id as any });
                              }
                            }}
                            className={`px-1 py-1.5 text-[10px] rounded-md transition-all font-medium ${
                              chatTone === t.id 
                                ? 'bg-gold-bright text-ink font-bold shadow-sm' 
                                : 'text-muted-blue hover:text-parchment'
                            }`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Nadim Configuration Grid */}
                    <div className="grid grid-cols-2 gap-3 border-t border-border-panel/50 pt-2.5">
                      {/* Methodology */}
                      <div className="space-y-1.5">
                        <span className="text-[11px] text-muted-blue">{language === 'en' ? 'Methodology' : 'المدرسة التاريخية:'}</span>
                        <div className="relative">
                          <select
                            value={chatMethodology}
                            onChange={(e) => {
                              const v = e.target.value as any;
                              setChatMethodology(v);
                              if (onSettingsChange) {
                                onSettingsChange({ nadimMethodology: v });
                              } else {
                                StorageManager.saveSettings({ nadimMethodology: v });
                              }
                            }}
                            className="w-full bg-bg-panel border border-border-panel text-[11px] text-parchment py-1.5 pl-6 pr-2 rounded-lg focus:outline-none focus:border-gold-bright appearance-none cursor-pointer"
                          >
                            <option value="ibn_khaldun">الخلدونية (النقد العقلاني)</option>
                            <option value="annales">الحوليات (الجغرافيا والمجتمع)</option>
                            <option value="isnad">الجرح والتعديل (الإسناد)</option>
                            <option value="orientalist">الاستشراقية (النقد الفيلولوجي)</option>
                          </select>
                          <ChevronDown size={12} className="absolute left-2 top-2 text-muted-blue pointer-events-none" />
                        </div>
                      </div>

                      {/* Harshness */}
                      <div className="space-y-1.5">
                        <span className="text-[11px] text-muted-blue">{language === 'en' ? 'Critique Level' : 'حدّة النقد:'}</span>
                        <div className="relative">
                          <select
                            value={chatHarshness}
                            onChange={(e) => {
                              const v = e.target.value as any;
                              setChatHarshness(v);
                              if (onSettingsChange) {
                                onSettingsChange({ nadimHarshness: v });
                              } else {
                                StorageManager.saveSettings({ nadimHarshness: v });
                              }
                            }}
                            className="w-full bg-bg-panel border border-border-panel text-[11px] text-parchment py-1.5 pl-6 pr-2 rounded-lg focus:outline-none focus:border-gold-bright appearance-none cursor-pointer"
                          >
                            <option value="diplomatic">الدبلوماسي (تصحيح هادئ)</option>
                            <option value="objective">الموضوعي (نقد متوازن)</option>
                            <option value="scalpel">المُشرط (تفكيك صارم)</option>
                          </select>
                          <ChevronDown size={12} className="absolute left-2 top-2 text-muted-blue pointer-events-none" />
                        </div>
                      </div>
                    </div>

                    {/* Transparency */}
                    <div className="space-y-1.5 border-t border-border-panel/50 pt-2.5">
                      <span className="text-[11px] text-muted-blue flex items-center gap-1"><Terminal size={12} /> {language === 'en' ? 'Transparency Mode' : 'الشفافية والكواليس:'}</span>
                      <div className="flex bg-bg-panel rounded-lg border border-border-panel p-1">
                        {[
                          { id: 'executive', label: 'الخلاصة فقط' },
                          { id: 'transparent', label: 'كشف المصادر' },
                          { id: 'blackbox', label: 'كشف الصندوق الأسود (العمليات)' }
                        ].map(t => (
                          <button
                            key={t.id}
                            onClick={() => {
                              setChatTransparency(t.id as any);
                              if (onSettingsChange) {
                                onSettingsChange({ nadimTransparency: t.id as any });
                              } else {
                                StorageManager.saveSettings({ nadimTransparency: t.id as any });
                              }
                            }}
                            className={`flex-1 py-1.5 text-[10px] rounded-md transition-all font-medium text-center ${
                              chatTransparency === t.id 
                                ? 'bg-gold-bright/20 text-gold-bright font-bold' 
                                : 'text-muted-blue hover:text-parchment'
                            }`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Custom Instructions */}
                    <div className="space-y-2 border-t border-border-panel/50 pt-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-muted-blue flex items-center gap-1">
                          <Terminal size={12} /> {language === 'en' ? 'Custom System Instructions' : 'التعليمات المخصصة (System Prompt):'}
                        </span>
                        <button
                          onClick={handleGeneratePersona}
                          disabled={isGeneratingPersona}
                          className="text-[10px] bg-gold-bright/10 text-gold-bright border border-gold-bright/30 hover:bg-gold-bright/20 px-2 py-0.5 rounded flex items-center gap-1 transition-all disabled:opacity-50"
                        >
                          <Sparkles size={10} />
                          {isGeneratingPersona ? (language === 'en' ? 'Generating...' : 'جاري التوليد...') : (language === 'en' ? 'Smart Generate' : 'توليد ذكي')}
                        </button>
                      </div>
                      <textarea
                        value={customInstructions}
                        onChange={(e) => {
                          setCustomInstructions(e.target.value);
                          if (onSettingsChange) {
                            onSettingsChange({ customInstructions: e.target.value });
                          } else {
                            StorageManager.saveSettings({ customInstructions: e.target.value });
                          }
                        }}
                        placeholder={language === 'en' ? 'Add any specific rules or background persona for Nadim...' : 'أضف تعليمات محددة أو قواعد شخصية للمساعد للالتزام بها...'}
                        className="w-full h-16 bg-bg-panel border border-border-panel text-parchment text-[11px] p-2 rounded-lg focus:outline-none focus:border-gold-bright resize-none placeholder-muted-blue/50 custom-scroll"
                        dir={language === 'en' ? 'ltr' : 'rtl'}
                      />
                    </div>

                    {/* Google Grounding Web Switch */}
                    <div className="flex items-center justify-between py-1.5 border-t border-border-panel/50">
                      <div className="flex items-center gap-2">
                        <Globe size={15} className={groundingEnabled ? "text-emerald-400 animate-spin" : "text-muted-blue"} />
                        <div className="flex flex-col">
                          <span className="text-[12px] font-bold flex items-center gap-1.5">
                            {language === 'en' ? 'Google Search Grounding' : 'تفعيل غوغل غراوندينغ للدردشة'}
                            <span className="bg-emerald-500/10 text-emerald-400 text-[9px] font-normal px-1.5 py-0.2 rounded border border-emerald-500/20">جديد</span>
                          </span>
                          <span className="text-[10px] text-muted-blue/70">{language === 'en' ? 'Nadim queries the web in real-time' : 'يبحث في الويب لحظياً لتحديث معلوماته ومصادره'}</span>
                        </div>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={groundingEnabled} 
                          onChange={(e) => setGroundingEnabled(e.target.checked)}
                          className="sr-only peer" 
                        />
                        <div className="w-9 h-5 bg-bg-panel peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-muted-blue peer-checked:after:bg-parchment after:border-border-panel after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-gold-bright"></div>
                      </label>
                    </div>

                    {/* App Language Switch */}
                    <div className="flex items-center justify-between gap-2 border-t border-border-panel/50 pt-2.5">
                      <span className="text-[12px] text-muted-blue">{language === 'en' ? 'Dialogue Language' : 'لغة الحوار والمخرجات:'}</span>
                      <div className="flex bg-bg-panel p-0.5 rounded-lg border border-border-panel">
                        {(['ar', 'darija', 'en'] as const).map((langOption) => (
                          <button
                            key={langOption}
                            onClick={() => {
                              setLanguage(langOption);
                              StorageManager.saveSettings({ language: langOption });
                              resetWelcomeMessage(langOption);
                            }}
                            className={`px-3 py-1 text-[11px] rounded-md transition-all font-medium ${
                              language === langOption 
                                ? 'bg-gold-bright text-ink font-bold shadow-sm' 
                                : 'text-muted-blue hover:text-parchment'
                            }`}
                          >
                            {langOption === 'ar' ? 'العربية' : langOption === 'darija' ? 'الدارجة' : 'English'}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Maintenance Tools */}
                    <div className="flex items-center justify-between border-t border-border-panel/50 pt-3">
                      <button
                        onClick={handleDownloadLog}
                        className="text-[11px] text-muted-blue hover:text-gold-bright flex items-center gap-1 bg-bg-panel px-2.5 py-1.5 rounded-lg border border-border-panel"
                      >
                        <Download size={12} />
                        <span>تحميل المحادثة (.txt)</span>
                      </button>
                      <button
                        onClick={handleClearHistory}
                        className="text-[11px] text-rubric hover:text-red-400 flex items-center gap-1 bg-bg-panel px-2.5 py-1.5 rounded-lg border border-border-panel"
                      >
                        <RefreshCw size={12} />
                        <span>مسح المحادثة بالكامل</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Messages Scroll Container */}
            <div className="flex-1 overflow-y-auto p-4 custom-scroll flex flex-col gap-4 bg-bg-deep/40 relative">
              
              {/* Dynamic Information Banner if grounding enabled */}
              {groundingEnabled && (
                <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-3 text-[11.5px] text-emerald-300 leading-relaxed font-ui flex gap-2">
                  <Globe size={14} className="shrink-0 mt-0.5 text-emerald-400 animate-pulse" />
                  <span>{language === 'en' ? 'Live Search Grounding active: Nadim will verify web sources automatically' : 'وضع التدقيق المباشر مفعّل: سيقوم المساعد بالتقصي في غوغل والتحقق من مصادر كلامه فوراً.'}</span>
                </div>
              )}

              {messages.map((msg, idx) => (
                <AssistantMessage 
                  key={msg.id} 
                  msg={msg} 
                  language={language} 
                  onEditSubmit={handleEditSubmit}
                  onRegenerate={handleRegenerate}
                  isLastUser={idx === messages.length - 1}
                />
              ))}

              {loading && messages[messages.length - 1]?.role !== 'assistant' && (
                <div className="flex justify-start">
                  <div className="max-w-[85%] rounded-2xl px-4 py-2.5 bg-bg-panel2 border border-border-panel text-muted-blue rounded-tr-sm font-ui flex gap-1.5 items-center">
                    <Sparkles size={14} className="animate-spin text-gold-bright" />
                    <span>
                      {groundingEnabled 
                        ? (language === 'en' ? 'Querying Google Search & analyzing sources...' : 'يستعلم في محرك البحث غوغل ويحقق الروايات...')
                        : (language === 'en' ? 'Reading manuscripts & composing...' : 'يقرأ المخطوطات والقرائن...')}
                    </span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Prompts Panel (Shown if no messages generated by user yet) */}
            {!hasMessages && (
              <div className="px-4 py-2 bg-bg-panel2/50 border-t border-border-panel">
                <span className="block text-[10.5px] text-muted-blue mb-2 font-ui flex items-center gap-1">
                  <Sparkles size={11} className="text-gold" />
                  <span>{language === 'en' ? 'Suggested starting queries:' : 'أسئلة مقترحة للبداية من المصدر:'}</span>
                </span>
                <div className="flex flex-wrap gap-2 mb-1">
                  {quickPrompts.map((prompt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSend(prompt.query)}
                      className="text-[11.5px] bg-bg-panel border border-border-panel hover:border-gold-bright/40 text-parchment hover:text-gold-bright px-3 py-1.5 rounded-lg transition-all text-right cursor-pointer"
                    >
                      {prompt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input Bar */}
            <div className="p-4 border-t border-border-panel bg-bg-panel2">
              <div className="flex gap-2 items-center">
                
                {/* Deep Thinking / Réflexion Toggle Button */}
                <button
                  type="button"
                  onClick={() => setDeepThinkingEnabled(!deepThinkingEnabled)}
                  className={`px-2.5 py-2 rounded-xl border text-[11.5px] font-bold font-ui flex items-center gap-1.5 transition-all cursor-pointer ${
                    deepThinkingEnabled 
                      ? 'bg-gold-bright text-ink border-gold-bright shadow-[0_0_12px_rgba(228,194,104,0.3)] font-extrabold' 
                      : 'bg-bg-panel border-border-panel text-muted-blue hover:text-parchment hover:border-gold-bright/30'
                  }`}
                  title={language === 'en' ? 'Toggle Step-by-Step Transparent Reasoning' : 'تفعيل/إلغاء التفكير العميق الاستدلالي الشفاف'}
                >
                  <Brain size={15} className={deepThinkingEnabled ? 'animate-pulse' : ''} />
                  <span className="hidden xs:inline">{language === 'en' ? 'Réflexion' : 'التفكير العميق'}</span>
                  {deepThinkingEnabled && <span className="w-1.5 h-1.5 rounded-full bg-parchment animate-ping" />}
                </button>

                {/* Voice Input Button */}
                {speechSupported && (
                  <button
                    onClick={toggleListening}
                    className={`p-2.5 rounded-xl border transition-colors flex items-center justify-center ${
                      isListening 
                        ? 'bg-rubric/20 border-rubric text-rubric animate-pulse' 
                        : 'bg-bg-panel border-border-panel text-muted-blue hover:text-gold-bright hover:border-gold-bright/30'
                    }`}
                    title={isListening ? 'جارٍ الاستماع...' : 'تحدث للبحث بصوتك'}
                  >
                    {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                  </button>
                )}

                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder={
                    isListening 
                      ? (language === 'en' ? "Listening... speak now" : "جارٍ الاستماع... تحدث الآن") 
                      : (language === 'en' ? "Ask Nadim..." : language === 'darija' ? "سول النديم..." : "اسأل النديم عن وقائع التاريخ...")
                  }
                  disabled={loading}
                  className="flex-1 font-ui bg-bg-panel border border-border-panel rounded-xl px-4 py-2 text-parchment text-[14px] focus:outline-none focus:border-gold-bright focus:ring-1 focus:ring-gold-bright/30"
                />

                <SmartStarterButton
                  type="nadim_question"
                  currentInput={input}
                  context={contextClaim ? `${contextClaim.title || ''}: ${contextClaim.claim || ''}` : 'حوار تاريخي نقدي'}
                  selectedModel={chatModel || appSelectedModel}
                  onGenerated={(txt) => setInput(txt)}
                  variant="icon"
                  title={`توليد بداية أو سؤال ذكي بالسياق لنديم عبر (${chatModel || appSelectedModel})`}
                />

                <button
                  onClick={() => handleSend()}
                  disabled={loading || !input.trim()}
                  className="bg-gold-bright text-ink p-2.5 rounded-xl disabled:opacity-40 hover:bg-gold hover:scale-105 active:scale-95 transition-all focus:outline-none shadow-[0_0_12px_rgba(228,194,104,0.15)] cursor-pointer"
                >
                  <Send size={18} />
                </button>
              </div>
              
              {/* Active Voice recognition status */}
              {isListening && (
                <div className="flex items-center gap-1.5 mt-2 justify-center text-[10.5px] text-rubric font-ui animate-pulse">
                  <AlertCircle size={12} />
                  <span>{language === 'en' ? 'Listening carefully... click mic to finish speaking.' : 'جارٍ معالجة الصوت الحية والتحويل لنص... انقر الميكروفون للإنهاء.'}</span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cognitive Flow / Transparent Reasoning Modal */}
      <CognitiveFlowModal
        isOpen={isCognitiveModalOpen}
        onClose={() => setIsCognitiveModalOpen(false)}
        thoughts={
          messages.flatMap(m => m.thoughts || []).length > 0
            ? messages.flatMap(m => m.thoughts || [])
            : [
                "تحليل الاستعلام واستخراج الكيانات التاريخية وأطراف النزاع...",
                "استرجاع المصادر المعتمدة بميزان الأسانيد والروايات الشفهية...",
                "مقارنة الروايات الإسلامية بمكتشفات الاستشراق والنقد الفيلولوجي...",
                "وزن الأسانيد وتعيين أثر الانحياز العقدي والسياسي للرواة...",
                "صياغة التقرير المحقق والموزون بدقة الميزان الخلدونية."
              ]
        }
        live={loading}
        language={language}
        isRtl={language !== 'en'}
      />

      {/* Audio & Voice Engineering Modal */}
      <AudioSettingsModal
        isOpen={isAudioModalOpen}
        onClose={() => setIsAudioModalOpen(false)}
        settings={appSettings}
        onSettingsChange={(newSet) => setAppSettings(prev => ({ ...prev, ...newSet }))}
      />
    </>
  );
}
