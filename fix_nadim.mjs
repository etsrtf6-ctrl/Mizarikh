import fs from 'fs';

let code = fs.readFileSync('src/components/NadimAssistant.tsx', 'utf8');

// The main chat input area:
// className="w-full min-w-[240px] h-20 bg-white/20 text-ink placeholder-ink/50 border border-ink/20 p-2 rounded-lg focus:outline-none focus:border-ink/50 custom-scroll resize-none text-[13.5px]"
code = code.replace(/text-ink placeholder-ink\/50 border border-ink\/20/g, 'text-parchment placeholder-parchment/50 border border-parchment/20');
code = code.replace(/focus:border-ink\/50/g, 'focus:border-parchment/50');

// bg-ink/10 and hover:bg-ink/20
code = code.replace(/bg-ink\/10 hover:bg-ink\/20/g, 'bg-parchment/10 hover:bg-parchment/20');
// peer-checked:after:bg-ink (toggle switch)
code = code.replace(/peer-checked:after:bg-ink/g, 'peer-checked:after:bg-parchment');
// bg-ink animate-ping (deep thinking dot)
code = code.replace(/bg-ink animate-ping/g, 'bg-parchment animate-ping');

// There is a 'bg-ink text-gold-bright hover:bg-ink/90' which means dark background button.
// In dark mode ink is dark, in light mode ink is light.
// If it's a dark button we probably want 'bg-bg-panel border-border-panel' or similar.
// Let's replace 'bg-ink text-gold-bright hover:bg-ink/90' with 'bg-bg-panel text-gold-bright border border-border-panel hover:bg-bg-panel2'
code = code.replace(/bg-ink text-gold-bright hover:bg-ink\/90/g, 'bg-bg-panel text-gold-bright border border-border-panel hover:bg-bg-panel2');

fs.writeFileSync('src/components/NadimAssistant.tsx', code);
console.log("Fixed NadimAssistant");
