const fs = require('fs');
let code = fs.readFileSync('src/components/BorhanAssistant.tsx', 'utf8');

// Replace hardcoded purple/dark theme with semantic variables
const replacements = [
  { regex: /bg-\[#1e293b\]/g, replacement: 'bg-bg-panel2' },
  { regex: /bg-\[#0f172a\]/g, replacement: 'bg-bg-deep' },
  { regex: /text-\[#a78bfa\]/g, replacement: 'text-gold-bright' },
  { regex: /border-\[#8b5cf6\]\/50/g, replacement: 'border-gold-bright/50' },
  { regex: /border-\[#8b5cf6\]\/40/g, replacement: 'border-gold-bright/40' },
  { regex: /border-\[#8b5cf6\]\/30/g, replacement: 'border-gold-bright/30' },
  { regex: /border-\[#8b5cf6\]/g, replacement: 'border-gold-bright' },
  { regex: /bg-\[#a78bfa\]/g, replacement: 'bg-gold-bright' },
  { regex: /bg-\[#8b5cf6\]\/20/g, replacement: 'bg-gold-bright/20' },
  { regex: /bg-\[#8b5cf6\]/g, replacement: 'bg-gold-bright' },
  { regex: /text-\[#e2e8f0\]/g, replacement: 'text-parchment' },
  { regex: /border-\[#334155\]/g, replacement: 'border-border-panel' },
  { regex: /text-\[#c4b5fd\]/g, replacement: 'text-parchment' },
  { regex: /text-\[#94a3b8\]/g, replacement: 'text-muted-blue' },
  { regex: /text-white/g, replacement: 'text-parchment' },
  { regex: /bg-\[#1a1f2e\]/g, replacement: 'bg-bg-panel' },
  { regex: /border-\[#4b5563\]/g, replacement: 'border-border-panel' },
  { regex: /placeholder-\[#64748b\]/g, replacement: 'placeholder-muted-blue' }
];

replacements.forEach(r => {
  code = code.replace(r.regex, r.replacement);
});

fs.writeFileSync('src/components/BorhanAssistant.tsx', code);
console.log("Patched BorhanAssistant.tsx");
