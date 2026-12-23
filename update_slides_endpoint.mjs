import fs from 'fs';

let content = fs.readFileSync('server.ts', 'utf8');

const targetBlock = `      try {
        await universalAI.generateStream({
          model: model,
          prompt: prompt,
          jsonMode: true,
          onDelta: (chunk) => {
            if (chunk) {
              fullText += chunk;
              res.write(\`data: \${JSON.stringify({ type: 'chunk', chunk })}\\n\\n\`);
            }
          },
          onThought: (thoughtChunk) => {
            if (thoughtChunk) {
              res.write(\`data: \${JSON.stringify({ type: 'thought', thought: thoughtChunk })}\\n\\n\`);
            }
          }
        });

        let cleanedText = fullText.replace(/\\\`\\\`\\\`json/gi, '').replace(/\\\`\\\`\\\`/g, '').trim();
        
        // Find the first { and last } to extract JSON object
        const firstBrace = cleanedText.indexOf('{');
        const lastBrace = cleanedText.lastIndexOf('}');
        if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
          cleanedText = cleanedText.substring(firstBrace, lastBrace + 1);
        }

        generatedJson = JSON.parse(cleanedText);
      } catch (err) {
        lastErr = err;
        console.warn(\`Deck stream generation failed with \${model}:\`, err.message);
      }`;

const newBlock = `      try {
        await universalAI.generateStream({
          model: model,
          prompt: prompt,
          jsonMode: true,
          onDelta: (chunk) => {
            if (chunk) {
              fullText += chunk;
              res.write(\`data: \${JSON.stringify({ type: 'chunk', chunk })}\\n\\n\`);
            }
          },
          onThought: (thoughtChunk) => {
            if (thoughtChunk) {
              res.write(\`data: \${JSON.stringify({ type: 'thought', thought: thoughtChunk })}\\n\\n\`);
            }
          }
        });

        let cleanedText = fullText.replace(/\\\`\\\`\\\`json/gi, '').replace(/\\\`\\\`\\\`/g, '').trim();
        const firstBrace = cleanedText.indexOf('{');
        const lastBrace = cleanedText.lastIndexOf('}');
        if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
          cleanedText = cleanedText.substring(firstBrace, lastBrace + 1);
        }

        generatedJson = JSON.parse(cleanedText);
      } catch (err) {
        lastErr = err;
        console.warn(\`Deck stream generation failed with \${model}:\`, err.message);
      }

      // Resilient Fallback to Google Gemini if Primary Model Failed or Output Invalid JSON
      if (!generatedJson || !generatedJson.slides || generatedJson.slides.length === 0) {
        console.warn(\`Primary model \${model} failed to produce valid JSON deck. Triggering resilient Google Gemini fallback stream...\`);
        res.write(\`data: \${JSON.stringify({ type: 'thought', thought: 'النموذج الأولي واجه صعوبة في التنسيق. جاري التحويل الفوري لنظام التوليد الاحتياطي (Gemini Engine) لضمان إنتاج الوثيقة الكاملة...' })}\\n\\n\`);
        
        let fallbackFullText = "";
        try {
          await universalAI.generateStream({
            model: 'gemini-2.5-flash',
            prompt: prompt,
            jsonMode: true,
            onDelta: (chunk) => {
              if (chunk) {
                fallbackFullText += chunk;
                res.write(\`data: \${JSON.stringify({ type: 'chunk', chunk })}\\n\\n\`);
              }
            },
            onThought: (thoughtChunk) => {
              if (thoughtChunk) {
                res.write(\`data: \${JSON.stringify({ type: 'thought', thought: thoughtChunk })}\\n\\n\`);
              }
            }
          });

          let cleanedFallback = fallbackFullText.replace(/\\\`\\\`\\\`json/gi, '').replace(/\\\`\\\`\\\`/g, '').trim();
          const fBrace = cleanedFallback.indexOf('{');
          const lBrace = cleanedFallback.lastIndexOf('}');
          if (fBrace !== -1 && lBrace !== -1 && lBrace > fBrace) {
            cleanedFallback = cleanedFallback.substring(fBrace, lBrace + 1);
          }
          generatedJson = JSON.parse(cleanedFallback);
        } catch (fErr) {
          console.error("Resilient fallback stream generation also failed:", fErr.message);
        }
      }`;

content = content.replace(targetBlock, newBlock);

fs.writeFileSync('server.ts', content);
console.log("Updated generate-slides endpoint with resilient real-time fallback");
