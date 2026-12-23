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

patchFile('src/components/ProviderHubModal.tsx', [
  { regex: /bg-\[#0b1220\]/g, replacement: 'bg-bg-deep' },
  { regex: /bg-\[#121b30\]/g, replacement: 'bg-bg-panel' },
  { regex: /bg-\[#1a2542\]/g, replacement: 'bg-bg-panel2' },
  { regex: /border-\[#28345a\]/g, replacement: 'border-border-panel' },
  { regex: /bg-slate-900/g, replacement: 'bg-bg-panel2' },
  { regex: /bg-slate-800/g, replacement: 'bg-bg-panel' },
  { regex: /border-slate-700/g, replacement: 'border-border-panel' }
]);

patchFile('src/components/NadimAssistant.tsx', [
  { regex: /bg-\[#0f172a\]/g, replacement: 'bg-bg-deep' },
  { regex: /bg-\[#1e293b\]/g, replacement: 'bg-bg-panel' },
  { regex: /bg-\[#334155\]/g, replacement: 'bg-bg-panel2' },
  { regex: /border-\[#334155\]/g, replacement: 'border-border-panel' }
]);

