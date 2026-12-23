import fs from 'fs';

let code = fs.readFileSync('server.ts', 'utf8');

const regex = /app\.post\("\/api\/smart-starter", async \(req, res\) => \{[\s\S]*?res\.json\(\{ text: "هل قام طارق بن زياد بإحراق سفن جيشه بعد عبور مضيق جبل طارق؟", modelUsed: "fallback" \}\);\n    \}\n  \}\);/g;

const replacement = `app.post("/api/smart-starter", async (req, res) => {
    try {
      const { type = 'claim', context = '', currentInput = '', model, exclude = [], category = 'all' } = req.body;
      
      const systemContext = "أنت محرك ذكاء اصطناعي متخصص في التاريخ الإسلامي والاستشراق ضمن منصة 'ميزان التاريخ'. مهمتك الأساسية توليد نصوص وأسئلة تاريخية أكاديمية دقيقة جداً. استجب دائماً باللغة العربية وفي سطر واحد فقط ومباشر بدون أي مقدمات أو شروحات إضافية.";
      let prompt = '';
      
      if (type === 'claim') {
        prompt = currentInput && currentInput.trim().length > 1
          ? \`أكمل هذا السؤال أو الدعوى التاريخية بأسلوب علمي ومثير للبحث والتحقيق المقارن في التاريخ:\\n"\${currentInput}"\\nالسياق الإضافي: "\${context}"\\nأعطني فقط نص الدعوى/السؤال المكتمل بشكل مباشر وموجز في سطر واحد بدون أي مقدمات أو علامات تنصيص زائدة.\`
          : \`أنت محرك رصد الشائعات التاريخية والاستشراقية المتداولة في النقاش العام والوسائط المعاصرة.\\nولد دعوى أو شبهة تاريخية فريدة أو سؤالاً جدلياً محيراً في التاريخ الإسلامي أو الاستشراق يستحق الموازنة الفورية والتحقيق الوثائقي.\\n\${category && category !== 'all' ? \`التصنيف المطلوب: \${category}\\n\` : ''}\${context ? \`السياق التاريخي: \${context}\\n\` : ''}\${exclude && exclude.length > 0 ? \`تجنب تماماً تكرار أي من هذه الدعاوى التي تم طرحها مسبقاً: \${JSON.stringify(exclude.slice(-15))}\\n\` : ''}أعطني فقط نص السؤال/الدعوى في سطر واحد كصياغة رشيقة تبدأ بـ "هل..." بدون مقدمات أو علامات تنصيص.\`;
      } else if (type === 'slide_topic') {
        prompt = currentInput && currentInput.trim().length > 1
          ? \`أكمل وصِغ هذا العنوان ليكون عنوان عرض تقديمي تاريخي احترافي وجذاب:\\n"\${currentInput}"\\nالسياق: "\${context}"\\nأعطني فقط العنوان المكتمل في سطر واحد بدون مقدمات.\`
          : \`اقترح عنواناً لمحور تحقيق تاريخي مشوق ومناسب لعرض تقديمي تفاعلي مبني على السياق التالي:\\n"\${context || 'دراسات تاريخية مقارنة بين المتداول والموثق'}"\\nأعطني فقط العنوان في سطر واحد بدون مقدمات.\`;
      } else if (type === 'slide_refine') {
        prompt = \`اقترح تعليمة واحدة ذكية ومحددة لتحسين شريحة العرض التقديمي التالية وجعلها أكثر قوة وتوثيقاً (مثل: إضافة مقارنة رقمية، أو اقتباس من الطبري، أو تعزيز نقد الأسانيد):\\nالسياق/الشريحة: "\${context}"\\nأعطني فقط جملة التعليمة في سطر واحد بدون مقدمات.\`;
      } else if (type === 'nadim_question') {
        prompt = \`اقترح سؤالاً حوارياً نقدياً ذكياً يوجهه الباحث إلى المساعد التاريخي "نديم" بخصوص هذه القضية:\\n"\${context || currentInput || 'الروايات التاريخية المتضاربة'}"\\nأعطني فقط نص السؤال في سطر واحد بأسلوب حواري رشيق بدون مقدمات.\`;
      } else if (type === 'borhan_question') {
        prompt = \`اقترح إشكالاً منهجياً أو مسألة نقد أسانيد عميقة موجهة إلى محرك الاستدلال العميق "برهان" بخصوص:\\n"\${context || currentInput || 'مناهج نقد الروايات التاريخية وتوثيقها'}"\\nأعطني فقط نص الإشكال في سطر واحد بأسلوب أكاديمي رصين بدون مقدمات.\`;
      } else {
        prompt = \`أكمل هذه الجملة بأسلوب توثيقي تاريخي رشيق بناءً على السياق:\\nالنص الحالي: "\${currentInput}"\\nالسياق: "\${context}"\\nأعطني فقط الإكمال المباشر بدون مقدمات.\`;
      }

      const fallbacks = [
        'هل قام طارق بن زياد بإحراق سفن جيشه بعد عبور مضيق جبل طارق؟',
        'هل أحرق عمرو بن العاص مكتبة الإسكندرية بأمر من عمر بن الخطاب؟',
        'هل أعلن نابليون بونابرت إسلامه سراً أثناء الحملة الفرنسية على مصر؟',
        'هل كان هارون الرشيد يقضي ليله بين الجواري ومجالس الطرب فقط؟',
        'هل قام صلاح الدين الأيوبي بإبادة الفاطميين وإحراق مكتباتهم بالكامل؟',
        'هل سقطت الأندلس بسبب انشغال أهلها بالموسيقى واللهو والقصور؟',
        'هل الحديث النبوي صُنع في القرنين الثاني والثالث لأغراض سياسية؟',
        'هل أحرق عثمان بن عفان مصاحف الصحابة لطمس قراءات معارضة؟',
        'هل خُدع أبو موسى الأشعري في واقعة التحكيم بصفين من عمرو بن العاص؟',
        'هل اقتصرت العلوم الإسلامية على نقل التراث اليوناني دون إبداع؟',
        'هل كانت الدولة الأموية دولة تعصب قبلي حرمت الموالي من حقوقهم؟',
        'هل أباد هارون الرشيد البرامكة بسبب قصة غرامية سرية بين جعفر والعباسة؟',
        'هل كان الوزير ابن العلقمي هو السبب الوحيد في سقوط بغداد بيد هولاكو؟',
        'هل انتشر الإسلام في جنوب شرق آسيا بالتجارة والأخلاق أم بالقوة العسكرية؟'
      ];

      try {
        const response = await universalAI.generateContent({
          modelId: model || 'kilo-auto/free',
          prompt,
          systemInstruction: systemContext,
          temperature: 0.85,
          maxTokens: 100
        });

        let txt = (response.text || '').replace(/^[\\"\\']|[\\"\\']$/g, '').trim();
        
        // Cleanup common AI hallucinations
        if (txt.startsWith('إليك') || txt.startsWith('حسنا') || txt.startsWith('بناءً على')) {
            const lines = txt.split('\\n').filter(l => l.trim().length > 0);
            txt = lines[lines.length - 1].replace(/^[\\"\\']|[\\"\\']$/g, '').trim();
        }

        if (txt && txt.length > 2 && !txt.includes('{}') && txt.split(' ').length > 2) {
          return res.json({ text: txt, modelUsed: response.modelUsed });
        }
      } catch (innerErr) {
        console.warn('Smart starter AI failure, using fallback array', innerErr);
      }

      // Fallback
      const excludedSet = new Set(Array.isArray(exclude) ? exclude : []);
      const available = fallbacks.filter(f => !excludedSet.has(f));
      const pool = available.length > 0 ? available : fallbacks;
      const resultText = pool[Math.floor(Math.random() * pool.length)];

      return res.json({ text: resultText, modelUsed: 'fallback' });
    } catch (e: any) {
      console.error("Error in /api/smart-starter:", e);
      return res.json({ text: "هل قام طارق بن زياد بإحراق سفن جيشه بعد عبور مضيق جبل طارق؟", modelUsed: "fallback" });
    }
  });`;

if(code.match(regex)) {
    code = code.replace(regex, replacement);
    fs.writeFileSync('server.ts', code);
    console.log("Patched server.ts successfully");
} else {
    console.log("Could not find regex pattern in server.ts");
}
