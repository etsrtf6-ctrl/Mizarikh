import React, { useState, useRef } from 'react';
import { Sparkles, Loader2, RefreshCw } from 'lucide-react';
import { getNextUniqueSuggestions } from '../data';

interface SmartStarterButtonProps {
  type?: 'claim' | 'slide_topic' | 'slide_refine' | 'nadim_question' | 'borhan_question' | 'general';
  context?: string;
  currentInput?: string;
  onGenerated: (text: string) => void;
  selectedModel?: string;
  label?: string;
  variant?: 'pill' | 'icon' | 'compact' | 'badge';
  className?: string;
  title?: string;
  category?: string;
}

export const SmartStarterButton: React.FC<SmartStarterButtonProps> = ({
  type = 'claim',
  context = '',
  currentInput = '',
  onGenerated,
  selectedModel,
  label,
  variant = 'pill',
  className = '',
  title,
  category = 'all'
}) => {
  const [loading, setLoading] = useState(false);
  const seenItemsRef = useRef<string[]>([]);

  const handleGenerate = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (loading) return;

    setLoading(true);
    try {
      const response = await fetch('/api/smart-starter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          context,
          currentInput,
          model: selectedModel,
          exclude: seenItemsRef.current,
          category
        })
      });

      if (!response.ok) throw new Error('Generation failed');
      const data = await response.json();
      if (data && data.text) {
        seenItemsRef.current.push(data.text);
        onGenerated(data.text);
        return;
      }
    } catch (err) {
      console.warn('Smart starter fallback:', err);
    } finally {
      setLoading(false);
    }

    // Local guaranteed non-repeating fallback from rich registry
    const localNext = getNextUniqueSuggestions(1, seenItemsRef.current, category);
    if (localNext && localNext.length > 0) {
      const chosen = localNext[0];
      seenItemsRef.current.push(chosen);
      onGenerated(chosen);
    }
  };

  const defaultTitle = title || (
    selectedModel 
      ? `توليد بداية ذكية متصلة بنبض النقاش العام والواقع دون تكرار (${selectedModel.replace('models/', '')})` 
      : 'توليد بداية ذكية متزامنة مع الواقع دون تكرار'
  );

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={handleGenerate}
        disabled={loading}
        title={defaultTitle}
        className={`p-1.5 rounded-lg text-gold-bright/80 hover:text-gold-bright hover:bg-gold-bright/15 transition-all cursor-pointer disabled:opacity-50 ${className}`}
      >
        {loading ? <Loader2 size={15} className="animate-spin text-gold-bright" /> : <Sparkles size={15} />}
      </button>
    );
  }

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={handleGenerate}
        disabled={loading}
        title={defaultTitle}
        className={`inline-flex items-center gap-1 bg-gold-bright/10 hover:bg-gold-bright/20 border border-gold-bright/30 hover:border-gold-bright text-gold-bright px-2 py-0.5 rounded-md text-[11px] font-bold transition-all cursor-pointer disabled:opacity-50 ${className}`}
      >
        {loading ? <Loader2 size={11} className="animate-spin" /> : <Sparkles size={11} />}
        <span>{label || 'توليد بداية بالسياق ✨'}</span>
      </button>
    );
  }

  if (variant === 'badge') {
    return (
      <button
        type="button"
        onClick={handleGenerate}
        disabled={loading}
        title={defaultTitle}
        className={`inline-flex items-center gap-1.5 bg-bg-panel border border-gold-bright/30 hover:border-gold-bright text-gold-bright hover:bg-gold-bright/10 px-2.5 py-1 rounded-full text-xs font-semibold shadow-sm transition-all cursor-pointer disabled:opacity-50 ${className}`}
      >
        {loading ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
        <span>{label || 'بداية ذكية ✨'}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleGenerate}
      disabled={loading}
      title={defaultTitle}
      className={`inline-flex items-center gap-1.5 bg-gold-bright/15 hover:bg-gold-bright/25 border border-gold-bright/40 hover:border-gold-bright text-gold-bright px-3 py-1 rounded-full text-xs font-bold shadow-sm transition-all cursor-pointer disabled:opacity-50 ${className}`}
    >
      {loading ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
      <span>{label || 'توليد بداية بالسياق ✨'}</span>
    </button>
  );
};
