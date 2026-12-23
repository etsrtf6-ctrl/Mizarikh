import fs from 'fs';
let code = fs.readFileSync('src/server/universalAiProvider.ts', 'utf8');

const targetStr = `  private async callOpenRouter(modelId: string, options: ProviderRequestOptions): Promise<ProviderResponse> {
    const apiKey = options.providerKeys?.openrouter || process.env.OPENROUTER_API_KEY || '';
    const messages = this.normalizeMessages(options);

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://mizan-al-tarikh.app',
      'X-Title': 'Mizan Al-Tarikh Historical Engine'
    };
    if (apiKey) {
      headers['Authorization'] = \`Bearer \${apiKey}\`;
    }`;

const replaceStr = `  private async callOpenRouter(modelId: string, options: ProviderRequestOptions): Promise<ProviderResponse> {
    const apiKey = options.providerKeys?.openrouter || process.env.OPENROUTER_API_KEY || '';
    
    if (!apiKey) {
      throw new Error('OpenRouter API Key is required. Please provide it in Provider Hub or environment.');
    }

    const messages = this.normalizeMessages(options);

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Authorization': \`Bearer \${apiKey}\`,
      'HTTP-Referer': 'https://mizan-al-tarikh.app',
      'X-Title': 'Mizan Al-Tarikh Historical Engine'
    };`;

if(code.includes(targetStr)) {
    code = code.replace(targetStr, replaceStr);
    fs.writeFileSync('src/server/universalAiProvider.ts', code);
    console.log("Patched callOpenRouter successfully");
} else {
    console.log("Failed to find target string in callOpenRouter");
}
