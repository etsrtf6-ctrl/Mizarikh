import fs from 'fs';

let providerContent = fs.readFileSync('src/server/universalAiProvider.ts', 'utf8');

// Replace candidateModels in universalAiProvider.ts
providerContent = providerContent.replace(
  /const candidateModels = Array\.from\(new Set\(\[\s*rawModel,[\s\S]*?\]\)\);/g,
  `const candidateModels = Array.from(new Set([
      rawModel,
      'gemini-2.5-flash',
      'gemini-2.5-pro'
    ]));`
);

// Fix fallback in universalAiProvider catch block
providerContent = providerContent.replace(
  /return await this\.callGoogle\('gemini-2\.0-flash', options\);/g,
  "return await this.callGoogle('gemini-2.5-flash', options);"
);

// Fix cleanAndSanitizeModel
providerContent = providerContent.replace(
  /if \(!m\) return "gemini-2\.0-flash";/g,
  'if (!m) return "gemini-2.5-flash";'
);

fs.writeFileSync('src/server/universalAiProvider.ts', providerContent);

// Fix server.ts fallback models
let serverContent = fs.readFileSync('server.ts', 'utf8');

serverContent = serverContent.replace(
  /const fallbackModels = \[\s*"gemini-2\.5-flash",\s*"gemini-2\.0-flash",\s*"gemini-2\.0-flash-lite-preview-02-05",\s*"gemini-2\.5-pro"\s*\];/g,
  'const fallbackModels = ["gemini-2.5-flash", "gemini-2.5-pro"];'
);

serverContent = serverContent.replace(/gemini-2\.0-flash/g, 'gemini-2.5-flash');

fs.writeFileSync('server.ts', serverContent);

console.log("Cleaned up model fallbacks in server.ts and universalAiProvider.ts");
