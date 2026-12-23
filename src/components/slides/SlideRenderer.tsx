import React from 'react';
import { SlideItem } from '../../types';
import { 
  CheckCircle, 
  XCircle, 
  Quote as QuoteIcon, 
  Award, 
  BookOpen, 
  Sparkles, 
  Layers, 
  ShieldCheck, 
  Scale,
  Clock, 
  AlertCircle 
} from 'lucide-react';

interface SlideRendererProps {
  slide: SlideItem;
  theme?: string;
  format?: string;
  paperOrientation?: "portrait" | "landscape";
  isEditable?: boolean;
  onUpdateSlide?: (up: any) => void;
  slideNumber?: number;
  totalSlides?: number;
  institutionHeader?: string;
  laserPos?: { x: number; y: number };
  isPresenter?: boolean;
}

export const SlideRenderer: React.FC<SlideRendererProps> = ({ 
  slide, 
  theme = 'manuscript', 
  format = 'slides',
  paperOrientation = 'portrait',
  slideNumber,
  totalSlides
}) => {
  // Theme styling definitions
  const themes: Record<string, { bg: string; text: string; cardBg: string; border: string; accent: string }> = {
    manuscript: {
      bg: 'bg-[#F9F6F0] dark:bg-[#16120E]',
      text: 'text-[#2C221E] dark:text-[#E8E0D5]',
      cardBg: 'bg-[#EFE8DC]/80 dark:bg-[#231C16]/80',
      border: 'border-[#D8CEBE] dark:border-[#3A3026]',
      accent: 'text-[#8C2D19] dark:text-[#E06D53]'
    },
    royal: {
      bg: 'bg-[#0B132B] text-white',
      text: 'text-white',
      cardBg: 'bg-[#1C2541]/80',
      border: 'border-[#3A506B]',
      accent: 'text-[#48CAE4]'
    },
    emerald: {
      bg: 'bg-[#062C22] text-emerald-50',
      text: 'text-emerald-50',
      cardBg: 'bg-[#0E4738]/80',
      border: 'border-[#1B6350]',
      accent: 'text-[#52B788]'
    },
    minimal: {
      bg: 'bg-white dark:bg-slate-950',
      text: 'text-slate-900 dark:text-slate-100',
      cardBg: 'bg-slate-50 dark:bg-slate-900',
      border: 'border-slate-200 dark:border-slate-800',
      accent: 'text-amber-600 dark:text-amber-400'
    }
  };

  const currentTheme = themes[theme] || themes.manuscript;

  // Extract bullets from any possible field name
  const bulletsList = slide.bullets || (slide as any).items || (slide as any).points || (slide as any).keyPoints || [];
  
  // Extract cards or sections
  const cardsList = slide.cards || (slide as any).sections || (slide as any).modules || (slide as any).blocks || [];

  // Check if verdict has badge or needs fallback badge
  const verdictBadge = slide.verdictBadge || (slide.layout === 'verdict' || (slide as any).verdict ? {
    verdict: ((slide as any).verdict || 'fact') as 'fact' | 'myth' | 'partial' | 'debate',
    label: slide.subtitle || 'النتيجة والاستدلال المعتمد',
    summary: (slide as any).summary || (slide as any).conclusion || slide.notes || 'الخلاصة العلمية في مدى الحجية التاريخية للنصوص الموروثة بناءً على استقراء أمهات المصادر والمعطيات الأثرية.'
  } : null);

  return (
    <div className={`w-full h-full p-6 md:p-10 flex flex-col justify-between ${currentTheme.bg} ${currentTheme.text} transition-colors duration-300 relative overflow-hidden select-none`}>      
      {/* Background Subtle Watermark Pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#8C2D19_1px,transparent_1px)] [background-size:20px_20px]" />

      {/* Header Bar */}
      <div className="flex items-center justify-between border-b border-current/10 pb-3 z-10">
        <div className="flex items-center gap-2 text-xs font-bold font-mono tracking-wider opacity-75">
          <span className={`px-2.5 py-0.5 rounded-md border text-[11px] ${currentTheme.cardBg} ${currentTheme.border}`}>
            {slide.tag || 'ميزان التاريخ'}
          </span>
          {slide.id && <span className="opacity-50">• {slide.id.toUpperCase()}</span>}
        </div>
        <div className="flex items-center gap-1.5 text-[11px] font-bold opacity-60">
          <BookOpen size={14} className={currentTheme.accent} />
          <span>DECKFORGE</span>
        </div>
      </div>

      {/* Slide Title & Subtitle */}
      <div className="my-2 space-y-1.5 z-10">
        <h2 className="text-xl md:text-2xl lg:text-3xl font-extrabold font-serif leading-tight">
          {slide.title}
        </h2>
        {slide.subtitle && (
          <p className="text-xs md:text-sm opacity-80 leading-relaxed font-sans">
            {slide.subtitle}
          </p>
        )}
      </div>

      {/* Slide Main Content Body */}
      <div className="flex-1 my-2 z-10 flex flex-col justify-center">
        
        {/* LAYOUT: Title / Hero Slide */}
        {slide.layout === 'title' && (
          <div className="text-center py-6 space-y-4">
            {slide.programmaticVisual && (
              <div className="w-20 h-20 mx-auto rounded-full border-2 border-current/30 flex items-center justify-center relative bg-current/5 shadow-inner">
                <ShieldCheck size={36} className={currentTheme.accent} />
              </div>
            )}
            {bulletsList.length > 0 && (
              <div className="flex flex-wrap justify-center gap-2 mt-4">
                {bulletsList.map((b: string, i: number) => (
                  <span key={i} className={`px-3 py-1.5 rounded-xl text-xs font-medium border ${currentTheme.cardBg} ${currentTheme.border}`}>
                    {b}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* LAYOUT: Comparison (الشائعة vs الموثق) */}
        {slide.layout === 'comparison' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-5 mt-1">
            {/* Right Column: Myth / Claim */}
            <div className={`p-4 rounded-2xl border ${currentTheme.cardBg} ${currentTheme.border} relative overflow-hidden space-y-2`}>
              <div className="flex items-center justify-between border-b border-current/10 pb-2">
                <span className="font-bold text-xs sm:text-sm flex items-center gap-1.5 text-red-500">
                  <XCircle size={16} />
                  {slide.rightColumn?.header || 'الرواية الشائعة أو المستشكَلة'}
                </span>
                {slide.rightColumn?.badge && (
                  <span className="text-[9.5px] bg-red-500/10 text-red-500 px-2 py-0.5 rounded-full font-bold border border-red-500/20">
                    {slide.rightColumn.badge}
                  </span>
                )}
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed">
                {(slide.rightColumn?.items && slide.rightColumn.items.length > 0 ? slide.rightColumn.items : [
                  'ادعاء وقوع الحدث خارج سياقه التاريخي المعتمد',
                  'الاعتماد على روايات منقطعة الإسناد تفرد بها نقلة متأخرون',
                  'إغفال نقد المتن ومقارنته مع الثوابت الجغرافية والآثار'
                ]).map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-red-500 font-bold mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Left Column: Reality / Sources */}
            <div className={`p-4 rounded-2xl border ${currentTheme.cardBg} ${currentTheme.border} relative overflow-hidden space-y-2`}>
              <div className="flex items-center justify-between border-b border-current/10 pb-2">
                <span className="font-bold text-xs sm:text-sm flex items-center gap-1.5 text-emerald-500">
                  <CheckCircle size={16} />
                  {slide.leftColumn?.header || 'التحقيق الموثق في أمهات المصادر'}
                </span>
                {slide.leftColumn?.badge && (
                  <span className="text-[9.5px] bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full font-bold border border-emerald-500/20">
                    {slide.leftColumn.badge}
                  </span>
                )}
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed">
                {(slide.leftColumn?.items && slide.leftColumn.items.length > 0 ? slide.leftColumn.items : [
                  'ثبوت الرواية المتصلة في طبقات كبار المؤرخين المعاصرين للحدث',
                  'تطابق القرائن المادية والمخطوطات الأصلية المحفوظة',
                  'دحض الشبهة وإبراز الرأي العلمي المعتمد والمبرهن'
                ]).map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-emerald-500 font-bold mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* LAYOUT: Timeline / Chronology */}
        {slide.layout === 'timeline' && (
          <div className="mt-2 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
              {(slide.timelineSteps || [
                { dateOrEra: 'المرحلة الأولى', title: 'نشأة الرواية والسياق', desc: 'بداية تدوين الخبر لدى المؤرخين الأوائل' },
                { dateOrEra: 'المرحلة الثانية', title: 'فحص الإسناد والنصوص', desc: 'موازنة المرويات مع كتب الطبقات والتراجم' },
                { dateOrEra: 'المرحلة الثالثة', title: 'الترجيح والنتيجة', desc: 'إثبات الحقيقة التاريخية بالقرائن القاطعة' }
              ]).map((step, idx) => (
                <div key={idx} className={`p-4 rounded-xl border ${currentTheme.cardBg} ${currentTheme.border} relative flex flex-col justify-between`}>
                  <div>
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-black/10 dark:bg-white/10 inline-block mb-2">
                      {step.dateOrEra}
                    </span>
                    <h4 className="font-bold text-xs md:text-sm mb-1">{step.title}</h4>
                    <p className="text-xs opacity-80 leading-relaxed">{step.desc}</p>
                  </div>
                  <div className="w-full h-1 bg-current opacity-20 mt-3 rounded-full" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* LAYOUT: Quote / Primary Witness */}
        {slide.layout === 'quote' && (
          <div className={`p-6 md:p-8 rounded-2xl border ${currentTheme.cardBg} ${currentTheme.border} max-w-3xl mx-auto my-2 text-center relative`}>
            <QuoteIcon size={32} className="mx-auto mb-3 opacity-30 text-current" />
            <blockquote className="text-base md:text-lg font-serif leading-relaxed italic mb-4">
              "{slide.quote || (slide as any).content || 'إن التحقيق التاريخي لا يقوم على مجرد نقل الأخبار، بل على نقد الأسانيد ومطابقة المتون مع الثوابت والجغرافيا والعقل.'}"
            </blockquote>
            <div className="border-t border-current/10 pt-3">
              <div className="font-bold text-xs md:text-sm">{slide.quoteAuthor || 'المحقق والمؤرخ المعتمد'}</div>
              {slide.quoteSource && (
                <div className="text-xs opacity-75 mt-0.5">{slide.quoteSource}</div>
              )}
            </div>
          </div>
        )}

        {/* LAYOUT: Verdict / Final Conclusion */}
        {slide.layout === 'verdict' && (
          <div className="space-y-3 mt-1">
            {verdictBadge && (
              <div className={`p-4 rounded-2xl border flex items-center gap-4 ${
                verdictBadge.verdict === 'fact' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500' :
                verdictBadge.verdict === 'myth' ? 'bg-red-500/10 border-red-500/30 text-red-500' :
                'bg-amber-500/10 border-amber-500/30 text-amber-500'
              }`}>
                <div className="p-2.5 rounded-xl bg-current/10 shrink-0">
                  <Award size={28} />
                </div>
                <div>
                  <h3 className="font-bold text-sm md:text-base">{verdictBadge.label}</h3>
                  <p className="text-xs md:text-sm opacity-90 leading-relaxed mt-0.5">
                    {verdictBadge.summary}
                  </p>
                </div>
              </div>
            )}

            {/* Bullets or Cards inside Verdict */}
            {bulletsList.length > 0 ? (
              <div className={`p-4 rounded-xl border ${currentTheme.cardBg} ${currentTheme.border}`}>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs md:text-sm">
                  {bulletsList.map((b: string, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle size={14} className="text-emerald-500 mt-0.5 shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : cardsList.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {cardsList.map((c: any, i: number) => (
                  <div key={i} className={`p-3.5 rounded-xl border ${currentTheme.cardBg} ${currentTheme.border}`}>
                    <h4 className="font-bold text-xs md:text-sm mb-1">{c.title || c.heading}</h4>
                    <p className="text-xs opacity-80 leading-relaxed">{c.desc || c.content}</p>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        )}

        {/* LAYOUT: Cards / Grid */}
        {(slide.layout === 'grid' || slide.layout === 'cards' || (slide.cards && slide.cards.length > 0)) && slide.layout !== 'title' && slide.layout !== 'verdict' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {(cardsList.length > 0 ? cardsList : [
              { title: 'التحقيق المنهجي', desc: 'دراسة الأسانيد والمقارنة بين الروايات المعاصرة.' },
              { title: 'نقد الأسانيد', desc: 'فحص طبقات الرواة والتمييز بين المتصل والمنقطع.' },
              { title: 'الخلاصة العلمية', desc: 'استخراج القول الراجح بناءً على مجموع الأدلة والقرائن.' }
            ]).map((card: any, idx: number) => (
              <div key={idx} className={`p-4 rounded-2xl border ${currentTheme.cardBg} ${currentTheme.border} space-y-1.5`}>
                {card.badge && (
                  <span className="text-[10px] bg-current/10 font-bold px-2 py-0.5 rounded-md inline-block">
                    {card.badge}
                  </span>
                )}
                <h4 className="font-bold text-xs md:text-sm">{card.title || card.heading || `المحور ${idx + 1}`}</h4>
                <p className="text-xs opacity-80 leading-relaxed">{card.desc || card.content || card.text}</p>
              </div>
            ))}
          </div>
        )}

        {/* LAYOUT: Bullets List */}
        {(slide.layout === 'bullets' || (bulletsList.length > 0 && slide.layout !== 'title' && slide.layout !== 'verdict' && slide.layout !== 'grid' && slide.layout !== 'cards' && slide.layout !== 'comparison' && slide.layout !== 'timeline' && slide.layout !== 'quote' && slide.layout !== 'document_page')) && (
          <div className={`p-5 rounded-2xl border ${currentTheme.cardBg} ${currentTheme.border} space-y-2.5`}>
            {bulletsList.map((b: string, i: number) => (
              <div key={i} className="flex items-start gap-2.5 text-xs md:text-sm leading-relaxed">
                <span className="w-5 h-5 rounded-full bg-current/10 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span>{b}</span>
              </div>
            ))}
          </div>
        )}

        {/* LAYOUT: Document Page (Academic Dossier) */}
        {slide.layout === 'document_page' && (
          <div className="flex-1 flex flex-col gap-4 overflow-y-auto">
            {/* Sections / Mebahith */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {cardsList.map((sec: any, idx: number) => (
                <div key={idx} className={`p-4 rounded-xl border ${currentTheme.cardBg} ${currentTheme.border} space-y-2 relative overflow-hidden group`}>
                  <div className="flex items-center justify-between border-b border-current/10 pb-2">
                    <h3 className="font-bold text-sm flex items-center gap-2">
                      <Layers size={14} className={currentTheme.accent} />
                      {sec.heading || sec.title || `المبحث ${idx + 1}`}
                    </h3>
                    {sec.badge && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-current/5 border border-current/10">
                        {sec.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-xs md:text-[13px] leading-relaxed opacity-90 text-justify">
                    {sec.content || sec.desc}
                  </p>
                  {sec.sourceQuote && (
                    <div className="mt-2 p-2.5 rounded-lg bg-current/5 border-r-4 border-current/30 text-[11px] italic leading-relaxed">
                      <QuoteIcon size={12} className="inline-block mr-1 opacity-50" />
                      {sec.sourceQuote}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Programmatic Visual / Seal (Side-by-side with table if space) */}
            <div className="flex flex-col md:flex-row gap-4 items-start">
              {/* Table Data */}
              {slide.tableData && slide.tableData.headers && (
                <div className={`flex-1 w-full rounded-xl border ${currentTheme.border} overflow-hidden shadow-sm`}>
                  <div className="px-3 py-1.5 bg-current/5 border-b border-current/10 text-[11px] font-bold flex items-center gap-2">
                    <Scale size={13} className={currentTheme.accent} />
                    <span>جدول الموازنة والنقد التحليلي</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-right text-[11px]">
                      <thead>
                        <tr className="bg-current/10 font-bold">
                          {slide.tableData.headers.map((h: string, i: number) => (
                            <th key={i} className="p-2 border-b border-current/10">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {slide.tableData.rows?.map((row: string[], rIdx: number) => (
                          <tr key={rIdx} className={rIdx % 2 === 0 ? 'bg-current/5' : ''}>
                            {row.map((cell: string, cIdx: number) => (
                              <td key={cIdx} className="p-2 border-b border-current/5">{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Seal / Emblem */}
              {slide.programmaticVisual && (
                <div className={`shrink-0 w-32 p-3 rounded-2xl border ${currentTheme.border} flex flex-col items-center justify-center text-center gap-2 bg-current/5`}>
                  <div className={`w-16 h-16 rounded-full border-4 border-double border-current/40 flex items-center justify-center ${currentTheme.accent} opacity-60`}>
                    <ShieldCheck size={32} />
                  </div>
                  <div className="text-[10px] font-bold opacity-60 leading-tight">
                    {slide.programmaticVisual.caption || 'ختم التحقيق الأكاديمي'}
                  </div>
                </div>
              )}
            </div>

            {/* Marginalia & Footnotes Footer Area */}
            <div className="mt-auto pt-4 border-t border-current/10 grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Marginalia (Notes on the side) */}
              <div className="md:col-span-1 space-y-2">
                {(slide as any).marginalia?.map((note: string, i: number) => (
                  <div key={i} className="text-[10px] italic opacity-60 leading-relaxed border-r border-current/20 pr-2">
                    {note}
                  </div>
                ))}
              </div>

              {/* Footnotes / References */}
              <div className="md:col-span-3 space-y-1 opacity-70">
                <div className="text-[10px] font-bold mb-1 border-b border-current/5 pb-0.5">الهوامش والمصادر:</div>
                {(slide as any).footnotes?.map((fn: any, idx: number) => (
                  <div key={idx} className="text-[9.5px] flex gap-1.5 leading-tight">
                    <span className="font-bold shrink-0">[{fn.index || idx + 1}]</span>
                    <span>{fn.text} {fn.reference && <span className="font-bold opacity-80">({fn.reference})</span>}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* UNIVERSAL FALLBACK: If NO specific layout matched or no cards/bullets rendered, render generic rich content boxes! */}
        {slide.layout !== 'title' && 
         slide.layout !== 'comparison' && 
         slide.layout !== 'timeline' && 
         slide.layout !== 'quote' && 
         slide.layout !== 'verdict' && 
         slide.layout !== 'grid' && 
         slide.layout !== 'cards' && 
         slide.layout !== 'bullets' && 
         slide.layout !== 'document_page' && 
         cardsList.length === 0 && 
         bulletsList.length === 0 && (
          <div className="space-y-3">
            <div className={`p-5 rounded-2xl border ${currentTheme.cardBg} ${currentTheme.border} space-y-2`}>
              <div className="flex items-center gap-2 font-bold text-xs md:text-sm">
                <Sparkles size={16} className={currentTheme.accent} />
                <span>التحقيق والنقد التاريخي</span>
              </div>
              <p className="text-xs md:text-sm leading-relaxed opacity-90">
                {(slide as any).content || (slide as any).text || (slide as any).summary || 'تقوم المنهجية المعرفية على استقراء كافة الروايات الواردة في أمهات المصادر، مع تفكيك الأسانيد ومطابقة المتون للوصول إلى الحقيقة التاريخية المعتمدة.'}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className={`p-3.5 rounded-xl border ${currentTheme.cardBg} ${currentTheme.border}`}>
                <h4 className="font-bold text-xs mb-1">منهجية الفحص والمقارنة</h4>
                <p className="text-xs opacity-75">موازنة المرويات مع نصوص الطبقات الأولى والآثار المادية.</p>
              </div>
              <div className={`p-3.5 rounded-xl border ${currentTheme.cardBg} ${currentTheme.border}`}>
                <h4 className="font-bold text-xs mb-1">الحكم والترجيح الأكاديمي</h4>
                <p className="text-xs opacity-75">اعتماد القول المبرهن وتفنيد الروايات الشاذة أو المنقطعة.</p>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Slide Bottom Bar / Speaker Notes */}
      <div className="flex items-center justify-between text-[11px] opacity-50 border-t border-current/10 pt-3 z-10">
        <div className="flex items-center gap-3">
          <span>ميزان التاريخ • التحقيق المعرفي بالأدلة</span>
          {slideNumber && totalSlides && (
            <span className="font-bold">| {format === 'document' ? 'ورقة' : 'شريحة'} {slideNumber} من {totalSlides}</span>
          )}
        </div>
        {slide.notes && (
          <span className="truncate max-w-[280px]">💡 {slide.notes}</span>
        )}
      </div>
    </div>
  );
};
