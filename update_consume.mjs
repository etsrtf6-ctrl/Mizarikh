import fs from 'fs';

let content = fs.readFileSync('src/server/universalAiProvider.ts', 'utf8');

const oldConsume = `  private async consumeSSEStream(
    response: Response,
    options: ProviderRequestOptions,
    providerName: string,
    modelName: string
  ): Promise<ProviderResponse> {
    const reader = response.body?.getReader();
    if (!reader) throw new Error('Response body is null');
    const decoder = new TextDecoder('utf-8');
    let fullText = '';
    let buffer = '';
    const thoughts: string[] = [];

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith('data:')) continue;
        const dataStr = trimmed.replace(/^data:\\s*/, '');
        if (dataStr === '[DONE]') continue;

        try {
          const parsed = JSON.parse(dataStr);
          const delta = parsed.choices?.[0]?.delta?.content || parsed.choices?.[0]?.delta?.reasoning || parsed.choices?.[0]?.text || '';
          const reasoning = parsed.choices?.[0]?.delta?.reasoning_content;

          if (reasoning) {
            thoughts.push(reasoning);
            options.onThought?.(reasoning);
          }

          if (delta) {
            // Check for step annotations
            if (delta.startsWith('STEP:') || delta.startsWith('THOUGHT:')) {
              const th = delta.replace(/^(STEP|THOUGHT):/, '').trim();
              thoughts.push(th);
              options.onThought?.(th);
            } else {
              fullText += delta;
              options.onDelta?.(delta);
            }
          }
        } catch {
          // Non-JSON SSE line
        }
      }
    }

    return {
      text: fullText,
      thoughts,
      modelUsed: modelName,
      providerUsed: providerName
    };
  }`;

const newConsume = `  private async consumeSSEStream(
    response: Response,
    options: ProviderRequestOptions,
    providerName: string,
    modelName: string
  ): Promise<ProviderResponse> {
    const reader = response.body?.getReader();
    if (!reader) throw new Error('Response body is null');
    const decoder = new TextDecoder('utf-8');
    let fullText = '';
    let buffer = '';
    let hasJsonStarted = !options.jsonMode;
    const thoughts: string[] = [];

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith('data:')) continue;
        const dataStr = trimmed.replace(/^data:\\s*/, '');
        if (dataStr === '[DONE]') continue;

        try {
          const parsed = JSON.parse(dataStr);
          const delta = parsed.choices?.[0]?.delta?.content || parsed.choices?.[0]?.delta?.text || parsed.choices?.[0]?.text || '';
          const reasoning = parsed.choices?.[0]?.delta?.reasoning_content || parsed.choices?.[0]?.delta?.reasoning;

          if (reasoning) {
            thoughts.push(reasoning);
            options.onThought?.(reasoning);
          }

          if (delta) {
            if (delta.startsWith('STEP:') || delta.startsWith('THOUGHT:')) {
              const th = delta.replace(/^(STEP|THOUGHT):/, '').trim();
              thoughts.push(th);
              options.onThought?.(th);
              continue;
            }

            if (options.jsonMode && !hasJsonStarted) {
              const braceIdx = delta.indexOf('{');
              if (braceIdx !== -1) {
                const preText = delta.substring(0, braceIdx).trim();
                if (preText) {
                  thoughts.push(preText);
                  options.onThought?.(preText);
                }
                const jsonPart = delta.substring(braceIdx);
                hasJsonStarted = true;
                fullText += jsonPart;
                options.onDelta?.(jsonPart);
              } else {
                if (delta.trim()) {
                  thoughts.push(delta);
                  options.onThought?.(delta);
                }
              }
            } else {
              fullText += delta;
              options.onDelta?.(delta);
            }
          }
        } catch {
          // Non-JSON SSE line
        }
      }
    }

    return {
      text: fullText,
      thoughts,
      modelUsed: modelName,
      providerUsed: providerName
    };
  }`;

content = content.replace(oldConsume, newConsume);

fs.writeFileSync('src/server/universalAiProvider.ts', content);
console.log("Updated consumeSSEStream in universalAiProvider.ts");
