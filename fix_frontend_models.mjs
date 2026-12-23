import fs from 'fs';

function fixFile(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    
    content = content.replace(/gemini-3\.7-flash/g, 'gemini-2.5-flash');
    content = content.replace(/gemini-3\.6-flash/g, 'gemini-2.0-flash');
    content = content.replace(/gemini-3\.5-flash/g, 'gemini-1.5-flash');
    content = content.replace(/gemini-3\.1-flash-lite/g, 'gemini-2.0-flash-lite-preview-02-05');
    content = content.replace(/gemini-3\.1-pro-preview/g, 'gemini-2.5-pro');
    content = content.replace(/gemini-3\.1-pro/g, 'gemini-2.5-pro');
    content = content.replace(/gemini-3\.1-flash/g, 'gemini-1.5-flash');
    
    // Also fix the UI text if it says "Gemini 3.7 Flash"
    content = content.replace(/Gemini 3\.7 Flash/gi, 'Gemini 2.5 Flash');
    content = content.replace(/Gemini 3\.6 Flash/gi, 'Gemini 2.0 Flash');
    content = content.replace(/Gemini 3\.5 Flash/gi, 'Gemini 1.5 Flash');
    content = content.replace(/Gemini 3\.1 Pro/gi, 'Gemini 2.5 Pro');
    content = content.replace(/Gemini 3\.1 Flash Lite/gi, 'Gemini 2.0 Flash Lite');
    
    fs.writeFileSync(filePath, content);
}

fixFile('src/App.tsx');
fixFile('src/lib/storage.ts');
console.log("Fixed frontend models");
