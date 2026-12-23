import fs from 'fs';
import path from 'path';

function replaceInFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  let content = fs.readFileSync(filePath, 'utf8');

  // Replace obsolete Google models with official current models
  // gemini-2.5-flash -> gemini-2.5-flash
  // gemini-2.0-flash -> gemini-2.5-flash
  // gemini-1.5-flash -> gemini-2.5-flash
  // gemini-2.0-flash-lite-preview-02-05 -> gemini-2.5-flash
  // gemini-2.5-pro -> gemini-2.5-pro
  // gemini-3.7-flash -> gemini-2.5-flash
  // gemini-3.6-flash -> gemini-2.5-flash
  // gemini-3.1-pro-preview -> gemini-2.5-pro
  // gemini-3.1-pro -> gemini-2.5-pro
  // gemini-3.1-flash -> gemini-2.5-flash

  // TTS models: gemini-2.5-flash-tts -> gemini-2.5-flash

  content = content.replace(/gemini-2\.0-flash-lite-preview-02-05/g, 'gemini-2.5-flash');
  content = content.replace(/gemini-2\.0-flash-exp/g, 'gemini-2.5-flash');
  content = content.replace(/gemini-2\.0-flash/g, 'gemini-2.5-flash');
  content = content.replace(/gemini-1\.5-flash/g, 'gemini-2.5-flash');
  content = content.replace(/gemini-3\.7-flash/g, 'gemini-2.5-flash');
  content = content.replace(/gemini-3\.6-flash/g, 'gemini-2.5-flash');
  content = content.replace(/gemini-3\.5-flash/g, 'gemini-2.5-flash');
  content = content.replace(/gemini-3\.1-flash-lite/g, 'gemini-2.5-flash');
  content = content.replace(/gemini-3\.1-pro-preview/g, 'gemini-2.5-pro');
  content = content.replace(/gemini-3\.1-pro/g, 'gemini-2.5-pro');
  content = content.replace(/gemini-3\.1-flash/g, 'gemini-2.5-flash');
  
  content = content.replace(/gemini-2\.5-flash-tts-preview/g, 'gemini-2.5-flash');
  content = content.replace(/gemini-2\.5-flash-tts/g, 'gemini-2.5-flash');

  fs.writeFileSync(filePath, content);
}

function processDir(dir) {
  const files = fs.readdirSync(dir);
  for (const f of files) {
    const fullPath = path.join(dir, f);
    if (fs.statSync(fullPath).isDirectory()) {
      if (f !== 'node_modules' && f !== 'dist' && f !== '.git') {
        processDir(fullPath);
      }
    } else if (fullPath.endsWith('.ts') || fullPath.endsWith('.tsx') || fullPath.endsWith('.js') || fullPath.endsWith('.json')) {
      replaceInFile(fullPath);
    }
  }
}

replaceInFile('server.ts');
processDir('src');

console.log("Replaced obsolete models in all files");
