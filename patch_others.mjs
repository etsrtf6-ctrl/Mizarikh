import fs from 'fs';

function patchFile(file, replacements) {
    if (!fs.existsSync(file)) return;
    let code = fs.readFileSync(file, 'utf8');
    replacements.forEach(r => {
        code = code.replace(r.regex, r.replacement);
    });
    fs.writeFileSync(file, code);
    console.log("Patched", file);
}

// SlideStudioModal
patchFile('src/components/slides/SlideStudioModal.tsx', [
  { regex: /bg-\[#040711\]\/95/g, replacement: 'bg-bg-deep/95' }
]);

// LiveExecutionStream
patchFile('src/components/slides/LiveExecutionStream.tsx', [
  { regex: /bg-\[#02050E\]\/95/g, replacement: 'bg-bg-deep/95' }
]);

// ManuscriptVault
patchFile('src/components/ManuscriptVault.tsx', [
  { regex: /bg-\[#FAF8F5\]/g, replacement: 'bg-bg-deep' }
]);

// ControlCenter
patchFile('src/components/ControlCenter.tsx', [
  // Keep semantic colors for fact/partial/myth as they are meaning-based, but change others if needed
  { regex: /bg-\[#F3F4F6\]\/40/g, replacement: 'bg-bg-panel2/40' }
]);

// CognitiveTerminal
patchFile('src/components/CognitiveTerminal.tsx', [
  { regex: /bg-\[#1A1A1A\]/g, replacement: 'bg-bg-panel' },
  { regex: /bg-\[#2D2D2D\]/g, replacement: 'bg-bg-panel2' }
]);

