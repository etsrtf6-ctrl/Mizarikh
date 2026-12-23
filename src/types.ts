export interface AnalysisResult {
  title?: string;
  claim?: string;
  reality?: string;
  note?: string;
  verdict?: 'myth' | 'partial' | 'fact' | 'debate';
  markdown?: string;
  confidenceRating?: number;
  confidenceExplanation?: string;
  thought?: string;
  thoughts?: string[];
  deepResearchMarkdown?: string;
  groundingMarkdown?: string;
  biasScore?: number;
  biasExplanation?: string;
  contradictions?: { source: string; claim: string }[];
  entities?: { name: string; type: string; context: string }[];
  citations?: { book: string; author: string; chapter_or_page: string; quote: string; reliability: 'high' | 'medium' | 'low' }[];
}

export interface Case extends AnalysisResult {
  id: string;
  era: string;
}

export interface Era {
  id: string;
  label: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  thoughts?: string[];
  thoughtContent?: string;
  thinkingTimeSeconds?: number;
  isThinking?: boolean;
  timestamp?: number;
}

export interface AIModel {
  name: string;
  displayName: string;
  description: string;
  provider?: 'google' | 'openrouter' | 'mistral' | 'pollinations' | 'groq' | 'kilo' | 'routerway';
  isFree?: boolean;
  contextLength?: number;
  supportsReasoning?: boolean;
  supportsVision?: boolean;
}

export type ProviderId = 'google' | 'openrouter' | 'mistral' | 'pollinations' | 'groq' | 'kilo' | 'routerway';

export interface ProviderConfig {
  id: ProviderId;
  name: string;
  arabicName: string;
  description: string;
  officialKeyUrl: string;
  keyPlaceholder: string;
  isKeyRequired: boolean;
  status: 'online' | 'offline' | 'checking' | 'error';
  latencyMs?: number;
  apiKey?: string;
  baseUrl?: string;
  customHeaders?: Record<string, string>;
  modelCount?: number;
  supportsFreeTier?: boolean;
}

export interface HistoricalImage {
  id: string;
  url: string;
  thumbUrl?: string;
  title: string;
  description?: string;
  source: string;
  license?: string;
  date?: string;
  category?: 'manuscript' | 'miniature' | 'architecture' | 'archaeological' | 'map' | 'coin';
  isGenerated?: boolean;
  generatedStyle?: string;
  promptUsed?: string;
}

export interface JuryModelVerdict {
  provider: ProviderId;
  providerName: string;
  model: string;
  verdict: 'myth' | 'partial' | 'fact' | 'debate';
  verdictLabel: string;
  confidence: number;
  summary: string;
  keyEvidence: string;
  latencyMs: number;
}

export interface JuryConsensusResult {
  claim: string;
  consensusScore: number; // 0 to 100%
  overallVerdict: 'myth' | 'partial' | 'fact' | 'debate';
  overallSummary: string;
  divergenceNotes: string[];
  jurors: JuryModelVerdict[];
  timestamp: number;
}

export type SlideLayout = 
  | 'title' 
  | 'comparison' 
  | 'timeline' 
  | 'quote' 
  | 'stats' 
  | 'bullets' 
  | 'verdict'
  | 'document_page'
  | 'isnad_tree'
  | 'manuscript_table'
  | 'visual_emblem'
  | 'grid'
  | 'cards';

export type SlideTheme = 'manuscript' | 'cosmic' | 'academic' | 'emerald' | 'minimal' | 'royal_gold' | 'ocean' | 'midnight' | 'sand';

export type StudioFormat = 'slides' | 'document';

export interface ProgrammaticVisual {
  type: 'seal' | 'monogram' | 'geometric_star' | 'crest' | 'isnad_chart' | 'custom_svg';
  svgCode?: string;
  caption?: string;
  primaryText?: string;
  secondaryText?: string;
  yearOrEra?: string;
}

export interface DocumentSection {
  id?: string;
  heading: string;
  content: string;
  sourceQuote?: string;
  badge?: string;
  commentary?: string;
}

export interface FootnoteItem {
  index: number;
  text: string;
  reference?: string;
}

export interface IsnadNode {
  name: string;
  generation: string;
  grade: 'ثقة ثبت' | 'ثقة' | 'صدوق' | 'ضعيف' | 'متروك' | 'مجهول' | 'مستشرق معاصر';
  notes?: string;
}

export interface SlideItem {
  id: string;
  title: string;
  subtitle?: string;
  layout: SlideLayout;
  tag?: string;
  bullets?: string[];
  leftColumn?: {
    header: string;
    items: string[];
    badge?: string;
  };
  rightColumn?: {
    header: string;
    items: string[];
    badge?: string;
  };
  quote?: string;
  quoteAuthor?: string;
  quoteSource?: string;
  stats?: { label: string; value: string; hint?: string }[];
  timelineSteps?: { dateOrEra: string; title: string; desc: string }[];
  verdictBadge?: {
    verdict: 'myth' | 'partial' | 'fact' | 'debate';
    label: string;
    summary: string;
  };
  cards?: { title: string; desc?: string; badge?: string; icon?: string }[];
  notes?: string;
  customColor?: string;
  
  // High-Density A4 Research Document Fields
  documentMode?: StudioFormat;
  sections?: DocumentSection[];
  footnotes?: FootnoteItem[];
  marginalia?: string[];
  tableData?: {
    headers: string[];
    rows: string[][];
  };
  isnadGraph?: {
    narrators: IsnadNode[];
    ruling: string;
    rulingExplanation: string;
  };
  programmaticVisual?: ProgrammaticVisual;
}

export interface SlideDeck {
  id: string;
  title: string;
  topic: string;
  theme: SlideTheme;
  format?: StudioFormat;
  paperOrientation?: 'portrait' | 'landscape';
  modelUsed?: string;
  createdAt: number;
  slides: SlideItem[];
  headerStamp?: string;
  emblemSvg?: string;
  institutionHeader?: string;
}
