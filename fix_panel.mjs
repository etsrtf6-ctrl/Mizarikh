import fs from 'fs';

let code = fs.readFileSync('src/components/ComparisonPanel.tsx', 'utf8');

// Replace the main inverted background
code = code.replace(/bg-parchment/g, 'bg-bg-panel2');

// Replace ink with parchment (since ink was dark text on light bg, now we need light text on dark bg)
code = code.replace(/text-ink/g, 'text-parchment');
code = code.replace(/bg-ink/g, 'bg-parchment');
code = code.replace(/border-ink/g, 'border-parchment');

// Ensure markdown-body works correctly (if it uses specific classes that we just renamed)
// Wait, we also need to fix EvidenceScaleVisual.tsx

fs.writeFileSync('src/components/ComparisonPanel.tsx', code);
console.log("Fixed ComparisonPanel");
