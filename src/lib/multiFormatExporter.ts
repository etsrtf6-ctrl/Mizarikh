import { Document, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell, WidthType, BorderStyle, ShadingType, Header, Footer, PageNumber } from 'docx';
import pptxgen from 'pptxgenjs';
import { saveAs } from 'file-saver';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { SlideDeck, SlideItem, AnalysisResult, Case } from '../types';

/**
 * High-Fidelity Multi-Format Exporter for Mizan Al-Tarikh
 * Supports pristine Arabic (Fusha, Darija, etc.) across:
 * - PDF (High DPI Vector Canvas / Direct layout)
 * - PowerPoint (.pptx)
 * - Microsoft Word (.docx)
 * - PNG / JPG High-Res Canvas
 * - Standalone Interactive HTML
 * - Markdown (.md)
 * - JSON Archive (.json)
 */

// ==========================================
// 1. SLIDE DECK & DOSSIER EXPORTERS
// ==========================================

/**
 * Exports a SlideDeck to Microsoft PowerPoint (.pptx)
 */
export async function exportDeckToPPTX(deck: SlideDeck): Promise<void> {
  const pptx = new pptxgen();
  pptx.layout = 'LAYOUT_16x9';
  pptx.title = deck.title;
  pptx.subject = 'ميزان التاريخ - التحقيق والتوثيق الأكاديمي';
  pptx.author = 'ميزان التاريخ (Mizan Al-Tarikh)';

  // Define Theme Palettes
  const isDark = deck.theme === 'cosmic' || deck.theme === 'emerald';
  const bgColor = deck.theme === 'cosmic' ? '0A0F1D' : deck.theme === 'emerald' ? '062419' : deck.theme === 'manuscript' ? 'FDFBF7' : 'FAF8F5';
  const textColor = isDark ? 'F4EFE6' : '1B1E28';
  const accentColor = 'D4AF37'; // Gold
  const rubricColor = '9E2A2B'; // Rubric red

  // Master Slide Definition
  pptx.defineSlideMaster({
    title: 'MIZAN_MASTER',
    background: { color: bgColor },
    objects: [
      {
        rect: {
          x: 0,
          y: '93%',
          w: '100%',
          h: '7%',
          fill: { color: isDark ? '0F172A' : 'EAE4D7' }
        }
      },
      {
        text: {
          text: 'ميزان التاريخ — ديوان التمحيص والتحقيق العلمي',
          options: {
            x: '5%',
            y: '94%',
            w: '60%',
            h: 0.3,
            fontSize: 10,
            color: isDark ? '94A3B8' : '64748B',
            align: 'right',
            rtlMode: true,
            fontFace: 'Arial'
          }
        }
      }
    ]
  });

  // 1. Title Slide
  const titleSlide = pptx.addSlide({ masterName: 'MIZAN_MASTER' });
  titleSlide.addText(deck.title, {
    x: '5%',
    y: '25%',
    w: '90%',
    h: 1.5,
    fontSize: 28,
    bold: true,
    color: accentColor,
    align: 'center',
    rtlMode: true,
    fontFace: 'Arial'
  });

  titleSlide.addText(
    deck.format === 'document' 
      ? 'وثيقة تحقيق وبحث تاريخي معتمد • ميزان التاريخ' 
      : 'عرض تقديمي موثّق • ميزان التاريخ',
    {
      x: '10%',
      y: '45%',
      w: '80%',
      h: 0.8,
      fontSize: 14,
      color: textColor,
      align: 'center',
      rtlMode: true,
      fontFace: 'Arial'
    }
  );

  if (deck.modelUsed) {
    titleSlide.addText(`النموذج المعتمد في التحقيق: ${deck.modelUsed}`, {
      x: '10%',
      y: '58%',
      w: '80%',
      h: 0.5,
      fontSize: 11,
      color: isDark ? '94A3B8' : '78716C',
      align: 'center',
      rtlMode: true,
      fontFace: 'Arial'
    });
  }

  // 2. Content Slides
  deck.slides.forEach((slide: SlideItem, index: number) => {
    const s = pptx.addSlide({ masterName: 'MIZAN_MASTER' });

    // Slide Tag & Number
    s.addText(`${slide.tag || 'ورقة تحقيق'}  |  ${index + 1} من ${deck.slides.length}`, {
      x: '5%',
      y: '6%',
      w: '90%',
      h: 0.4,
      fontSize: 11,
      bold: true,
      color: accentColor,
      align: 'right',
      rtlMode: true,
      fontFace: 'Arial'
    });

    // Slide Title
    s.addText(slide.title, {
      x: '5%',
      y: '12%',
      w: '90%',
      h: 0.8,
      fontSize: 20,
      bold: true,
      color: textColor,
      align: 'right',
      rtlMode: true,
      fontFace: 'Arial'
    });

    // Subtitle if available
    let currentY = 1.8;
    if (slide.subtitle) {
      s.addText(slide.subtitle, {
        x: '5%',
        y: currentY,
        w: '90%',
        h: 0.5,
        fontSize: 12,
        color: isDark ? 'CBD5E1' : '57534E',
        align: 'right',
        rtlMode: true,
        fontFace: 'Arial'
      });
      currentY += 0.6;
    }

    // Comparison Layout
    if (slide.layout === 'comparison' && slide.rightColumn && slide.leftColumn) {
      // Right Box (Common Claim / Myth)
      s.addShape(pptx.ShapeType.rect, {
        x: '52%',
        y: currentY,
        w: '43%',
        h: 3.6,
        fill: { color: isDark ? '1E1B2E' : 'FEE2E2' },
        line: { color: rubricColor, width: 1.5 }
      });

      s.addText(slide.rightColumn.header || 'الدعوى الشائعة', {
        x: '54%',
        y: currentY + 0.15,
        w: '39%',
        h: 0.4,
        fontSize: 14,
        bold: true,
        color: rubricColor,
        align: 'right',
        rtlMode: true,
        fontFace: 'Arial'
      });

      const rightItems = slide.rightColumn.items.map(it => `• ${it}`).join('\n\n');
      s.addText(rightItems, {
        x: '54%',
        y: currentY + 0.6,
        w: '39%',
        h: 2.8,
        fontSize: 11,
        color: textColor,
        align: 'right',
        rtlMode: true,
        fontFace: 'Arial'
      });

      // Left Box (Documented Reality)
      s.addShape(pptx.ShapeType.rect, {
        x: '5%',
        y: currentY,
        w: '43%',
        h: 3.6,
        fill: { color: isDark ? '142A24' : 'DCFCE7' },
        line: { color: '059669', width: 1.5 }
      });

      s.addText(slide.leftColumn.header || 'الثابت الموثق', {
        x: '7%',
        y: currentY + 0.15,
        w: '39%',
        h: 0.4,
        fontSize: 14,
        bold: true,
        color: '059669',
        align: 'right',
        rtlMode: true,
        fontFace: 'Arial'
      });

      const leftItems = slide.leftColumn.items.map(it => `• ${it}`).join('\n\n');
      s.addText(leftItems, {
        x: '7%',
        y: currentY + 0.6,
        w: '39%',
        h: 2.8,
        fontSize: 11,
        color: textColor,
        align: 'right',
        rtlMode: true,
        fontFace: 'Arial'
      });
    } 
    // Document Page / Multi-Section Layout
    else if (slide.sections && slide.sections.length > 0) {
      slide.sections.forEach((sec, sIdx) => {
        const secY = currentY + (sIdx * 1.6);
        if (secY < 5.8) {
          s.addText(sec.heading, {
            x: '5%',
            y: secY,
            w: '90%',
            h: 0.4,
            fontSize: 13,
            bold: true,
            color: accentColor,
            align: 'right',
            rtlMode: true,
            fontFace: 'Arial'
          });

          s.addText(sec.content, {
            x: '5%',
            y: secY + 0.4,
            w: '90%',
            h: 0.9,
            fontSize: 11,
            color: textColor,
            align: 'right',
            rtlMode: true,
            fontFace: 'Arial'
          });
        }
      });
    } 
    // Bullets Layout
    else if (slide.bullets && slide.bullets.length > 0) {
      const bulletText = slide.bullets.map(b => `• ${b}`).join('\n\n');
      s.addText(bulletText, {
        x: '5%',
        y: currentY,
        w: '90%',
        h: 3.5,
        fontSize: 12,
        color: textColor,
        align: 'right',
        rtlMode: true,
        fontFace: 'Arial'
      });
    }

    // Quote layout
    if (slide.quote) {
      s.addShape(pptx.ShapeType.rect, {
        x: '5%',
        y: '72%',
        w: '90%',
        h: 1.2,
        fill: { color: isDark ? '1E293B' : 'FEF3C7' },
        line: { color: accentColor, width: 1 }
      });

      s.addText(`"${slide.quote}" — ${slide.quoteAuthor || ''} (${slide.quoteSource || ''})`, {
        x: '7%',
        y: '74%',
        w: '86%',
        h: 0.8,
        fontSize: 10,
        italic: true,
        color: textColor,
        align: 'right',
        rtlMode: true,
        fontFace: 'Arial'
      });
    }
  });

  const fileName = `${deck.title.replace(/[\/\\?%*:|"<>]/g, '_')}_Presentation.pptx`;
  await pptx.writeFile({ fileName });
}

/**
 * Exports a SlideDeck or A4 Dossier to Microsoft Word (.docx)
 */
export async function exportDeckToDOCX(deck: SlideDeck): Promise<void> {
  const sectionsChildren: (Paragraph | Table)[] = [];

  // 1. Header Banner
  sectionsChildren.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: 'ميزان التاريخ — منصة التحقيق والتوثيق الأكاديمي',
          bold: true,
          size: 24,
          color: '9E2A2B',
          font: 'Arial',
          rightToLeft: true
        })
      ]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 300 },
      children: [
        new TextRun({
          text: deck.title,
          bold: true,
          size: 36,
          color: 'B45309',
          font: 'Arial',
          rightToLeft: true
        })
      ]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
      children: [
        new TextRun({
          text: `نوع الملف: ${deck.format === 'document' ? 'ملف وثائق وتحقيق تاريخي A4' : 'عرض تقديمي أكاديمي'} • النموذج: ${deck.modelUsed || 'جيميناي'} • تاريخ الصدور: ${new Date().toLocaleDateString('ar-EG')}`,
          size: 18,
          color: '64748B',
          font: 'Arial',
          rightToLeft: true
        })
      ]
    })
  );

  // 2. Add Each Slide / Dossier Page
  deck.slides.forEach((slide, index) => {
    // Section Header
    sectionsChildren.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        alignment: AlignmentType.RIGHT,
        spacing: { before: 300, after: 150 },
        children: [
          new TextRun({
            text: `[${index + 1}] ${slide.title}`,
            bold: true,
            size: 26,
            color: '1E293B',
            font: 'Arial',
            rightToLeft: true
          })
        ]
      })
    );

    if (slide.subtitle) {
      sectionsChildren.push(
        new Paragraph({
          alignment: AlignmentType.RIGHT,
          spacing: { after: 150 },
          children: [
            new TextRun({
              text: slide.subtitle,
              italics: true,
              size: 20,
              color: '475569',
              font: 'Arial',
              rightToLeft: true
            })
          ]
        })
      );
    }

    // Comparison Table if comparison layout
    if (slide.layout === 'comparison' && slide.rightColumn && slide.leftColumn) {
      const table = new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                width: { size: 50, type: WidthType.PERCENTAGE },
                shading: { fill: 'DCFCE7', type: ShadingType.CLEAR },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.RIGHT,
                    children: [
                      new TextRun({
                        text: slide.leftColumn.header || 'الثابت الموثق في المراجع',
                        bold: true,
                        color: '059669',
                        font: 'Arial',
                        rightToLeft: true
                      })
                    ]
                  }),
                  ...slide.leftColumn.items.map(it => 
                    new Paragraph({
                      alignment: AlignmentType.RIGHT,
                      bullet: { level: 0 },
                      children: [
                        new TextRun({
                          text: it,
                          font: 'Arial',
                          rightToLeft: true
                        })
                      ]
                    })
                  )
                ]
              }),
              new TableCell({
                width: { size: 50, type: WidthType.PERCENTAGE },
                shading: { fill: 'FEE2E2', type: ShadingType.CLEAR },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.RIGHT,
                    children: [
                      new TextRun({
                        text: slide.rightColumn.header || 'الدعوى الشائعة',
                        bold: true,
                        color: '9E2A2B',
                        font: 'Arial',
                        rightToLeft: true
                      })
                    ]
                  }),
                  ...slide.rightColumn.items.map(it => 
                    new Paragraph({
                      alignment: AlignmentType.RIGHT,
                      bullet: { level: 0 },
                      children: [
                        new TextRun({
                          text: it,
                          font: 'Arial',
                          rightToLeft: true
                        })
                      ]
                    })
                  )
                ]
              })
            ]
          })
        ]
      });
      sectionsChildren.push(table);
    }

    // Document Sections
    if (slide.sections && slide.sections.length > 0) {
      slide.sections.forEach(sec => {
        sectionsChildren.push(
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { before: 150, after: 80 },
            children: [
              new TextRun({
                text: `◄ ${sec.heading}`,
                bold: true,
                size: 22,
                color: 'B45309',
                font: 'Arial',
                rightToLeft: true
              })
            ]
          }),
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { after: 100 },
            children: [
              new TextRun({
                text: sec.content,
                size: 20,
                color: '1E293B',
                font: 'Arial',
                rightToLeft: true
              })
            ]
          })
        );

        if (sec.sourceQuote) {
          sectionsChildren.push(
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              spacing: { after: 120 },
              indent: { right: 400 },
              children: [
                new TextRun({
                  text: `«${sec.sourceQuote}»`,
                  italics: true,
                  size: 19,
                  color: '78350F',
                  font: 'Arial',
                  rightToLeft: true
                })
              ]
            })
          );
        }
      });
    }

    // Bullets
    if (slide.bullets && slide.bullets.length > 0) {
      slide.bullets.forEach(b => {
        sectionsChildren.push(
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            bullet: { level: 0 },
            children: [
              new TextRun({
                text: b,
                size: 20,
                font: 'Arial',
                rightToLeft: true
              })
            ]
          })
        );
      });
    }

    // Quote
    if (slide.quote) {
      sectionsChildren.push(
        new Paragraph({
          alignment: AlignmentType.RIGHT,
          spacing: { before: 150, after: 150 },
          indent: { right: 500 },
          children: [
            new TextRun({
              text: `«${slide.quote}»`,
              bold: true,
              italics: true,
              size: 21,
              color: '9A3412',
              font: 'Arial',
              rightToLeft: true
            }),
            new TextRun({
              text: ` — ${slide.quoteAuthor || ''} (${slide.quoteSource || ''})`,
              size: 18,
              color: '64748B',
              font: 'Arial',
              rightToLeft: true
            })
          ]
        })
      );
    }

    // Footnotes
    if (slide.footnotes && slide.footnotes.length > 0) {
      sectionsChildren.push(
        new Paragraph({
          alignment: AlignmentType.RIGHT,
          spacing: { before: 150, after: 50 },
          children: [
            new TextRun({
              text: 'المصادر والهوامش:',
              bold: true,
              size: 16,
              color: '64748B',
              font: 'Arial',
              rightToLeft: true
            })
          ]
        })
      );
      slide.footnotes.forEach(fn => {
        sectionsChildren.push(
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [
              new TextRun({
                text: `[${fn.index}] ${fn.text}`,
                size: 16,
                color: '64748B',
                font: 'Arial',
                rightToLeft: true
              })
            ]
          })
        );
      });
    }
  });

  const doc = new Document({
    sections: [
      {
        properties: {},
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: 'ميزان التاريخ — وثيقة تحقيق علمية موثقة',
                    size: 16,
                    color: '94A3B8',
                    font: 'Arial',
                    rightToLeft: true
                  })
                ]
              })
            ]
          })
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    children: ['صفحة ', PageNumber.CURRENT, ' من ', PageNumber.TOTAL_PAGES],
                    size: 16,
                    color: '94A3B8',
                    font: 'Arial'
                  })
                ]
              })
            ]
          })
        },
        children: sectionsChildren
      }
    ]
  });

  const blob = await import('docx').then(m => m.Packer.toBlob(doc));
  const fileName = `${deck.title.replace(/[\/\\?%*:|"<>]/g, '_')}_Dossier.docx`;
  saveAs(blob, fileName);
}

/**
 * High-Resolution PNG or JPG Image Exporter from any HTML Element / Slide
 */
export async function exportElementToImage(
  element: HTMLElement,
  fileName: string,
  imageFormat: 'png' | 'jpeg' = 'png',
  scale: number = 2
): Promise<void> {
  const canvas = await html2canvas(element, {
    scale: scale,
    useCORS: true,
    backgroundColor: '#0A0F1D',
    logging: false,
    allowTaint: true
  });

  const dataUrl = canvas.toDataURL(`image/${imageFormat}`, 0.95);
  const link = document.createElement('a');
  link.download = `${fileName.replace(/[\/\\?%*:|"<>]/g, '_')}.${imageFormat === 'jpeg' ? 'jpg' : 'png'}`;
  link.href = dataUrl;
  link.click();
}

/**
 * Exports single Investigation Case or AnalysisResult to Microsoft Word (.docx)
 */
export async function exportCaseToDOCX(result: AnalysisResult | Case, queryKey: string): Promise<void> {
  const title = result.title || queryKey;
  const sectionsChildren: (Paragraph | Table)[] = [];

  // Title Banner
  sectionsChildren.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: 'ميزان التاريخ — محضر وزن وتحقيق تاريخي',
          bold: true,
          size: 24,
          color: '9E2A2B',
          font: 'Arial',
          rightToLeft: true
        })
      ]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 250 },
      children: [
        new TextRun({
          text: title,
          bold: true,
          size: 34,
          color: 'B45309',
          font: 'Arial',
          rightToLeft: true
        })
      ]
    })
  );

  // Verdict Summary Box
  const verdictText = result.verdict === 'myth' ? 'خرافة / لا أصل له' : result.verdict === 'fact' ? 'ثابت تاريخياً' : result.verdict === 'partial' ? 'حقيقة مشوبة / خلط' : 'محل خلاف بين المؤرخين';
  const verdictBg = result.verdict === 'fact' ? 'DCFCE7' : result.verdict === 'myth' ? 'FEE2E2' : 'FEF3C7';
  const verdictColor = result.verdict === 'fact' ? '059669' : result.verdict === 'myth' ? '9E2A2B' : 'D97706';

  sectionsChildren.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 100, type: WidthType.PERCENTAGE },
              shading: { fill: verdictBg, type: ShadingType.CLEAR },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: `الحكم التاريخي النهائي: [ ${verdictText} ]`,
                      bold: true,
                      size: 24,
                      color: verdictColor,
                      font: 'Arial',
                      rightToLeft: true
                    })
                  ]
                })
              ]
            })
          ]
        })
      ]
    }),
    new Paragraph({ spacing: { after: 200 } })
  );

  // Dual Comparison (Claim vs Reality)
  sectionsChildren.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              shading: { fill: 'F0FDF4', type: ShadingType.CLEAR },
              children: [
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  children: [
                    new TextRun({
                      text: '◄ الثابت والموثق في المصادر:',
                      bold: true,
                      size: 22,
                      color: '059669',
                      font: 'Arial',
                      rightToLeft: true
                    })
                  ]
                }),
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  spacing: { before: 100 },
                  children: [
                    new TextRun({
                      text: result.reality || '',
                      size: 20,
                      font: 'Arial',
                      rightToLeft: true
                    })
                  ]
                })
              ]
            }),
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              shading: { fill: 'FEF2F2', type: ShadingType.CLEAR },
              children: [
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  children: [
                    new TextRun({
                      text: '◄ الدعوى الشائعة:',
                      bold: true,
                      size: 22,
                      color: '9E2A2B',
                      font: 'Arial',
                      rightToLeft: true
                    })
                  ]
                }),
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  spacing: { before: 100 },
                  children: [
                    new TextRun({
                      text: result.claim || '',
                      size: 20,
                      font: 'Arial',
                      rightToLeft: true
                    })
                  ]
                })
              ]
            })
          ]
        })
      ]
    })
  );

  // Note & Critical Synthesis
  if (result.note) {
    sectionsChildren.push(
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        spacing: { before: 250, after: 100 },
        children: [
          new TextRun({
            text: 'تخريج الأدلة وحواشي التحقيق:',
            bold: true,
            size: 22,
            color: 'B45309',
            font: 'Arial',
            rightToLeft: true
          })
        ]
      }),
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        children: [
          new TextRun({
            text: result.note,
            size: 20,
            color: '334155',
            font: 'Arial',
            rightToLeft: true
          })
        ]
      })
    );
  }

  // Full Markdown Body
  if (result.markdown) {
    sectionsChildren.push(
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        spacing: { before: 300, after: 150 },
        children: [
          new TextRun({
            text: 'المتن الكامل للدراسة التاريخية المقارنة:',
            bold: true,
            size: 24,
            color: '1E293B',
            font: 'Arial',
            rightToLeft: true
          })
        ]
      })
    );

    const paragraphs = result.markdown.split('\n\n');
    paragraphs.forEach(p => {
      const cleanP = p.replace(/[#*`_]/g, '').trim();
      if (cleanP) {
        sectionsChildren.push(
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { after: 100 },
            children: [
              new TextRun({
                text: cleanP,
                size: 20,
                font: 'Arial',
                rightToLeft: true
              })
            ]
          })
        );
      }
    });
  }

  const doc = new Document({
    sections: [
      {
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: 'ميزان التاريخ — محضر تحقيق موثق',
                    size: 16,
                    color: '94A3B8',
                    font: 'Arial',
                    rightToLeft: true
                  })
                ]
              })
            ]
          })
        },
        children: sectionsChildren
      }
    ]
  });

  const blob = await import('docx').then(m => m.Packer.toBlob(doc));
  const fileName = `${title.replace(/[\/\\?%*:|"<>]/g, '_')}_Investigation.docx`;
  saveAs(blob, fileName);
}
