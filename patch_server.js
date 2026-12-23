const fs = require('fs');

let content = fs.readFileSync('server.ts', 'utf8');

// 1. Add import
if (!content.includes('repairAndParseJson')) {
  content = content.replace(
    'import { universalAI } from "./src/server/universalAiProvider";',
    'import { universalAI, repairAndParseJson } from "./src/server/universalAiProvider";'
  );
}

// 2. Replace JSON parse block
const marker = 'generatedJson = JSON.parse(cleanedText);';
if (content.includes(marker)) {
  const sliceBefore = content.substring(0, content.indexOf('let cleanedText = fullText.replace'));
  const sliceAfter = content.substring(content.indexOf(marker) + marker.length);

  const replacementBlock = `generatedJson = repairAndParseJson(fullText);
      } catch (err) {
        lastErr = err;
        console.warn("Primary stream generation notice:", err.message);
      }

      if (!generatedJson || !generatedJson.slides || generatedJson.slides.length === 0) {
        console.warn("Activating resilient Gemini fallback generator...");
        res.write("data: " + JSON.stringify({ type: "thought", thought: "تأمين الجودة: جاري استكمال البناء التلقائي بإنشاء الهيكل الكامل..." }) + "\\n\\n");
        let fallbackText = "";
        try {
          await universalAI.generateStream({
            model: "gemini-2.5-flash",
            prompt: prompt,
            jsonMode: true,
            onDelta: (chunk) => {
              if (chunk) {
                fallbackText += chunk;
                res.write("data: " + JSON.stringify({ type: "chunk", chunk }) + "\\n\\n");
              }
            },
            onThought: (thoughtChunk) => {
              if (thoughtChunk) {
                res.write("data: " + JSON.stringify({ type: "thought", thought: thoughtChunk }) + "\\n\\n");
              }
            }
          });
          generatedJson = repairAndParseJson(fallbackText);
        } catch (fallbackErr) {
          console.error("Resilient fallback error:", fallbackErr.message);
        }`;

  content = sliceBefore + replacementBlock + sliceAfter;
}

fs.writeFileSync('server.ts', content);
console.log('Patched server.ts successfully!');
