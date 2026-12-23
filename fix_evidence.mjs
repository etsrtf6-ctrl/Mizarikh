import fs from 'fs';

let code = fs.readFileSync('src/components/EvidenceScaleVisual.tsx', 'utf8');

code = code.replace(/text-ink/g, 'text-parchment');
code = code.replace(/bg-ink/g, 'bg-parchment');
code = code.replace(/border-ink/g, 'border-parchment');

fs.writeFileSync('src/components/EvidenceScaleVisual.tsx', code);
console.log("Fixed EvidenceScaleVisual");
