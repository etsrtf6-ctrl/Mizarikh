import fs from 'fs';
let code = fs.readFileSync('src/types.ts', 'utf8');

code = code.replace("export type SlideTheme = 'manuscript' | 'cosmic' | 'academic' | 'emerald' | 'minimal' | 'royal_gold';", "export type SlideTheme = 'manuscript' | 'cosmic' | 'academic' | 'emerald' | 'minimal' | 'royal_gold' | 'ocean' | 'midnight' | 'sand';");

fs.writeFileSync('src/types.ts', code);
console.log("Patched types.ts");
