import fs from 'fs';

let content = fs.readFileSync('src/server/universalAiProvider.ts', 'utf8');

// Replace normalizeMessages
const oldNormalize = `private normalizeMessages(options: ProviderRequestOptions): Array<{ role: string; content: string }> {
    const list: Array<{ role: string; content: string }> = [];
    if (options.systemInstruction) {
      list.push({ role: 'system', content: options.systemInstruction });
    }
    if (options.messages && options.messages.length > 0) {
      for (const m of options.messages) {
        list.push({ role: m.role, content: m.content });
      }
    } else if (options.prompt) {
      list.push({ role: 'user', content: options.prompt });
    }
    return list;
  }`;

const newNormalize = `private normalizeMessages(options: ProviderRequestOptions): Array<{ role: string; content: string }> {
    const list: Array<{ role: string; content: string }> = [];
    let sys = options.systemInstruction || '';
    if (options.jsonMode) {
      sys += "\\n\\nCRITICAL DIRECTIVE: You MUST respond strictly with valid raw JSON starting with '{' and ending with '}'. Do NOT include conversational text, preambles, introductory commentary, or markdown formatting blocks. Output pure raw JSON directly.";
    }
    if (sys.trim()) {
      list.push({ role: 'system', content: sys });
    }
    if (options.messages && options.messages.length > 0) {
      for (const m of options.messages) {
        list.push({ role: m.role, content: m.content });
      }
    } else if (options.prompt) {
      list.push({ role: 'user', content: options.prompt });
    }
    return list;
  }`;

content = content.replace(oldNormalize, newNormalize);

fs.writeFileSync('src/server/universalAiProvider.ts', content);
console.log("Updated normalizeMessages in universalAiProvider.ts");
