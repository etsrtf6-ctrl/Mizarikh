import fs from 'fs';

function fixFile(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Replace futuristic model names with the actual production ones
    content = content.replace(/gemini-3\.7-flash/g, 'gemini-2.5-flash');
    content = content.replace(/gemini-3\.6-flash/g, 'gemini-2.0-flash');
    content = content.replace(/gemini-3\.5-flash/g, 'gemini-1.5-flash');
    content = content.replace(/gemini-3\.1-flash-lite/g, 'gemini-2.0-flash-lite-preview-02-05');
    content = content.replace(/gemini-3\.1-pro-preview/g, 'gemini-2.5-pro');
    content = content.replace(/gemini-3\.1-pro/g, 'gemini-2.5-pro');
    content = content.replace(/gemini-3\.1-flash/g, 'gemini-1.5-flash');
    
    fs.writeFileSync(filePath, content);
}

fixFile('server.ts');
fixFile('src/server/universalAiProvider.ts');
console.log("Fixed model names");
