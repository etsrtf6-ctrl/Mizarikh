import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Download, 
  FileText, 
  FileSpreadsheet, 
  Image as ImageIcon, 
  Code, 
  FileCode, 
  Layers, 
  Printer, 
  CheckCircle2, 
  Loader2, 
  Sparkles,
  Presentation,
  Share2
} from 'lucide-react';
import { SlideDeck, AnalysisResult, Case } from '../types';
import { 
  exportDeckToPPTX, 
  exportDeckToDOCX, 
  exportCaseToDOCX, 
  exportElementToImage 
} from '../lib/multiFormatExporter';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  deck?: SlideDeck | null;
  caseResult?: (AnalysisResult | Case) | null;
  targetElementId?: string;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  title,
  deck,
  caseResult,
  targetElementId
}) => {
  const [exportingFormat, setExportingFormat] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleExport = async (formatKey: string) => {
    setExportingFormat(formatKey);
    setSuccessMessage(null);

    try {
      if (formatKey === 'pptx') {
        if (deck) {
          await exportDeckToPPTX(deck);
        } else if (caseResult) {
          // Convert caseResult to minimal deck and export
          const syntheticDeck: SlideDeck = {
            id: `deck-${Date.now()}`,
            title: caseResult.title || title,
            topic: title,
            format: 'slides',
            theme: 'manuscript',
            createdAt: Date.now(),
            slides: [
              {
                id: 's1',
                title: caseResult.title || title,
                subtitle: 'محضر تحقيق تاريخي معتمد',
                layout: 'comparison',
                tag: 'ميزان التاريخ',
                rightColumn: {
                  header: 'الدعوى الشائعة',
                  items: [caseResult.claim || '']
                },
                leftColumn: {
                  header: 'الثابت الموثق',
                  items: [caseResult.reality || '']
                },
                quote: caseResult.note || undefined
              }
            ]
          };
          await exportDeckToPPTX(syntheticDeck);
        }
        setSuccessMessage('تم توليد وتنزيل ملف PowerPoint (.pptx) بنجاح!');
      } else if (formatKey === 'docx') {
        if (deck) {
          await exportDeckToDOCX(deck);
        } else if (caseResult) {
          await exportCaseToDOCX(caseResult, title);
        }
        setSuccessMessage('تم تصدير ملف Word (.docx) العربي بنجاح!');
      } else if (formatKey === 'png' || formatKey === 'jpeg') {
        const el = targetElementId ? document.getElementById(targetElementId) : document.querySelector('[data-report-container="true"]') as HTMLElement;
        if (el) {
          await exportElementToImage(el as HTMLElement, title, formatKey === 'jpeg' ? 'jpeg' : 'png', 2);
          setSuccessMessage(`تم تصدير الصورة عالية الدقة (${formatKey.toUpperCase()}) بنجاح!`);
        } else {
          window.print();
        }
      } else if (formatKey === 'pdf') {
        window.print();
        setSuccessMessage('تم فتح نافذة الطباعة / الحفظ كـ PDF عالي الجودة.');
      } else if (formatKey === 'markdown') {
        let md = `# ${title}\n\n`;
        if (caseResult) {
          md += `## الحكم التاريخي: ${caseResult.verdict}\n\n`;
          md += `### الدعوى الشائعة:\n${caseResult.claim}\n\n`;
          md += `### الثابت الموثق في المراجع:\n${caseResult.reality}\n\n`;
          if (caseResult.note) md += `### حواشي التحقيق:\n${caseResult.note}\n\n`;
          if (caseResult.markdown) md += `## الدراسة الكاملة:\n${caseResult.markdown}\n\n`;
        } else if (deck) {
          deck.slides.forEach((s, idx) => {
            md += `### [${idx + 1}] ${s.title}\n`;
            if (s.subtitle) md += `*${s.subtitle}*\n\n`;
            if (s.sections) {
              s.sections.forEach(sec => {
                md += `#### ${sec.heading}\n${sec.content}\n\n`;
              });
            }
            if (s.bullets) {
              s.bullets.forEach(b => { md += `- ${b}\n`; });
              md += '\n';
            }
          });
        }
        const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${title.replace(/[\/\\?%*:|"<>]/g, '_')}.md`;
        a.click();
        URL.revokeObjectURL(url);
        setSuccessMessage('تم تنزيل ملف Markdown (.md) بنجاح!');
      } else if (formatKey === 'json') {
        const dataToSave = deck || caseResult || { title };
        const blob = new Blob([JSON.stringify(dataToSave, null, 2)], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${title.replace(/[\/\\?%*:|"<>]/g, '_')}_archive.json`;
        a.click();
        URL.revokeObjectURL(url);
        setSuccessMessage('تم تصدير أرشيف JSON بنجاح!');
      }
    } catch (err: any) {
      alert(`حدث خطأ أثناء التصدير: ${err.message}`);
    } finally {
      setExportingFormat(null);
    }
  };

  const formats = [
    {
      id: 'pdf',
      title: 'مستند PDF رسمي عالي الدقة',
      desc: 'حفظ وتصدير بنظام المتجهات والخطوط العربية الأصيلة المتصلة دون أي تشويه',
      icon: <Printer className="text-red-400" size={24} />,
      badge: 'متجه دقيق'
    },
    {
      id: 'pptx',
      title: 'عروض مايكروسوفت باوربوينت (PowerPoint .pptx)',
      desc: 'شرائح تفاعلية قابلة للتحرير والتعديل مع محاذاة عربية كاملة RTL وقوالب مذهبة',
      icon: <Presentation className="text-amber-400" size={24} />,
      badge: 'قابل للتحرير'
    },
    {
      id: 'docx',
      title: 'مستند مايكروسوفت وورد (Word .docx)',
      desc: 'ملف وورد منسق بالجداول، الحواشي، الهوامش، والعناوين للطباعة والأبحاث الأكاديمية',
      icon: <FileText className="text-blue-400" size={24} />,
      badge: 'أكاديمي'
    },
    {
      id: 'png',
      title: 'صورة عالية الجودة (PNG 2x HD)',
      desc: 'تصدير كصورة رقمية نقية 4K معتمدة للمشاركة على وسائل التواصل وتطبيقات المراسلة',
      icon: <ImageIcon className="text-emerald-400" size={24} />,
      badge: '4K عالي النقاء'
    },
    {
      id: 'markdown',
      title: 'وثيقة ماركداون (Markdown .md)',
      desc: 'نص موثق مهيأ لبرامج التوثيق وإدارة المعرفة كـ Notion و Obsidian والمواقع',
      icon: <FileCode className="text-purple-400" size={24} />,
      badge: 'نص هيكلي'
    },
    {
      id: 'json',
      title: 'أرشيف البيانات الهيكلي (JSON)',
      desc: 'تصدير كامل بنية المحتوى والبيانات للربط البرمجي واستعادة التحقيقات لاحقاً',
      icon: <Code className="text-cyan-400" size={24} />,
      badge: 'بيانات كاملة'
    }
  ];

  return (
    <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-md flex items-center justify-center p-4" dir="rtl">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-2xl bg-bg-panel border border-border-panel rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Modal Header */}
        <div className="p-6 border-b border-border-panel bg-bg-panel2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gold-bright/15 border border-gold/30 flex items-center justify-center text-gold-bright">
              <Download size={20} />
            </div>
            <div>
              <h3 className="font-display font-bold text-parchment text-lg">
                تصدير وتنزيل التحقيق والشرائح
              </h3>
              <p className="text-xs text-muted-blue">
                اختر الصيغة المناسبة مع دعم فائق لجميع الخطوط العربية والأندلسية والدارجة
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-bg-panel hover:bg-gold-bright/10 text-muted-blue hover:text-gold-bright flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Success Alert */}
        {successMessage && (
          <div className="m-5 mb-0 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-3 text-emerald-300 text-sm">
            <CheckCircle2 size={18} className="shrink-0 text-emerald-400" />
            <span className="font-bold">{successMessage}</span>
          </div>
        )}

        {/* Format Selection Grid */}
        <div className="p-6 overflow-y-auto space-y-3 custom-scroll">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {formats.map((fmt) => {
              const isSelected = exportingFormat === fmt.id;
              return (
                <button
                  key={fmt.id}
                  onClick={() => handleExport(fmt.id)}
                  disabled={exportingFormat !== null}
                  className={`p-4 rounded-2xl border text-right transition-all flex flex-col justify-between group cursor-pointer relative ${
                    isSelected
                      ? 'bg-gold-bright/15 border-gold text-parchment shadow-md'
                      : 'bg-bg-panel2 hover:bg-bg-panel2/80 border-border-panel hover:border-gold/50 text-parchment'
                  } disabled:opacity-50`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="p-2 rounded-xl bg-bg-panel border border-border-panel">
                      {fmt.icon}
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gold-bright/10 text-gold-bright border border-gold-bright/20">
                      {fmt.badge}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-display font-bold text-sm text-parchment group-hover:text-gold-bright transition-colors mb-1">
                      {fmt.title}
                    </h4>
                    <p className="text-xs text-muted-blue leading-relaxed">
                      {fmt.desc}
                    </p>
                  </div>

                  {isSelected && (
                    <div className="absolute inset-0 bg-bg-panel/90 backdrop-blur-xs rounded-2xl flex items-center justify-center gap-2 text-gold-bright font-bold text-sm">
                      <Loader2 size={18} className="animate-spin" />
                      <span>جاري معالجة وتصدير الملف...</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer info */}
        <div className="p-4 border-t border-border-panel bg-bg-panel2 flex items-center justify-between text-xs text-muted-blue">
          <span>العنوان المصدر: {title}</span>
          <span className="text-gold-bright font-bold">ميزان التاريخ ⚖️</span>
        </div>
      </motion.div>
    </div>
  );
};
