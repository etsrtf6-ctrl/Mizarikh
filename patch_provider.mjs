import fs from 'fs';
let code = fs.readFileSync('src/server/universalAiProvider.ts', 'utf8');

const targetStr = `      const trimmed = buffer.trim();
      if (trimmed.startsWith('STEP:') || trimmed.startsWith('THOUGHT:')) {
        const thought = trimmed.replace(/^(STEP|THOUGHT):/, '').trim();
        thoughts.push(thought);
        options.onThought?.(thought);
      } else {
        fullText += buffer;
        options.onDelta?.(buffer);
      }
    }`;

const replaceStr = `      const trimmed = buffer.trim();
      if (trimmed.startsWith('STEP:') || trimmed.startsWith('THOUGHT:')) {
        const thought = trimmed.replace(/^(STEP|THOUGHT):/, '').trim();
        thoughts.push(thought);
        options.onThought?.(thought);
      } else {
        fullText += buffer;
        options.onDelta?.(buffer);
      }
    }
    
    // Check if the JSON is incomplete (e.g. stopped due to MAX_TOKENS) and we requested JSON mode
    if (options.jsonMode && fullText.trim()) {
      let cleaned = fullText.replace(/\`\`\`json/gi, '').replace(/\`\`\`/g, '').trim();
      if (cleaned.startsWith('{') && !cleaned.endsWith('}')) {
          console.log("[UniversalAIProvider] Model stopped before finishing JSON. Attempting to complete...");
          options.onThought?.("...جاري إكمال بقية التوليد للنموذج (Resuming text generation)...");
          
          try {
             // Ask it to continue exactly from where it left off
             contents.push({
                 role: 'model',
                 parts: [{ text: fullText }]
             });
             contents.push({
                 role: 'user',
                 parts: [{ text: "توقفت قبل إكمال الهيكل. أكمل بدقة وبنفس تنسيق JSON من حيث توقفت، لا تقم بإعادة كتابة ما سبق، فقط أكمل النص الناقص لإنهاء الهيكل من حيث انقطع." }]
             });
             
             let continuationStream = await this.ai.models.generateContentStream({
               model: 'gemini-3.6-flash', // fallback to reliable
               contents,
               config
             });
             
             for await (const chunk of continuationStream) {
                 const chunkText = chunk.text || "";
                 if (chunkText) {
                     fullText += chunkText;
                     options.onDelta?.(chunkText);
                 }
             }
          } catch (e) {
             console.warn("Failed to resume generation:", e.message);
          }
      }
    }`;

if(code.includes(targetStr)) {
   code = code.replace(targetStr, replaceStr);
   fs.writeFileSync('src/server/universalAiProvider.ts', code);
   console.log("Patched universalAiProvider.ts for auto-resume");
} else {
   console.log("Could not find target string in universalAiProvider.ts");
}
