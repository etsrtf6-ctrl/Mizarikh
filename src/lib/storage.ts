import { AnalysisResult, ChatMessage } from '../types';

export interface HistoryItem {
  id: string;
  query: string;
  result: AnalysisResult;
  model: string;
  timestamp: number;
  detailLevel: string;
  era?: string;
  tone?: string;
}

export interface SavedItem extends HistoryItem {}

export interface AppSettings {
  selectedModel: string;
  selectedProvider?: string;
  activeEra: string;
  detailLevel: 'standard' | 'academic' | 'brief';
  nadimTone: 'classical' | 'academic' | 'simplified' | 'critical' | 'poetic' | 'sage' | 'chronicler';
  nadimMethodology?: 'ibn_khaldun' | 'annales' | 'orientalist' | 'isnad';
  nadimHarshness?: 'diplomatic' | 'objective' | 'scalpel';
  nadimTransparency?: 'executive' | 'transparent' | 'blackbox';
  customInstructions?: string;
  theme: 'dark' | 'light' | 'desert' | 'emerald';
  autoPlaySpeech: boolean;
  language: 'ar' | 'darija' | 'en';
  ttsModel?: string;
  ttsVoice?: string;
  ttsStyle?: 'historical' | 'dramatic' | 'educational' | 'broadcast';
  ttsSpeed?: number;
  // Multi-Provider Keys & Configuration
  providerKeys?: {
    openrouter?: string;
    mistral?: string;
    groq?: string;
    kilo?: string;
    routerway?: string;
  };
  imageGenerationStyle?: 'manuscript' | 'miniature' | 'archaeological' | 'oil_painting' | 'cinematic' | 'calligraphy';
  imageEnhance?: boolean;
}

const HISTORY_KEY = 'mizan_history_v1';
const SAVED_KEY = 'mizan_saved_v1';
const SETTINGS_KEY = 'mizan_settings_v1';
const CHAT_HISTORY_KEY = 'mizan_chat_history_v1';

export const defaultSettings: AppSettings = {
  selectedModel: 'gemini-3.6-flash',
  selectedProvider: 'google',
  activeEra: 'all',
  detailLevel: 'standard',
  nadimTone: 'classical',
  nadimMethodology: 'ibn_khaldun',
  nadimHarshness: 'objective',
  nadimTransparency: 'transparent',
  theme: 'dark',
  autoPlaySpeech: false,
  language: 'ar',
  ttsModel: 'gemini-3.6-flash',
  ttsVoice: 'Puck',
  ttsStyle: 'historical',
  ttsSpeed: 1.0,
  providerKeys: {},
  imageGenerationStyle: 'manuscript',
  imageEnhance: true
};

// Helper functions to parse metadata from raw markdown output
export const extractConfidence = (text: string) => {
  if (!text) return null;
  const lines = text.split('\n');
  for (const line of lines) {
    if (line.includes('مؤشر الثقة التاريخي') || line.includes('ثقة تاريخي') || line.includes('ثقة تاريخية')) {
      // Find star emojis or gold star unicode
      const starMatch = line.match(/[⭐★]+/g);
      let rating = 0;
      if (starMatch) {
        rating = starMatch[0].length;
      } else {
        // Find digit if no stars
        const digitMatch = line.match(/([1-5])/);
        if (digitMatch) {
          rating = parseInt(digitMatch[1], 10);
        }
      }
      
      // Extract explanation
      let explanation = '';
      const expMatch = line.match(/\(([^)]+)\)|（([^）]+)）/);
      if (expMatch) {
        explanation = expMatch[1] || expMatch[2];
      } else {
        let clean = line.replace(/\*\*مؤشر الثقة التاريخي:\*\*/, '')
                        .replace(/مؤشر الثقة التاريخي:/, '')
                        .replace(/[⭐★]/g, '')
                        .replace(/[1-5]\s*\/\s*5/, '')
                        .replace(/[1-5]\s*من\s*5/, '')
                        .trim();
        clean = clean.replace(/^[\s(（\-:*]+|[\s)）]+$/g, '').trim();
        explanation = clean;
      }
      
      if (rating >= 1 && rating <= 5) {
        return { rating, explanation: explanation || null };
      }
    }
  }
  return null;
};

export const extractVerdict = (text: string) => {
  if (!text) return null;
  const lines = text.split('\n');
  for (const line of lines) {
    if (line.includes('الحكم العام')) {
      const match = line.match(/(?:الحكم العام)\s*:\s*\**\s*([^\n*()]+)/);
      if (match) {
        const value = match[1].trim();
        let key: 'myth' | 'partial' | 'fact' | 'debate' | null = null;
        if (value.includes('خرافة') || value.includes('تضخيم')) key = 'myth';
        else if (value.includes('جزئية') || value.includes('جزئي')) key = 'partial';
        else if (value.includes('حقيقة') || value.includes('موثقة')) key = 'fact';
        else if (value.includes('خلاف') || value.includes('أكاديمي') || value.includes('جدل') || value.includes('نقاش')) key = 'debate';
        
        return { key, label: value };
      }
    }
  }
  return null;
};

export function enrichResult(result: AnalysisResult): AnalysisResult {
  if (!result) return result;
  const enriched = { ...result };
  
  if (result.markdown) {
    // Extract confidence rating & explanation
    if (!enriched.confidenceRating || !enriched.confidenceExplanation) {
      const conf = extractConfidence(result.markdown);
      if (conf) {
        if (!enriched.confidenceRating) enriched.confidenceRating = conf.rating;
        if (!enriched.confidenceExplanation) enriched.confidenceExplanation = conf.explanation || undefined;
      }
    }
    
    // Extract general verdict
    if (!enriched.verdict) {
      const v = extractVerdict(result.markdown);
      if (v && v.key) {
        enriched.verdict = v.key;
      } else {
        // Fallback simple search
        const md = result.markdown.toLowerCase();
        if (md.includes('خرافة') || md.includes('تضخيم') || md.includes('myth')) enriched.verdict = 'myth';
        else if (md.includes('حقيقة موثقة') || md.includes('fact')) enriched.verdict = 'fact';
        else if (md.includes('دقة جزئية') || md.includes('partial')) enriched.verdict = 'partial';
        else if (md.includes('خلاف') || md.includes('debate')) enriched.verdict = 'debate';
      }
    }
    
    // Extract title if missing
    if (!enriched.title) {
      const titleMatch = result.markdown.match(/###\s*(?:📌)?\s*(.+)/);
      if (titleMatch) {
        enriched.title = titleMatch[1].trim().replace(/[📌*#]/g, '').trim();
      }
    }

    // Extract claim if missing
    if (!enriched.claim) {
      const claimMatch = result.markdown.match(/\*\*الدعوى الشائعة:\*\*\s*\n*([^\n]+)/);
      if (claimMatch) {
        enriched.claim = claimMatch[1].trim();
      }
    }

    // Extract reality if missing
    if (!enriched.reality) {
      const realityMatch = result.markdown.match(/\*\*الحقيقة الموثقة:\*\*\s*\n*([\s\S]+?)(?=\n\n\*\*|\n###)/);
      if (realityMatch) {
        enriched.reality = realityMatch[1].trim();
      }
    }

    // Extract Cognitive OS Data
    const cognitiveDataMatch = result.markdown.match(/\*\*البيانات المعرفية \(Cognitive OS Data\):\*\*[\s\S]*?```json\n([\s\S]*?)\n```/);
    if (cognitiveDataMatch) {
      try {
        const parsed = JSON.parse(cognitiveDataMatch[1]);
        if (parsed.biasScore !== undefined) enriched.biasScore = parsed.biasScore;
        if (parsed.biasExplanation) enriched.biasExplanation = parsed.biasExplanation;
        if (parsed.contradictions) enriched.contradictions = parsed.contradictions;
        if (parsed.entities) enriched.entities = parsed.entities;
        if (parsed.citations) enriched.citations = parsed.citations;
        
        // Remove the block from markdown so it doesn't render twice
        enriched.markdown = enriched.markdown.replace(/\*\*البيانات المعرفية \(Cognitive OS Data\):\*\*[\s\S]*?```json\n([\s\S]*?)\n```/, '').trim();
      } catch (e) {
        console.error("Failed to parse Cognitive OS JSON data from markdown", e);
      }
    }
  }
  return enriched;
}

export const StorageManager = {
  // --- Settings ---
  getSettings(): AppSettings {
    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      if (!stored) return defaultSettings;
      const parsed = JSON.parse(stored);
      return { ...defaultSettings, ...parsed };
    } catch (e) {
      console.error('Failed to parse settings', e);
      return defaultSettings;
    }
  },

  saveSettings(settings: Partial<AppSettings>): AppSettings {
    const current = this.getSettings();
    const updated = { ...current, ...settings };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
    return updated;
  },

  // --- History ---
  getHistory(): HistoryItem[] {
    try {
      const stored = localStorage.getItem(HISTORY_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error('Failed to parse history', e);
      return [];
    }
  },

  addHistoryItem(query: string, result: AnalysisResult, model: string, detailLevel: string, era?: string, tone?: string): HistoryItem[] {
    const history = this.getHistory();
    const enrichedResult = enrichResult(result);
    const newItem: HistoryItem = {
      id: `hist_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      query,
      result: enrichedResult,
      model,
      timestamp: Date.now(),
      detailLevel,
      era,
      tone
    };
    
    // Remove duplicates of the same query to keep it clean
    const filtered = history.filter(item => item.query.trim() !== query.trim());
    const updated = [newItem, ...filtered];
    
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    return updated;
  },

  updateHistoryItemResult(query: string, resultUpdate: Partial<AnalysisResult>): HistoryItem[] {
    const history = this.getHistory();
    const index = history.findIndex(item => item.query.trim() === query.trim());
    if (index === -1) return history;
    
    history[index].result = { ...history[index].result, ...resultUpdate };
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    return history;
  },

  deleteHistoryItem(id: string): HistoryItem[] {
    const history = this.getHistory();
    const updated = history.filter(item => item.id !== id);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    return updated;
  },

  clearHistory(): void {
    localStorage.removeItem(HISTORY_KEY);
  },

  // --- Saved Bookmarks ---
  getSaved(): SavedItem[] {
    try {
      const stored = localStorage.getItem(SAVED_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error('Failed to parse saved items', e);
      return [];
    }
  },

  toggleSaveItem(query: string, result: AnalysisResult, model: string, detailLevel: string, era?: string, tone?: string): { items: SavedItem[]; isSaved: boolean } {
    const saved = this.getSaved();
    const existingIndex = saved.findIndex(item => item.query.trim() === query.trim());
    
    let updated: SavedItem[];
    let isSaved = false;

    if (existingIndex >= 0) {
      // Remove it
      updated = saved.filter((_, idx) => idx !== existingIndex);
      isSaved = false;
    } else {
      // Add it
      const enrichedResult = enrichResult(result);
      const newItem: SavedItem = {
        id: `saved_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        query,
        result: enrichedResult,
        model,
        timestamp: Date.now(),
        detailLevel,
        era,
        tone
      };
      updated = [newItem, ...saved];
      isSaved = true;
    }

    localStorage.setItem(SAVED_KEY, JSON.stringify(updated));
    return { items: updated, isSaved };
  },

  isItemSaved(query: string): boolean {
    const saved = this.getSaved();
    return saved.some(item => item.query.trim() === query.trim());
  },

  // --- Chat Conversations ---
  getChatHistory(claimId: string): ChatMessage[] | null {
    try {
      const allHistory = localStorage.getItem(CHAT_HISTORY_KEY);
      if (!allHistory) return null;
      const parsed = JSON.parse(allHistory);
      return parsed[claimId] || null;
    } catch (e) {
      console.error('Failed to load chat history', e);
      return null;
    }
  },

  saveChatHistory(claimId: string, messages: ChatMessage[]): void {
    try {
      const allHistoryStr = localStorage.getItem(CHAT_HISTORY_KEY);
      const allHistory = allHistoryStr ? JSON.parse(allHistoryStr) : {};
      allHistory[claimId] = messages;
      localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(allHistory));
    } catch (e) {
      console.error('Failed to save chat history', e);
    }
  },

  clearChatHistories(): void {
    localStorage.removeItem(CHAT_HISTORY_KEY);
  },

  clearAll(): void {
    localStorage.removeItem(SETTINGS_KEY);
    localStorage.removeItem(HISTORY_KEY);
    localStorage.removeItem(SAVED_KEY);
    localStorage.removeItem(CHAT_HISTORY_KEY);
  }
};
