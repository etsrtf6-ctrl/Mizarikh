import fs from 'fs';

let content = fs.readFileSync('src/components/slides/LiveCursorForge.tsx', 'utf8');

content = content.replace('<span className="font-mono">GEMINI FORGE ENGINE</span>', `<span className="font-mono">{modelName ? \`\${modelName.replace(/^models\\//, '').replace('kilo/', 'KILO ').toUpperCase()} ENGINE\` : 'FORGE STREAM ENGINE'}</span>`);

content = content.replace('<span className="font-bold">Gemini Forge</span>', `<span className="font-bold">{modelName?.includes('kilo') ? 'Kilo Gateway' : modelName?.includes('openrouter') ? 'OpenRouter Engine' : 'AI Forge Engine'}</span>`);

fs.writeFileSync('src/components/slides/LiveCursorForge.tsx', content);
console.log("Updated LiveCursorForge branding to be dynamic");
