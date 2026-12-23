import { X, Sparkles, BookOpen, Share2, BookmarkPlus, BookmarkCheck, Copy, Check, Volume2, Square, Loader2, Star, Globe, Cpu, Download, FileText, Palette, Image, Scale, RefreshCw, Printer, AlertCircle, CheckCircle, Bookmark, ShieldAlert, History, BrainCircuit, Eye, EyeOff, SlidersHorizontal, Search, Layers, Home } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, useRef, useEffect } from 'react';
import { AnalysisResult } from '../types';
import { StorageManager, extractConfidence, extractVerdict, AppSettings } from '../lib/storage';
import { TRANSLATIONS, Language } from '../lib/translations';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { EvidenceScaleVisual } from './EvidenceScaleVisual';
import { SourceTooltip } from './SourceTooltip';
import { HISTORICAL_SOURCES } from '../lib/historicalSources';

import { ManuscriptVault } from './ManuscriptVault';

import { CognitiveTerminal } from './CognitiveTerminal';
import { CognitiveFlowChain } from './CognitiveFlowChain';
import { CognitiveFlowModal } from './CognitiveFlowModal';
import { AudioSettingsModal } from './AudioSettingsModal';
import { InteractiveReasoningChain } from './InteractiveReasoningChain';
import { ExportModal } from './ExportModal';

interface ComparisonPanelProps extends AnalysisResult {
  live?: boolean;
  onClose?: () => void;
  autoPlaySpeech?: boolean;
  selectedModel?: string;
  detailLevel?: 'brief' | 'standard' | 'academic';
  language?: Language;
  analysisDuration?: number | null;
  onUpdateResult?: (updated: Partial<AnalysisResult>, query: string) => void;
  onOpenSlideStudio?: (topic: string, sourceData?: any) => void;
  onOpenJury?: (claim: string) => void;
  onOpenImageStudio?: (topic: string) => void;
}

export function ComparisonPanel({ 
  title, 
  claim, 
  reality, 
  note, 
  verdict, 
  markdown, 
  confidenceRating,
  confidenceExplanation,
  thought: propThought,
  thoughts: propThoughts = [],
  deepResearchMarkdown,
  groundingMarkdown,
  biasScore,
  biasExplanation,
  contradictions,
  entities,
  citations,
  live = false, 
  onClose,
  autoPlaySpeech = false,
  selectedModel = 'gemini-3.6-flash',
  detailLevel = 'standard',
  language = 'ar',
  analysisDuration = null,
  onUpdateResult,
  onOpenSlideStudio,
  onOpenJury,
  onOpenImageStudio
}: ComparisonPanelProps) {
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Cognitive Flow Chain settings & modal state
  const [showCognitiveFlow, setShowCognitiveFlow] = useState<boolean>(true);
  const [isCognitiveModalOpen, setIsCognitiveModalOpen] = useState<boolean>(false);

  // Audio settings modal & audio playback refs
  const [isAudioModalOpen, setIsAudioModalOpen] = useState<boolean>(false);
  const [appSettings, setAppSettings] = useState<AppSettings>(() => StorageManager.getSettings());
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);

  // Auto-open modal smartly during processing if live mode is active
  useEffect(() => {
    if (live && propThoughts && propThoughts.length > 0 && showCognitiveFlow) {
      setIsCognitiveModalOpen(true);
    }
  }, [live]);

  // Grounding verification states
  const [groundingResult, setGroundingResult] = useState<string | null>(groundingMarkdown || null);
  useEffect(() => {
    setGroundingResult(groundingMarkdown || null);
  }, [groundingMarkdown]);
  const [groundingLoading, setGroundingLoading] = useState(false);
  const [groundingError, setGroundingError] = useState<string | null>(null);
  const [groundingThought, setGroundingThought] = useState<string | null>(null);
  const [groundingThoughts, setGroundingThoughts] = useState<string[]>([]);

  // Deep research states
  const [deepResearchResult, setDeepResearchResult] = useState<string | null>(deepResearchMarkdown || null);
  useEffect(() => {
    setDeepResearchResult(deepResearchMarkdown || null);
  }, [deepResearchMarkdown]);
  const [deepResearchLoading, setDeepResearchLoading] = useState(false);
  const [deepResearchError, setDeepResearchError] = useState<string | null>(null);
  const [deepResearchThought, setDeepResearchThought] = useState<string | null>(null);
  const [deepResearchThoughts, setDeepResearchThoughts] = useState<string[]>([]);
  const [pdfGenerating, setPdfGenerating] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const handleDownloadPDF = async () => {
    if (!reportRef.current) return;
    setPdfGenerating(true);
    try {
      const { default: html2canvas } = await import('html2canvas');
      const { jsPDF } = await import('jspdf');

      // Create a cloned version of the element for PDF export to customize styles
      const originalElement = reportRef.current;
      const canvas = await html2canvas(originalElement, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#F2E8D5', // More aged parchment
        logging: false,
        onclone: (clonedDoc) => {
          const el = clonedDoc.querySelector('[data-report-container]') as HTMLElement;
          if (el) {
            el.style.padding = '60px';
            el.style.border = '12px double #8B7355';
            el.style.borderRadius = '0px';
            el.style.maxHeight = 'none';
            el.style.overflow = 'visible';
            el.style.backgroundImage = 'radial-gradient(circle at 50% 50%, #F2E8D5 0%, #E6D5B8 100%)';
          }
        }
      });

      const imgData = canvas.toDataURL('image/png', 1.0);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [canvas.width, canvas.height]
      });

      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
      pdf.save(`${title || 'mizan-historical-report'}.pdf`);
    } catch (err) {
      console.error("PDF Generation failed:", err);
    } finally {
      setPdfGenerating(false);
    }
  };

  const handleCopyAsImage = async () => {
    if (!reportRef.current) return;
    try {
      const { default: html2canvas } = await import('html2canvas');
      const canvas = await html2canvas(reportRef.current, { 
        scale: 2, 
        useCORS: true, 
        backgroundColor: '#F2E8D5',
        onclone: (clonedDoc) => {
          const el = clonedDoc.querySelector('[data-report-container]') as HTMLElement;
          if (el) {
            el.style.maxHeight = 'none';
            el.style.overflow = 'visible';
          }
        }
      });
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        try {
          await navigator.clipboard.write([
            new ClipboardItem({ 'image/png': blob })
          ]);
          alert(language === 'en' ? 'Image copied to clipboard!' : 'تم نسخ المخطوطة كصورة للحافظة!');
        } catch (e) {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'mizan-investigation.png';
          a.click();
        }
      }, 'image/png');
    } catch (err) {
      console.error("Copy as image failed:", err);
    }
  };

  const handleGroundingVerify = async () => {
    if (!queryKey) return;
    setGroundingLoading(true);
    setGroundingError(null);
    setGroundingResult('');
    setGroundingThought(null);
    setGroundingThoughts([]);
    let groundingFullText = '';
    
    try {
      const response = await fetch('/api/grounding-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          claim: queryKey,
          model: selectedModel,
          language: language
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = 'فشل الاتصال بالخدمة';
        if (response.status === 429) {
          errorMessage = 'لقد تجاوزت عدد الطلبات المسموح به. يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.';
        } else {
          try {
            const errorData = JSON.parse(errorText);
            errorMessage = errorData.error || errorMessage;
          } catch (e) {
            errorMessage = errorText || errorMessage;
          }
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
                  setGroundingError(data.error);
                } else if (data.text) {
                  groundingFullText += data.text;
                  setGroundingResult(groundingFullText);
                } else if (data.thought) {
                  setGroundingThought(data.thought);
                  setGroundingThoughts(prev => [...prev.slice(-4), data.thought]);
                }
              } catch (e) {
                console.error("Error parsing grounding chunk", e);
              }
            }
          }
        }
      }
    } catch (err: any) {
      setGroundingError(err.message || 'حدث خطأ أثناء تدقيق الويب.');
    } finally {
      setGroundingLoading(false);
      if (onUpdateResult && queryKey) {
        onUpdateResult({ groundingMarkdown: groundingFullText }, queryKey);
      }
    }
  };

  const handleDeepResearch = async () => {
    if (!queryKey) return;
    setDeepResearchLoading(true);
    setDeepResearchError(null);
    setDeepResearchResult('');
    setDeepResearchThought(null);
    setDeepResearchThoughts([]);
    let researchFullText = '';
    
    try {
      const response = await fetch('/api/deep-research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          claim: queryKey,
          language: language
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = 'فشل بدء توليد البحث العميق';
        if (response.status === 429) {
          errorMessage = 'لقد تجاوزت عدد الطلبات المسموح به للبحث العميق. يرجى الانتظار قليلاً.';
        } else {
          try {
            const errorData = JSON.parse(errorText);
            errorMessage = errorData.error || errorMessage;
          } catch (e) {
            errorMessage = errorText || errorMessage;
          }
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
              const dataStr = line.slice(6).trim();
              if (dataStr === '[DONE]') break;
              try {
                // More robust JSON extraction for concatenated objects
                const extractJSONs = (str: string) => {
                  const objects = [];
                  let braceCount = 0;
                  let start = -1;
                  for (let i = 0; i < str.length; i++) {
                    if (str[i] === '{') {
                      if (braceCount === 0) start = i;
                      braceCount++;
                    } else if (str[i] === '}') {
                      braceCount--;
                      if (braceCount === 0 && start !== -1) {
                        objects.push(str.substring(start, i + 1));
                        start = -1;
                      }
                    }
                  }
                  return objects.length > 0 ? objects : [str];
                };

                const jsonStrs = extractJSONs(dataStr);
                
                for (const jsonStr of jsonStrs) {
                  try {
                    const data = JSON.parse(jsonStr);
                    if (data.error) {
                      setDeepResearchError(data.error);
                    } else if (data.text) {
                      researchFullText += data.text;
                      setDeepResearchResult(researchFullText);
                    } else if (data.finalResult) {
                      // If we got a final result and researchFullText is suspiciously short, use the final result
                      if (researchFullText.length < data.finalResult.length) {
                        researchFullText = data.finalResult;
                        setDeepResearchResult(researchFullText);
                      }
                    } else if (data.thought) {
                      setDeepResearchThought(data.thought);
                      setDeepResearchThoughts(prev => {
                        if (prev.includes(data.thought)) return prev;
                        return [...prev.slice(-40), data.thought];
                      });
                    }
                  } catch (innerE) {
                    console.error("Inner parse error", innerE, jsonStr);
                  }
                }
              } catch (e) {
                console.error("Error parsing research chunk", e, dataStr);
              }
            }
          }
        }
      }
    } catch (err: any) {
      console.error('Deep Research Error:', err);
      setDeepResearchError(err.message || 'Error occurred during research.');
    } finally {
      setDeepResearchLoading(false);
      if (onUpdateResult && queryKey) {
        onUpdateResult({ deepResearchMarkdown: researchFullText }, queryKey);
      }
    }
  };
  
  const [activeTab, setActiveTab] = useState<'analysis' | 'web' | 'research'>('analysis');

  const [ttsLoading, setTtsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const t = TRANSLATIONS[language];
  const isRtl = language !== 'en';

  const VERDICT_MAP = {
    myth: { label: t.mythLabel, color: 'text-rubric', border: 'border-rubric', bg: 'bg-rubric/10' },
    partial: { label: t.partialLabel, color: 'text-[#D97706]', border: 'border-[#D97706]', bg: 'bg-[#D97706]/10' },
    fact: { label: t.factLabel, color: 'text-[#059669]', border: 'border-[#059669]', bg: 'bg-[#059669]/10' },
    debate: { label: t.debateLabel, color: 'text-muted-blue', border: 'border-muted-blue', bg: 'bg-muted-blue/10' },
  };

  const queryKey = claim || markdown || '';

  // Sync saved status with StorageManager
  useEffect(() => {
    if (queryKey) {
      setSaved(StorageManager.isItemSaved(queryKey));
    }
  }, [queryKey]);

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  // Extract verdict and confidence level from markdown if present
  const extractedConfidence = markdown ? extractConfidence(markdown) : null;
  const extractedVerdict = markdown ? extractVerdict(markdown) : null;

  const finalRating = confidenceRating || extractedConfidence?.rating;
  const finalExplanation = confidenceExplanation || extractedConfidence?.explanation;

  const resolvedConfidence = finalRating ? {
    rating: finalRating,
    explanation: finalExplanation
  } : null;

  const resolvedVerdictKey = verdict || extractedVerdict?.key;
  const resolvedVerdict = resolvedVerdictKey ? VERDICT_MAP[resolvedVerdictKey] : null;

  // Helper to auto-link historical sources in markdown text
  const autoLinkSources = (text: string) => {
    if (!text) return '';
    let processed = text;
    // We sort keys by length descending to match longer titles first (e.g., "تاريخ الرسل والملوك" before "تاريخ")
    const sourceNames = Object.keys(HISTORICAL_SOURCES).sort((a, b) => b.length - a.length);
    
    sourceNames.forEach(name => {
      const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      // Look for the name not preceded by [ (to avoid double linking) 
      // and ensure it's not already inside a markdown link target
      const regex = new RegExp(`(?<!\\[)${escaped}(?!\\]|\\))`, 'g');
      processed = processed.replace(regex, `[${name}](source:${name})`);
    });
    return processed;
  };

  const MarkdownComponents = {
    a: ({ node, href, children, ...props }: any) => {
      if (href?.startsWith('source:')) {
        const sourceName = href.replace('source:', '');
        return (
          <SourceTooltip sourceName={sourceName}>
            {children}
          </SourceTooltip>
        );
      }
      return <a href={href} target="_blank" rel="noopener noreferrer" {...props}>{children}</a>;
    }
  };

  // Clean the markdown to avoid duplicate sections
  let cleanMarkdown = markdown || '';
  if (markdown) {
    if (extractedConfidence) {
      // Find the line containing the confidence info
      const lines = markdown.split('\n');
      const confLine = lines.find(line => line.includes('مؤشر الثقة') || line.includes('ثقة تاريخي') || line.includes('Confidence Index'));
      if (confLine) {
        const escaped = confLine.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
        const regex = new RegExp(`(?:\\r?\\n)*[\\-*\\s]*${escaped}(?:\\r?\\n)*`, 'g');
        cleanMarkdown = cleanMarkdown.replace(regex, '\n\n');
      }
    }
    if (extractedVerdict) {
      const lines = markdown.split('\n');
      const verdictLine = lines.find(line => line.includes('الحكم العام') || line.includes('General Verdict') || line.includes('الحكم'));
      if (verdictLine) {
        const escaped = verdictLine.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
        const regex = new RegExp(`(?:\\r?\\n)*[\\-*\\s]*${escaped}(?:\\r?\\n)*`, 'g');
        cleanMarkdown = cleanMarkdown.replace(regex, '\n\n');
      }
    }
    cleanMarkdown = cleanMarkdown.trim();
  }

  const getPlainText = () => {
    let text = cleanMarkdown || `${title ? `"${title}"\n` : ''}الدعوى: ${claim}\nالحقيقة: ${reality}`;
    if (resolvedConfidence) {
      const stars = '⭐'.repeat(resolvedConfidence.rating);
      text += `\n\n**مؤشر الثقة التاريخي:** ${stars}${resolvedConfidence.explanation ? ` (${resolvedConfidence.explanation})` : ''}`;
    }
    return text;
  };

  // Autoplay speech logic when results are fully finalized
  useEffect(() => {
    let active = true;
    if (autoPlaySpeech && !live && queryKey && (markdown || reality)) {
      const timer = setTimeout(() => {
        if (active && !isPlaying && !ttsLoading) {
          handleReadAloud();
        }
      }, 700);
      return () => {
        active = false;
        clearTimeout(timer);
      };
    }
  }, [autoPlaySpeech, live, queryKey, markdown, reality]);

  const handleCopy = () => {
    navigator.clipboard.writeText(getPlainText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const stopAudio = () => {
    if (audioCtxRef.current) {
      try { sourceNodeRef.current?.stop(); } catch {}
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

    const text = getPlainText();
    if (!text) return;

    setTtsLoading(true);
    const settings = StorageManager.getSettings();

    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text,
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
          const utterance = new SpeechSynthesisUtterance(text.replace(/[*#`_\-]/g, ''));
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
        const utterance = new SpeechSynthesisUtterance(text.replace(/[*#`_\-]/g, ''));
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

  const handleShare = async () => {
    const shareText = `${title || 'Mizan Al-Tariq Analysis'}\n\n${claim ? `Claim: ${claim}\n\n` : ''}${reality ? `Reality: ${reality}\n\n` : ''}${markdown || ''}\n\nInvestigated via Mizan Al-Tariq.`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: title || 'Mizan Al-Tariq Analysis',
          text: shareText,
          url: window.location.href
        });
      } catch (err) {
        console.warn("Error sharing:", err);
      }
    } else {
      // Fallback: Copy to clipboard
      handleCopy();
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const vData = verdict ? VERDICT_MAP[verdict] : null;

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-0.5 items-center justify-end" dir="ltr">
        {[1, 2, 3, 4, 5].map((s) => (
          <Star
            key={s}
            size={16}
            className={`${
              s <= rating 
                ? 'text-gold fill-gold' 
                : 'text-parchment/15 fill-transparent'
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ 
        opacity: 1, 
        y: 0,
        maxWidth: activeTab === 'research' || activeTab === 'web' ? '95vw' : '1200px'
      }}
      data-report-container="true"
      className={`bg-bg-panel2 rounded-xl p-7 shadow-[0_20px_50px_rgba(0,0,0,0.45)] relative flex flex-col border-[6px] border-double border-[#8B7355]/20 mx-auto transition-all duration-500 ${
        isRtl ? 'text-right' : 'text-left'
      } ${
        onClose ? 'max-h-[80vh] overflow-y-auto custom-scroll' : ''
      }`}
      dir={isRtl ? 'rtl' : 'ltr'}
      ref={reportRef}
    >
      {/* Decorative Corner Elements */}
      <div className="absolute top-0 right-0 w-16 h-16 border-t-4 border-r-4 border-gold/20 rounded-tr-xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-16 h-16 border-b-4 border-l-4 border-gold/20 rounded-bl-xl pointer-events-none" />
      
      {/* Official Seal of Truth (Visible in export) */}
      <div className="absolute -top-3 -right-3 w-14 h-14 bg-rubric/10 border-2 border-rubric/30 rounded-full flex items-center justify-center rotate-12 opacity-40 hover:opacity-100 transition-opacity z-10 pointer-events-none">
        <div className="w-11 h-11 border border-rubric/40 rounded-full flex flex-col items-center justify-center p-1 text-center">
          <Scale size={14} className="text-rubric" />
          <span className="text-[7px] font-bold text-rubric leading-none mt-1 uppercase tracking-tighter">Seal of<br/>Mizan</span>
        </div>
      </div>
      <div className={`flex justify-between items-start mb-4 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
        {live && (
          <div className="font-ui inline-flex items-center gap-1.5 text-[12px] text-rubric font-semibold">
            <Sparkles size={14} /> {language === 'en' ? 'Live Balance Result' : language === 'darija' ? 'نتيجة حيّة دابا' : 'نتيجة حيّة من الميزان'}
          </div>
        )}
        {!live && <div></div>}
        
        <div className={`flex gap-2.5 items-center ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
          <button
            onClick={() => setShowCognitiveFlow(!showCognitiveFlow)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[12px] font-medium transition-all ${
              showCognitiveFlow 
                ? 'bg-gold-bright/15 text-gold-bright border border-gold-bright/30' 
                : 'bg-parchment/5 text-parchment/50 hover:text-parchment/80 border border-transparent'
            }`}
            title={
              showCognitiveFlow
                ? (language === 'en' ? 'Disable Cognitive Flow' : 'تعطيل عرض سلسلة التدفق المعرفي')
                : (language === 'en' ? 'Enable Cognitive Flow' : 'تفعيل عرض سلسلة التدفق المعرفي')
            }
          >
            <BrainCircuit size={16} />
            <span className="hidden sm:inline font-ui">
              {language === 'en' ? 'Flow' : 'التدفق'}
            </span>
            {showCognitiveFlow ? <Eye size={13} className="text-gold-bright" /> : <EyeOff size={13} />}
          </button>

          <div className="w-px h-4 bg-parchment/10 mx-1"></div>

          <button
            onClick={handleReadAloud}
            disabled={ttsLoading}
            className={`text-parchment/60 hover:text-gold-bright transition-colors ${ttsLoading ? 'opacity-50' : ''}`}
            title={isPlaying ? t.stopAudio : t.playAudio}
          >
            {ttsLoading ? <Loader2 size={20} className="animate-spin" /> : isPlaying ? <Square size={18} className="fill-current text-rubric" /> : <Volume2 size={20} />}
          </button>

          <button
            onClick={() => setIsAudioModalOpen(true)}
            className="text-parchment/60 hover:text-gold-bright transition-colors p-1 rounded-md hover:bg-gold-bright/10"
            title={isRtl ? 'إعدادات الصوت والنبرة' : 'Audio & Voice Settings'}
          >
            <SlidersHorizontal size={17} />
          </button>
          
          <div className="w-px h-4 bg-parchment/10 mx-1"></div>

          {/* Unified Multi-Format Export Trigger (PDF, PPTX, Word, Images, Markdown, JSON) */}
          <button
            onClick={() => setIsExportModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1 bg-gold-bright/15 hover:bg-gold-bright/25 border border-gold-bright/40 text-gold font-bold rounded-lg text-[12px] transition-all cursor-pointer shadow-sm"
            title="تصدير وتنزيل بكافة الصيغ (PDF, Word, PowerPoint, Images, Markdown)"
          >
            <Download size={14} className="text-gold" />
            <span className="font-ui">تصدير</span>
          </button>

          <button
            onClick={() => {
              StorageManager.toggleSaveItem(
                queryKey,
                { title, claim, reality, note, verdict, markdown, confidenceRating: finalRating, confidenceExplanation: finalExplanation },
                selectedModel,
                detailLevel
              );
              setSaved(prev => !prev);
            }}
            className="text-parchment/60 hover:text-gold-bright transition-colors p-1"
            title={t.save}
          >
            {saved ? <BookmarkCheck size={18} className="text-gold-bright" /> : <BookmarkPlus size={18} />}
          </button>

          <button
            onClick={handleCopy}
            className="text-parchment/60 hover:text-gold-bright transition-colors p-1"
            title={t.copy}
          >
            {copied ? <Check size={18} className="text-gold-bright" /> : <Copy size={18} />}
          </button>

          {onClose && (
            <>
              <div className="w-px h-4 bg-parchment/10 mx-1"></div>
              <button
                onClick={onClose}
                className="text-parchment/60 hover:text-rubric transition-colors p-1 rounded-lg hover:bg-parchment/5 cursor-pointer"
                aria-label={t.close}
                title="إغلاق المحضر (Esc)"
              >
                <X size={20} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Dynamic Verification Header (Verdict & Confidence Rating) */}
      {(resolvedVerdict || resolvedConfidence) && (
        <div className={`flex flex-col sm:flex-row gap-4 items-start sm:items-stretch justify-between mb-6 border-b border-parchment/10 pb-5 ${isRtl ? 'text-right' : 'text-left'}`}>
          {/* General Verdict Badge */}
          {resolvedVerdict && (
            <div className="flex flex-col">
              <span className="text-[11px] font-bold text-parchment/40 mb-1.5 block font-ui">
                {language === 'en' ? 'Historical Verdict' : language === 'darija' ? 'الخلاصة د القضية' : 'الخلاصة التاريخية'}
              </span>
              <div className={`font-ui inline-flex items-center gap-1.5 border px-3 py-1.5 rounded-lg text-[13px] font-bold ${resolvedVerdict.color} ${resolvedVerdict.border} ${resolvedVerdict.bg}`}>
                <span>{resolvedVerdict.label}</span>
              </div>
            </div>
          )}

          {/* Historical Confidence Indicator */}
          {resolvedConfidence && (
            <div className={`flex-1 flex flex-col ${isRtl ? 'sm:border-r sm:pr-4' : 'sm:border-l sm:pl-4'} border-parchment/10`}>
              <span className="text-[11px] font-bold text-parchment/40 mb-1.5 block font-ui">{t.confidenceLabel}</span>
              <div className="flex flex-col gap-1">
                <div className={`flex items-center gap-2 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                  {renderStars(resolvedConfidence.rating)}
                  <span className="text-xs font-bold font-ui text-gold bg-gold/10 px-2 py-0.5 rounded-full border border-gold/20" dir="ltr">
                    {resolvedConfidence.rating} / 5
                  </span>
                  {resolvedConfidence.rating >= 4.5 && (
                    <span className="text-xs font-bold font-ui text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                      <CheckCircle size={12} />
                      High Confidence
                    </span>
                  )}
                </div>
                {resolvedConfidence.explanation && (
                  <p className="text-[12.5px] text-parchment/75 leading-relaxed font-ui mt-1 max-w-xl">
                    {resolvedConfidence.explanation}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Dynamic Evidence Weight Balance Scale */}
      {resolvedVerdictKey && (
        <EvidenceScaleVisual verdictKey={resolvedVerdictKey} language={language} />
      )}

      {analysisDuration !== null && analysisDuration > 0 && (
        <div className="mt-2 mb-4 flex items-center gap-1.5 text-[10px] text-parchment/40 font-ui justify-center opacity-70">
          <Cpu size={10} className={live ? 'animate-spin' : ''} />
          <span>{language === 'en' ? 'Processing Time:' : 'وقت المعالجة:'}</span>
          <span className="font-mono font-bold">{(analysisDuration / 1000).toFixed(2)}s</span>
          {live && <span className="animate-pulse">...</span>}
        </div>
      )}

      {/* Tab Navigation */}
      {!live && queryKey && (
        <div className="mt-8 border-t border-parchment/10 pt-6">
          <div className="flex flex-wrap items-center justify-center gap-2 p-1.5 bg-parchment/5 rounded-xl mb-6 max-w-2xl mx-auto">
            <button
              onClick={() => setActiveTab('analysis')}
              className={`flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-bold transition-all ${
                activeTab === 'analysis' 
                  ? 'bg-bg-panel2 text-parchment shadow-sm' 
                  : 'text-parchment/50 hover:text-parchment/70'
              }`}
            >
              <BookOpen size={15} />
              <span>{t.tabAnalysis}</span>
            </button>
            <button
              onClick={() => setActiveTab('web')}
              className={`flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-bold transition-all ${
                activeTab === 'web' 
                  ? 'bg-gold-bright text-parchment shadow-sm' 
                  : 'text-parchment/50 hover:text-parchment/70'
              }`}
            >
              <Globe size={15} />
              <span>{t.tabWebVerify}</span>
              {groundingResult && <div className="w-1.5 h-1.5 rounded-full bg-parchment/20 animate-pulse" />}
            </button>
            <button
              onClick={() => setActiveTab('research')}
              className={`flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-bold transition-all ${
                activeTab === 'research' 
                  ? 'bg-blue-600 text-white shadow-sm' 
                  : 'text-parchment/50 hover:text-parchment/70'
              }`}
            >
              <Cpu size={15} />
              <span>{t.tabDeepResearch}</span>
              {deepResearchResult && <div className="w-1.5 h-1.5 rounded-full bg-white/30 animate-pulse" />}
            </button>

            {/* Innovative Quick Action: Cross-Model Historical Jury */}
            {onOpenJury && (
              <button
                onClick={() => onOpenJury(queryKey || claim)}
                className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-bold bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-900 transition-all cursor-pointer"
                title="استدعاء هيئة تحكيم المؤرخين الرقميين عبر نماذج متعددة"
              >
                <Scale size={14} className="text-amber-700" />
                <span>هيئة التحكيم ⚖️</span>
              </button>
            )}

            {/* Quick Action: Historical Image Studio */}
            {onOpenImageStudio && (
              <button
                onClick={() => onOpenImageStudio(queryKey || claim)}
                className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-bold bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-900 transition-all cursor-pointer"
                title="توليد مخطوط تاريخي عبر Pollinations أو جلب وثائق أرشيفية"
              >
                <Palette size={14} className="text-emerald-700" />
                <span>مخطوط وصورة 🎨</span>
              </button>
            )}

            {/* Quick Action: Slide Presentation Studio */}
            {onOpenSlideStudio && (
              <button
                onClick={() => onOpenSlideStudio(queryKey || title, { title, claim, reality, note, verdict, markdown })}
                className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-bold bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-purple-900 transition-all cursor-pointer"
                title="تصدير وتحويل القضية لعرض شرائح تفاعلي أنيق"
              >
                <Layers size={14} className="text-purple-700" />
                <span>شرائح العرض 📽️</span>
              </button>
            )}
          </div>

          <div className="min-h-[200px]">
            {activeTab === 'analysis' && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                {live && (
                  <CognitiveTerminal thoughts={propThoughts} isRtl={isRtl} />
                )}
                {showCognitiveFlow && propThoughts && propThoughts.length > 0 && (
                  <div className={`my-4 ${isRtl ? 'rtl' : 'ltr'}`}>
                    <button
                      onClick={() => setIsCognitiveModalOpen(true)}
                      className="w-full flex items-center justify-between bg-gold-bright/10 hover:bg-gold-bright/20 border border-gold-bright/35 px-5 py-3 rounded-xl transition-all shadow-sm group focus:outline-none cursor-pointer"
                    >
                      <div className="flex items-center gap-3 text-gold-bright">
                        <BrainCircuit size={20} className="group-hover:scale-110 transition-transform" />
                        <span className="font-bold text-[14px]">
                          {language === 'en'
                            ? 'Cognitive Flow: How did we reach this verdict?'
                            : 'سلسلة التدفق المعرفي: كيف وصلنا لهذا الحكم؟'}
                        </span>
                        <span className="bg-gold-bright/20 text-gold-bright px-2 py-0.5 rounded-full text-[11px] font-mono">
                          {propThoughts.length} {language === 'en' ? 'steps' : 'خطوات'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-gold-bright text-[12.5px] font-bold">
                        <span>{language === 'en' ? 'View Logic Popup' : 'عرض النافذة التفاعلية'}</span>
                        <Sparkles size={16} className="group-hover:rotate-12 transition-transform" />
                      </div>
                    </button>
                  </div>
                )}

                {cleanMarkdown ? (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className={`markdown-body text-parchment leading-[1.9] ${isRtl ? 'rtl text-right' : 'ltr text-left'}`}
                  >
                    <Markdown 
                      remarkPlugins={[remarkGfm]}
                      components={MarkdownComponents}
                    >
                      {autoLinkSources(cleanMarkdown)}
                    </Markdown>

                    {/* Cognitive OS Features */}
                    {!live && (biasScore !== undefined || (contradictions && contradictions.length > 0) || (entities && entities.length > 0) || (citations && citations.length > 0)) && (
                      <div className="mt-12 space-y-8 border-t border-parchment/10 pt-8">
                        
                        {/* 1. Bias Scoring Module */}
                        {biasScore !== undefined && (
                          <div className="bg-white/50 border border-parchment/10 rounded-2xl p-6 shadow-sm">
                            <h4 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
                              <Scale size={18} className="text-gold-bright" />
                              <span>{language === 'en' ? 'Bias Analysis' : 'مؤشر الانحياز'}</span>
                            </h4>
                            <div className="flex flex-col md:flex-row items-center gap-6">
                              <div className="relative w-24 h-24 flex-shrink-0 flex items-center justify-center">
                                <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                                  <path
                                    className="text-parchment/10"
                                    strokeWidth="3"
                                    stroke="currentColor"
                                    fill="none"
                                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                  />
                                  <path
                                    className={biasScore > 50 ? 'text-rubric' : biasScore > 20 ? 'text-[#D97706]' : 'text-[#059669]'}
                                    strokeWidth="3"
                                    strokeDasharray={`${biasScore}, 100`}
                                    strokeLinecap="round"
                                    stroke="currentColor"
                                    fill="none"
                                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                  />
                                </svg>
                                <span className="absolute font-bold text-xl font-mono">{biasScore}%</span>
                              </div>
                              <div className="flex-1">
                                <p className="text-sm leading-relaxed text-parchment/80">
                                  {biasExplanation}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 2. Contradiction Detection System (Matrix) */}
                        {contradictions && contradictions.length > 0 && (
                          <div className="bg-[#FAF8F5] border border-parchment/10 rounded-2xl overflow-hidden shadow-sm">
                            <div className="bg-parchment/5 px-6 py-4 border-b border-parchment/10">
                              <h4 className="font-display font-bold text-lg flex items-center gap-2">
                                <History size={18} className="text-muted-blue" />
                                <span>{language === 'en' ? 'Contradiction Matrix' : 'مصفوفة التناقضات السردية'}</span>
                              </h4>
                            </div>
                            <div className="divide-y divide-ink/10">
                              {contradictions.map((c, i) => (
                                <div key={i} className="p-4 md:px-6 flex flex-col md:flex-row gap-4 hover:bg-white transition-colors">
                                  <div className="md:w-1/3 flex items-start gap-2">
                                    <BookOpen size={16} className="text-parchment/40 mt-1 flex-shrink-0" />
                                    <span className="font-bold text-sm text-parchment/90">{c.source}</span>
                                  </div>
                                  <div className="md:w-2/3 text-sm leading-relaxed text-parchment/75">
                                    {c.claim}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* 3. Knowledge Graph Entities */}
                        {entities && entities.length > 0 && (
                          <div className="bg-bg-panel2 border border-gold/20 rounded-2xl p-6 shadow-sm">
                            <h4 className="font-display font-bold text-lg mb-6 flex items-center gap-2">
                              <Search size={18} className="text-gold" />
                              <span>{language === 'en' ? 'Knowledge Map' : 'الخريطة المعرفية'}</span>
                            </h4>
                            <div className="flex flex-wrap gap-3">
                              {entities.map((entity, i) => (
                                <div key={i} className="group relative">
                                  <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-gold/30 rounded-full cursor-pointer hover:bg-gold/10 hover:border-gold transition-colors">
                                    <div className={`w-2 h-2 rounded-full ${
                                      entity.type === 'person' ? 'bg-blue-400' :
                                      entity.type === 'place' ? 'bg-green-400' :
                                      entity.type === 'book' ? 'bg-amber-600' : 'bg-purple-400'
                                    }`} />
                                    <span className="font-bold text-[13px]">{entity.name}</span>
                                  </div>
                                  
                                  {/* Tooltip side-panel simulation */}
                                  <div className="absolute opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 bg-white rounded-xl shadow-xl border border-parchment/10 p-4 pointer-events-none">
                                    <div className="text-[10px] font-bold text-parchment/40 uppercase tracking-widest mb-1">
                                      {entity.type}
                                    </div>
                                    <div className="font-bold text-sm mb-2">{entity.name}</div>
                                    <p className="text-xs text-parchment/70 leading-relaxed">
                                      {entity.context}
                                    </p>
                                    <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 border-[8px] border-transparent border-t-white" />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {/* 4. Manuscript Vault (Citations & Anchors) */}
                        {citations && citations.length > 0 && (
                          <ManuscriptVault citations={citations} />
                        )}

                      </div>
                    )}
                  </motion.div>
                ) : (
                  <div className="space-y-6">
                    {title && (
                      <h3 className={`font-display text-parchment text-2xl font-bold ${isRtl ? 'pr-1' : 'pl-1'}`}>{title}</h3>
                    )}
                    {claim && (
                      <div>
                        <div className="font-ui text-rubric font-bold text-[13px] tracking-wide mb-1.5">
                          {language === 'en' ? 'Common Claim' : language === 'darija' ? 'الشائعة اللي دايرة' : 'الدعوى الشائعة'}
                        </div>
                        <p className="text-parchment leading-[1.9] text-[17px]">{claim}</p>
                      </div>
                    )}
                    {reality && (
                      <div>
                        <div className="font-ui text-[#7A5E1F] font-bold text-[13px] tracking-wide mb-1.5">
                          {language === 'en' ? 'Documented Reality' : language === 'darija' ? 'الحقيقة اللي تابتة بالصح' : 'الحقيقة الموثّقة'}
                        </div>
                        <p className="text-parchment leading-[1.9] text-[17px]">{reality}</p>
                      </div>
                    )}
                  </div>
                )}

                {note && (
                  <div className={`font-ui flex gap-2 items-start bg-[rgba(155,47,62,0.07)] ${isRtl ? 'border-r-[3px]' : 'border-l-[3px]'} border-rubric p-3 rounded-md`}>
                    <BookOpen size={16} className="text-rubric shrink-0 mt-[3px]" />
                    <p className="text-[#4A3B22] text-[13.5px] leading-relaxed">{note}</p>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'web' && (
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
              >
                {!groundingResult && !groundingLoading && (
                  <div className="text-center py-8">
                    <div className="bg-gold/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-gold/20">
                      <Globe size={30} className="text-gold" />
                    </div>
                    <h5 className="font-display text-parchment font-bold text-lg mb-2">
                      {t.webVerifyTitle}
                    </h5>
                    <p className="text-parchment/60 text-sm max-w-sm mx-auto mb-6 leading-relaxed">
                      {t.webVerifyDesc}
                    </p>
                    <button
                      onClick={handleGroundingVerify}
                      className="bg-gold-bright text-parchment font-bold px-8 py-3 rounded-xl hover:scale-105 active:scale-95 transition-all shadow-md flex items-center gap-2 mx-auto"
                    >
                      <Globe size={18} />
                      <span>{t.webVerifyButton}</span>
                    </button>
                  </div>
                )}

                {(groundingResult || groundingLoading || groundingError || groundingThoughts.length > 0 || groundingThought) && (
                  <div className="space-y-4">
                    {(groundingThoughts.length > 0 || groundingThought || groundingLoading) && (
                      <InteractiveReasoningChain
                        thoughts={groundingThoughts.length > 0 ? groundingThoughts : (groundingThought ? [groundingThought] : [])}
                        currentThought={groundingThought}
                        isLoading={groundingLoading}
                        type="grounding"
                        language={language}
                        isRtl={isRtl}
                      />
                    )}
                    
                    {groundingError && (
                      <div className="text-rubric text-xs font-ui bg-rubric/5 p-4 rounded-lg border border-rubric/15">
                        {groundingError}
                      </div>
                    )}
                    
                    {groundingResult && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="markdown-body text-parchment text-[14px] leading-[1.8] bg-[#FAF8F5] p-6 rounded-2xl border border-gold/20 shadow-sm"
                      >
                        <Markdown 
                          remarkPlugins={[remarkGfm]}
                          components={MarkdownComponents}
                        >
                          {autoLinkSources(groundingResult)}
                        </Markdown>
                        {groundingLoading && (
                          <div className="flex items-center gap-1.5 justify-end mt-4 text-[10.5px] text-gold font-ui animate-pulse">
                            <Loader2 size={11} className="animate-spin" />
                            <span>{language === 'en' ? 'Updating live...' : 'يتم التحديث لحظياً...'}</span>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'research' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                {!deepResearchResult && !deepResearchLoading && !deepResearchError && (
                  <div className="text-center py-10 bg-white/30 rounded-2xl border border-parchment/5 shadow-inner">
                    <div className="bg-blue-600/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-blue-600/20">
                      <Sparkles size={30} className="text-blue-600" />
                    </div>
                    <h5 className="font-display text-parchment font-bold text-lg mb-2">
                      {t.deepResearchTitle}
                    </h5>
                    <p className="text-parchment/60 text-sm max-w-sm mx-auto mb-6 leading-relaxed">
                      {t.deepResearchDesc}
                    </p>
                    <button
                      onClick={handleDeepResearch}
                      className="bg-blue-600 text-white font-bold px-8 py-3 rounded-xl hover:scale-105 active:scale-95 transition-all shadow-md flex items-center gap-2 mx-auto"
                    >
                      <Sparkles size={18} />
                      <span>{t.deepResearchButton}</span>
                    </button>
                  </div>
                )}

                {(deepResearchResult || deepResearchLoading || deepResearchError || deepResearchThought || deepResearchThoughts.length > 0) && (
                  <div className="space-y-4">
                    {(deepResearchThoughts.length > 0 || deepResearchThought || deepResearchLoading) && (
                      <InteractiveReasoningChain
                        thoughts={deepResearchThoughts.length > 0 ? deepResearchThoughts : (deepResearchThought ? [deepResearchThought] : [])}
                        currentThought={deepResearchThought}
                        isLoading={deepResearchLoading}
                        type="research"
                        language={language}
                        isRtl={isRtl}
                      />
                    )}
                    
                    {deepResearchError && (
                      <div className="p-6 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 text-red-700 text-sm font-ui mb-6 shadow-sm">
                        <AlertCircle size={20} className="mt-0.5 shrink-0" />
                        <div>
                          <p className="font-bold mb-1">{language === 'en' ? 'Research Interrupted' : 'توقف البحث'}</p>
                          <p className="opacity-80">{deepResearchError}</p>
                        </div>
                      </div>
                    )}
                    
                    {deepResearchResult ? (
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 120 }}
                        data-report-container="research"
                        className="markdown-body text-parchment text-[15px] leading-[1.85] bg-white p-8 md:p-12 rounded-2xl border border-blue-100 shadow-xl min-h-[400px]"
                      >
                        <div id="research-report-content" className="w-full">
                          <Markdown 
                            remarkPlugins={[remarkGfm]}
                            components={MarkdownComponents}
                          >
                            {autoLinkSources(deepResearchResult)}
                          </Markdown>
                        </div>
                        
                        <div className="flex items-center gap-4 mt-12 pt-8 border-t border-blue-100 no-export">
                          <button 
                            onClick={() => {
                              navigator.clipboard.writeText(deepResearchResult);
                            }}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-sm font-bold shadow-sm"
                          >
                            <Copy size={16} />
                            <span>{language === 'en' ? 'Copy Report' : 'نسخ التقرير'}</span>
                          </button>
                          
                          <button 
                            onClick={async () => {
                              const reportElement = document.querySelector('[data-report-container="research"]');
                              if (!reportElement) {
                                console.error('PDF export failed: research-report-container not found');
                                alert('PDF export failed. Please try again.');
                                return;
                              }
                              
                              try {
                                const { jsPDF } = await import('jspdf');
                                const html2canvas = (await import('html2canvas')).default;
                                
                                const canvas = await html2canvas(reportElement as HTMLElement, {
                                  scale: 2,
                                  useCORS: true,
                                  backgroundColor: '#ffffff',
                                  logging: false,
                                  allowTaint: true
                                });
                                
                                const imgData = canvas.toDataURL('image/jpeg', 0.95);
                                if (imgData === 'data:,') {
                                  throw new Error('Canvas toDataURL failed - produced empty image');
                                }

                                const pdf = new jsPDF('p', 'mm', 'a4');
                                const pdfWidth = pdf.internal.pageSize.getWidth();
                                const pdfHeight = pdf.internal.pageSize.getHeight();
                                
                                // Calculate dimensions to fit width
                                const imgProps = pdf.getImageProperties(imgData);
                                const imgHeight = (imgProps.height * pdfWidth) / imgProps.width;
                                
                                let heightLeft = imgHeight;
                                let position = 0;
                                
                                // Add first page
                                pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, imgHeight, undefined, 'FAST');
                                heightLeft -= pdfHeight;
                                
                                // Add subsequent pages if content is longer than one page
                                while (heightLeft > 0) {
                                  position = heightLeft - imgHeight;
                                  pdf.addPage();
                                  pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, imgHeight, undefined, 'FAST');
                                  heightLeft -= pdfHeight;
                                }
                                
                                pdf.save(`Research_Report_${Date.now()}.pdf`);
                              } catch (err) {
                                console.error('PDF export failed:', err);
                                alert(`PDF export failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
                              }
                            }}
                            className="flex items-center gap-2 px-4 py-2 bg-bg-panel border border-border-panel text-parchment rounded-lg hover:bg-bg-panel2 transition-colors text-sm font-bold shadow-sm"
                          >
                            <Download size={16} />
                            <span>{language === 'en' ? 'Download PDF' : 'تحميل بصيغة PDF'}</span>
                          </button>
                        </div>

                        {deepResearchLoading && (
                          <div className="flex items-center gap-3 justify-end mt-10 pt-6 border-t border-blue-50 text-[11px] text-blue-600 font-bold font-ui animate-pulse">
                            <Loader2 size={14} className="animate-spin" />
                            <span>{language === 'en' ? 'Continuing academic synthesis...' : language === 'darija' ? 'كيستكمل فصول البحث...' : 'يتم استكمال صياغة فصول البحث...'}</span>
                          </div>
                        )}
                      </motion.div>
                    ) : (
                      !deepResearchLoading && !deepResearchError && (
                        <div className="text-center py-16 bg-white/30 rounded-2xl border border-blue-100/50 shadow-inner">
                          <div className="mb-4 opacity-20">
                            <Sparkles size={64} className="mx-auto text-blue-600" />
                          </div>
                          <div className="text-parchment/60 text-base font-bold font-ui mb-2">
                            {language === 'en' ? 'The study has concluded.' : 'انتهت الدراسة البحثية.'}
                          </div>
                          <p className="text-xs text-parchment/40 max-w-sm mx-auto italic leading-relaxed">
                            {language === 'en' 
                              ? 'The agent completed its investigation but did not produce a formal document. This can happen if the browser timed out or the search was too broad. Try a more specific claim.' 
                              : language === 'darija'
                                ? 'الوكيل كمل البحث ولكن مالقاش شي تقرير مفصل. هادشي يقدر يوقع إلا كان الكونيكسيون ثقيلة ولا البحث واسع بزاف. حاول تعاود المطلب بطريقة أدق.'
                                : 'انتهى الوكيل من التقصي والمراجعة ولكن لم يتم إنتاج وثيقة نهائية مكتملة. قد يكون ذلك بسبب انقطاع الاتصال أو اتساع نطاق البحث. حاول تعديل صياغة الدعوى لنتائج أدق.'}
                          </p>
                        </div>
                      )
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </div>
      )}

      {/* Cognitive Flow Modal Popup */}
      <CognitiveFlowModal
        isOpen={isCognitiveModalOpen}
        onClose={() => setIsCognitiveModalOpen(false)}
        thoughts={propThoughts}
        live={live}
        language={language}
        isRtl={isRtl}
      />

      {/* Audio & Voice Settings Modal */}
      <AudioSettingsModal
        isOpen={isAudioModalOpen}
        onClose={() => setIsAudioModalOpen(false)}
        settings={appSettings}
        onSettingsChange={(newSet) => setAppSettings(prev => ({ ...prev, ...newSet }))}
      />

      {/* Multi-Format Exporter Modal (PDF, Word DOCX, PowerPoint PPTX, PNG/JPG, Markdown, JSON) */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        title={title || claim || 'محضر تحقيق تاريخي'}
        caseResult={{
          title,
          claim,
          reality,
          note,
          verdict,
          markdown,
          confidenceRating,
          confidenceExplanation,
          contradictions,
          entities,
          citations
        }}
      />
    </motion.div>
  );
}
