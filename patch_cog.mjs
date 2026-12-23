import fs from 'fs';
let code = fs.readFileSync('src/components/CognitiveFlowModal.tsx', 'utf8');

const replacements = [
  { regex: /bg-\[#181614\]/g, replacement: 'bg-bg-deep' },
  { regex: /bg-\[#221f1c\]/g, replacement: 'bg-bg-panel' },
  { regex: /bg-\[#2a2622\]/g, replacement: 'bg-bg-panel2' },
  { regex: /bg-\[#332e2a\]/g, replacement: 'bg-bg-panel2/80' },
  { regex: /bg-\[#1f1c19\]/g, replacement: 'bg-bg-panel' },
  { regex: /bg-\[#141210\]/g, replacement: 'bg-bg-deep' },
  { regex: /bg-\[#1e1a17\]/g, replacement: 'bg-bg-panel' },
  { regex: /bg-\[#241f1a\]/g, replacement: 'bg-bg-panel2' },
  { regex: /bg-\[#1d1a17\]/g, replacement: 'bg-bg-panel' },
  { regex: /text-white/g, replacement: 'text-parchment' }
];

replacements.forEach(r => {
  code = code.replace(r.regex, r.replacement);
});

fs.writeFileSync('src/components/CognitiveFlowModal.tsx', code);
console.log("Patched CognitiveFlowModal.tsx");
