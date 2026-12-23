
import fs from 'fs';

const filePath = 'server.ts';
let content = fs.readFileSync(filePath, 'utf8');

const personaCode = fs.readFileSync('persona_code.txt', 'utf8');
const ttsAndNadimCode = fs.readFileSync('tts_nadim_code.txt', 'utf8');

let lines = content.split('\n');

// 1. Insert generate-persona at original spot (before tts-models)
let ttsModelsStart = lines.findIndex(l => l.includes('app.get("/api/tts-models"'));
if (ttsModelsStart !== -1) {
    lines.splice(ttsModelsStart, 0, ...personaCode.split('\n'));
}

// 2. Replace corrupted TTS/Nadim
let ttsStart = lines.findIndex(l => l.includes('app.post("/api/tts"'));
let borhanStart = lines.findIndex(l => l.includes('// Dedicated endpoint for "برهان"'));

if (ttsStart !== -1 && borhanStart !== -1) {
    // The Nadim chat endpoint ends right before Borhan
    // We want to replace from ttsStart to borhanStart - 1
    lines.splice(ttsStart, borhanStart - ttsStart, ...ttsAndNadimCode.split('\n'));
}

fs.writeFileSync(filePath, lines.join('\n'));
console.log('Server repaired successfully');
