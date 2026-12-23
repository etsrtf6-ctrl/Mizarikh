import { GoogleGenAI } from "@google/genai";

export interface ProviderRequestOptions {
  model: string;
  systemInstruction?: string;
  messages?: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>;
  prompt?: string;
  temperature?: number;
  maxTokens?: number;
  jsonMode?: boolean;
  stream?: boolean;
  grounding?: boolean;
  providerKeys?: {
    openrouter?: string;
    mistral?: string;
    groq?: string;
    kilo?: string;
    routerway?: string;
  };
  onThought?: (thought: string) => void;
  onDelta?: (text: string) => void;
  audioOutput?: boolean;
  voiceName?: string;
}

export interface ProviderResponse {
  text: string;
  thoughts?: string[];
  modelUsed: string;
  providerUsed: string;
  audioData?: string;
  finishReason?: string;
}

export class UniversalAIProvider {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }

  /**
   * Determine provider and clean model id from the model string
   */
  public parseModel(modelString?: string): { provider: string; modelId: string } {
    if (!modelString) return { provider: 'google', modelId: 'gemini-3.6-flash' };

    const str = modelString.trim();
    if (str.startsWith('openrouter/')) {
      return { provider: 'openrouter', modelId: str.replace('openrouter/', '') };
    }
    if (str.startsWith('pollinations/')) {
      return { provider: 'pollinations', modelId: str.replace('pollinations/', '') };
    }
    if (str.startsWith('mistral/')) {
      return { provider: 'mistral', modelId: str.replace('mistral/', '') };
    }
    if (str.startsWith('groq/')) {
      return { provider: 'groq', modelId: str.replace('groq/', '') };
    }
    if (str.startsWith('kilo/')) {
      return { provider: 'kilo', modelId: str.replace('kilo/', '') };
    }
    if (str.startsWith('routerway/')) {
      return { provider: 'routerway', modelId: str.replace('routerway/', '') };
    }

    // Default to Google Gemini
    return { provider: 'google', modelId: str.replace(/^models\//, '') };
  }

  /**
   * Helper for retrying a function with backoff
   */
  private async withRetry<T>(fn: () => Promise<T>, options: { maxRetries?: number; initialDelay?: number } = {}): Promise<T> {
    const maxRetries = options.maxRetries ?? 2;
    let delay = options.initialDelay ?? 1000;
    let lastError: any;

    for (let i = 0; i <= maxRetries; i++) {
      try {
        return await fn();
      } catch (err: any) {
        lastError = err;
        const errMsg = err.message || String(err);
        const isRetryable = errMsg.includes('503') || errMsg.includes('429') || errMsg.includes('RESOURCE_EXHAUSTED') || errMsg.includes('Service Unavailable') || errMsg.includes('Quota exceeded');
        
        if (isRetryable && i < maxRetries) {
          console.log(`[UniversalAI] Retryable error (${errMsg}). Retrying in ${delay}ms... (Attempt ${i + 1}/${maxRetries})`);
          await new Promise(resolve => setTimeout(resolve, delay));
          delay *= 2; // Exponential backoff
          continue;
        }
        throw err;
      }
    }
    throw lastError;
  }

  /**
   * Universal streaming generator for all providers with automatic fallback
   */
  public async generateStream(options: ProviderRequestOptions): Promise<ProviderResponse> {
    const { provider, modelId } = this.parseModel(options.model);

    // Build fallback chain list of actions to attempt in sequence
    const attempts: Array<{ name: string; run: (opts: ProviderRequestOptions) => Promise<ProviderResponse> }> = [];

    if (options.audioOutput) {
      // For audio generation, strictly adhere to the user's chosen model without fallback hopping
      attempts.push({
        name: `Google Audio Model: ${modelId}`,
        run: (opts) => this.withRetry(() => this.callGoogle(modelId, opts), { maxRetries: 1 })
      });
    } else {
      // 1. Primary Attempt
      attempts.push({
        name: `Primary: ${provider}/${modelId}`,
        run: async (opts) => {
          return await this.withRetry(async () => {
            if (provider === 'openrouter') return await this.callOpenRouter(modelId, opts);
            if (provider === 'pollinations') return await this.callPollinations(modelId, opts);
            if (provider === 'mistral') return await this.callMistral(modelId, opts);
            if (provider === 'groq') return await this.callGroq(modelId, opts);
            if (provider === 'kilo') return await this.callKilo(modelId, opts);
            if (provider === 'routerway') return await this.callOpenRouter(modelId, opts);
            return await this.callGoogle(modelId, opts);
          });
        }
      });

      // 2. Kilo free gateway (completely free, zero project quota limits, high performance)
      attempts.push({
        name: 'Kilo fallback: kilo-auto/free',
        run: (opts) => this.withRetry(() => this.callKilo('kilo-auto/free', opts))
      });

      // 3. Pollinations (as alternative free backup)
      attempts.push({
        name: 'Pollinations fallback: openai',
        run: (opts) => this.withRetry(() => this.callPollinations('openai', opts))
      });

      // 4. Google gemini-3.6-flash (last resort if primary wasn't already trying it)
      if (provider !== 'google' || (modelId !== 'gemini-3.6-flash' && modelId !== 'models/gemini-3.6-flash')) {
        attempts.push({
          name: 'Google fallback: gemini-3.6-flash',
          run: (opts) => this.withRetry(() => this.callGoogle('gemini-3.6-flash', opts))
        });
      }
    }

    let lastError: any = null;
    const errors: string[] = [];
    for (let i = 0; i < attempts.length; i++) {
      const attempt = attempts[i];
      try {
        if (i > 0) {
          console.log(`[UniversalAIProvider] Attempting fallback ${i}/${attempts.length - 1}: ${attempt.name}`);
        }
        
        let currentOptions = { ...options };
        let result = await attempt.run(currentOptions);
        
        // --- Automatic Continuation Loop ---
        // If the response is truncated (length/max_tokens) or JSON is visibly incomplete, try to continue
        let continuations = 0;
        const MAX_CONTINUATIONS = 3;
        
        while (
          (result.finishReason === 'length' || result.finishReason === 'max_tokens' || 
           (options.jsonMode && result.text.trim().length > 10 && !result.text.trim().endsWith('}'))) && 
          continuations < MAX_CONTINUATIONS
        ) {
          console.log(`[UniversalAIProvider] Detected truncation (${result.finishReason || 'incomplete JSON'}). Resuming... ${continuations + 1}/${MAX_CONTINUATIONS}`);
          options.onThought?.(`...جاري استكمال البيانات المقطوعة (${continuations + 1})...`);
          
          // Prepare continuation options
          const prevMessages = currentOptions.messages || (currentOptions.prompt ? [{ role: 'user' as const, content: currentOptions.prompt }] : []);
          currentOptions = {
            ...options,
            messages: [
              ...prevMessages,
              { role: 'assistant' as const, content: result.text },
              { role: 'user' as const, content: "توقفت في منتصف النص. أكمل فوراً من الكلمة الأخيرة التي توقفت عندها بدقة. لا تكرر أي شيء مما سبق، ولا تعد كتابة العناوين أو الهيكل الخارجي. فقط أكمل نص الـ JSON الناقص ليكون صالحاً برمجياً." }
            ],
            prompt: undefined
          };
          
          try {
            // Re-run the SAME attempt with updated options
            const nextPart = await attempt.run(currentOptions).catch(() => null); 
            
            if (!nextPart || !nextPart.text) break;
            
            result.text += nextPart.text;
            result.finishReason = nextPart.finishReason;
            continuations++;
          } catch (e) {
            console.warn("[UniversalAIProvider] Continuation attempt failed:", e);
            break; 
          }
        }
        
        return result;
      } catch (err: any) {
        lastError = err;
        const msg = err.message || String(err);
        errors.push(`${attempt.name}: ${msg}`);
        console.warn(`[UniversalAIProvider] ${attempt.name} failed after retries: ${msg}`);
      }
    }

    throw new Error(`تعذر التوليد عبر جميع المحاولات:\n${errors.map(e => '- ' + e).join('\n')}`);
  }

  /**
   * Universal non-streaming generator for structured calls
   */
  public async generateContent(options: ProviderRequestOptions): Promise<ProviderResponse> {
    const collected: string[] = [];
    const thoughts: string[] = [];

    const result = await this.generateStream({
      ...options,
      stream: false,
      onDelta: (chunk) => collected.push(chunk),
      onThought: (th) => thoughts.push(th)
    });

    return {
      text: result.text || collected.join(''),
      thoughts: result.thoughts?.length ? result.thoughts : thoughts,
      modelUsed: result.modelUsed,
      providerUsed: result.providerUsed,
      audioData: result.audioData
    };
  }

  // --- Provider Implementations ---

  /**
   * 1. Google Gemini via @google/genai SDK
   */
  private async callGoogle(modelId: string, options: ProviderRequestOptions): Promise<ProviderResponse> {
    const requestedModel = (modelId || "gemini-3.6-flash").replace(/^models\//, '').trim();
    const rawModel = (requestedModel.includes('tts') || requestedModel.includes('preview') || requestedModel.includes('pro')) ? 'gemini-3.6-flash' : requestedModel;
    const contents: any[] = [];

    if (options.messages && options.messages.length > 0) {
      for (const m of options.messages) {
        if (m.role === 'system') continue;
        contents.push({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }]
        });
      }
    } else if (options.prompt) {
      contents.push({
        role: 'user',
        parts: [{ text: options.prompt }]
      });
    }

    const config: any = {};
    if (options.systemInstruction) {
      config.systemInstruction = options.systemInstruction;
    }
    if (options.temperature !== undefined) {
      config.temperature = options.temperature;
    }
    if (options.maxTokens) {
      config.maxOutputTokens = options.maxTokens;
    }
    if (options.jsonMode && !options.audioOutput) {
      config.responseMimeType = "application/json";
    } else if (options.audioOutput) {
      // For audio output, don't set responseMimeType if it's invalid (e.g., audio/wav is not supported here).
      // We assume audio will be returned as inlineData within the response if audioOutput is requested
      // and the model supports it, but we should not set an invalid mime type.
      config.responseModalities = ['AUDIO'];
      if (options.voiceName) {
        config.speechConfig = {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: options.voiceName } }
        };
      }
    }
    if (options.grounding) {
      config.tools = [{ googleSearch: {} }];
    }

    let fullText = "";
    const thoughts: string[] = [];

    let responseStream: any;
    try {
      responseStream = await this.ai.models.generateContentStream({
        model: rawModel,
        contents,
        config
      });
    } catch (err: any) {
      const errMsg = err.message || String(err);
      if (errMsg.includes('429') || errMsg.includes('RESOURCE_EXHAUSTED')) {
        throw new Error(`Google Gemini (${rawModel}): Quota exceeded (429). Please switch to Kilo/Pollinations.`);
      }
      if (errMsg.includes('503') || errMsg.includes('UNAVAILABLE') || errMsg.includes('Service Unavailable') || errMsg.includes('high demand')) {
        throw new Error(`Google Gemini (${rawModel}): Model is currently overloaded (503). Retrying or switching to fallback...`);
      }
      console.warn(`[UniversalAIProvider] Google model ${rawModel} failed: ${errMsg}`);
      
      // If tool-based grounding failed, try once without it
      if (config.tools) {
        try {
          const noToolConfig = { ...config };
          delete noToolConfig.tools;
          responseStream = await this.ai.models.generateContentStream({
            model: rawModel,
            contents,
            config: noToolConfig
          });
        } catch (toolErr) {
          throw err;
        }
      } else {
        throw err;
      }
    }

    if (!responseStream) {
      throw new Error("Failed to generate content stream from Google Gemini.");
    }

    let buffer = "";
    let audioData: string | undefined;

    for await (const chunk of responseStream) {
      const candidate = (chunk as any).candidates?.[0];
      const parts = candidate?.content?.parts;
      if (parts && Array.isArray(parts)) {
        for (const part of parts) {
          if (part.thought) {
            const thoughtStr = typeof part.thought === 'string' ? part.thought : (part.thought as any).text || part.text;
            if (thoughtStr) {
              thoughts.push(thoughtStr);
              options.onThought?.(thoughtStr);
            }
          }
          if (part.inlineData?.data) {
            audioData = part.inlineData.data;
          }
        }
      }

      const chunkText = chunk.text || "";
      if (chunkText) {
        buffer += chunkText;
        let lines = buffer.split('\n');
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith('STEP:') || trimmed.startsWith('THOUGHT:')) {
            const thought = trimmed.replace(/^(STEP|THOUGHT):/, '').trim();
            if (thought) {
              thoughts.push(thought);
              options.onThought?.(thought);
            }
          } else {
            fullText += line + '\n';
            options.onDelta?.(line + '\n');
          }
        }
      }
    }

    if (buffer) {
      const trimmed = buffer.trim();
      if (trimmed.startsWith('STEP:') || trimmed.startsWith('THOUGHT:')) {
        const thought = trimmed.replace(/^(STEP|THOUGHT):/, '').trim();
        thoughts.push(thought);
        options.onThought?.(thought);
      } else {
        fullText += buffer;
        options.onDelta?.(buffer);
      }
    }
    
    // Check for truncation manually since Gemini SDK might not provide finish_reason easily in current wrapper
    let finishReason: string | undefined;
    if (options.jsonMode) {
      const cleaned = fullText.replace(/```json/gi, '').replace(/```/g, '').trim();
      if (cleaned.startsWith('{') && !cleaned.endsWith('}')) {
        finishReason = 'length';
      }
    }

    return {
      text: fullText,
      thoughts,
      modelUsed: rawModel,
      providerUsed: 'google',
      audioData,
      finishReason
    };
  }

  /**
   * 2. OpenRouter Official API (Supports 200+ models with SSE streaming)
   */
  private async callOpenRouter(modelId: string, options: ProviderRequestOptions): Promise<ProviderResponse> {
    const apiKey = options.providerKeys?.openrouter || process.env.OPENROUTER_API_KEY || '';
    
    if (!apiKey) {
      throw new Error('OpenRouter API Key is required. Please provide it in Provider Hub or environment.');
    }

    const messages = this.normalizeMessages(options);

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': 'https://mizan-al-tarikh.app',
      'X-Title': 'Mizan Al-Tarikh Historical Engine'
    };

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: modelId,
        messages,
        temperature: options.temperature ?? 0.7,
        max_tokens: options.maxTokens ?? 4000,
        stream: true,
        /* no response_format for Kilo */
      }),
      signal: AbortSignal.timeout(60000)
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`OpenRouter error (${response.status}): ${errText}`);
    }

    return await this.consumeSSEStream(response, options, 'openrouter', modelId);
  }

  /**
   * 3. Pollinations.ai Official Free Text API (No API key needed)
   */
  private async callPollinations(modelId: string, options: ProviderRequestOptions): Promise<ProviderResponse> {
    const messages = this.normalizeMessages(options);
    const cleanModel = modelId.replace(/^pollinations\//, '');

    const response = await fetch('https://text.pollinations.ai/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messages,
        model: cleanModel || 'openai',
        stream: true,
        temperature: options.temperature ?? 0.7
      }),
      signal: AbortSignal.timeout(60000)
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Pollinations error (${response.status}): ${errText}`);
    }

    // Pollinations streaming can be either raw text chunks or SSE
    return await this.consumeRawOrSSEStream(response, options, 'pollinations', cleanModel);
  }

  /**
   * 4. Mistral AI Official API
   */
  private async callMistral(modelId: string, options: ProviderRequestOptions): Promise<ProviderResponse> {
    const apiKey = options.providerKeys?.mistral || process.env.MISTRAL_API_KEY || '';
    if (!apiKey) {
      throw new Error('Mistral API Key is required. Please add your key in Provider Hub or environment.');
    }

    const messages = this.normalizeMessages(options);
    const cleanModel = modelId.replace(/^mistral\//, '');

    const response = await fetch('https://api.mistral.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: cleanModel || 'mistral-large-latest',
        messages,
        temperature: options.temperature ?? 0.7,
        stream: true
      }),
      signal: AbortSignal.timeout(60000)
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Mistral error (${response.status}): ${errText}`);
    }

    return await this.consumeSSEStream(response, options, 'mistral', cleanModel);
  }

  /**
   * 5. Groq Cloud Official API
   */
  private async callGroq(modelId: string, options: ProviderRequestOptions): Promise<ProviderResponse> {
    const apiKey = options.providerKeys?.groq || process.env.GROQ_API_KEY || '';
    if (!apiKey) {
      throw new Error('Groq API Key is required. Please add your key in Provider Hub or environment.');
    }

    const messages = this.normalizeMessages(options);
    const cleanModel = modelId.replace(/^groq\//, '');

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: cleanModel || 'llama-3.3-70b-versatile',
        messages,
        temperature: options.temperature ?? 0.7,
        stream: true
      }),
      signal: AbortSignal.timeout(60000)
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Groq error (${response.status}): ${errText}`);
    }

    return await this.consumeSSEStream(response, options, 'groq', cleanModel);
  }

  /**
   * 6. Kilo AI Gateway Official API (Supports free tier kilo-auto/free without API key)
   */
  private async callKilo(modelId: string, options: ProviderRequestOptions): Promise<ProviderResponse> {
    const rawModel = modelId.replace(/^kilo\//, '').trim();
    const effectiveModel = rawModel || 'kilo-auto/free';
    const rawApiKey = options.providerKeys?.kilo || process.env.KILO_API_KEY || 'anonymous';
    const apiKey = (!rawApiKey || rawApiKey.trim() === '' || rawApiKey.includes('YOUR_KEY_HERE')) ? 'anonymous' : rawApiKey;
    const messages = this.normalizeMessages(options);

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': 'https://mizan-al-tarikh.app',
      'X-Title': 'Mizan Al-Tarikh Historical Engine'
    };

    try {
      const response = await fetch('https://api.kilo.ai/api/gateway/chat/completions', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: effectiveModel,
          messages,
          temperature: options.temperature ?? 0.7,
          max_tokens: options.maxTokens ?? 4000,
          stream: true,
          /* no response_format for kilo */
        }),
        signal: AbortSignal.timeout(120000) // Increased to 120s for deep research
      });

      if (!response.ok) {
        const errText = await response.text();
        if (response.status === 429) {
          throw new Error('Kilo Gateway: Too many requests. Please wait a moment.');
        }
        throw new Error(`Kilo Gateway API error (${response.status}): ${errText}`);
      }

      return await this.consumeSSEStream(response, options, 'kilo', effectiveModel);
    } catch (kiloErr: any) {
      if (kiloErr.name === 'TimeoutError' || kiloErr.message?.includes('timeout')) {
        throw new Error('Kilo Gateway: The request timed out while generating deep historical content. Please try again.');
      }
      throw new Error(`Kilo Gateway fetch exception: ${kiloErr.message}`);
    }
  }

  // --- Helper Stream Processors ---

  private normalizeMessages(options: ProviderRequestOptions): Array<{ role: string; content: string }> {
    const list: Array<{ role: string; content: string }> = [];
    let sys = options.systemInstruction || '';
    if (options.jsonMode) {
      sys += "\n\nCRITICAL DIRECTIVE: You MUST respond ONLY with a raw JSON object starting immediately with '{' and ending with '}'. Do NOT output any conversational text, thoughts, explanations, or preambles before the '{'. Do NOT use unescaped double quotes inside string values (use single quotes ' or escape with \").";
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
  }

  private async consumeSSEStream(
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
    let hasStartedJson = false;
    const thoughts: string[] = [];

    let finishReason: string | undefined;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith('data:')) continue;
        const dataStr = trimmed.replace(/^data:\s*/, '');
        if (dataStr === '[DONE]') continue;

        try {
          const parsed = JSON.parse(dataStr);
          const choice = parsed.choices?.[0];
          const delta = choice?.delta?.content || choice?.delta?.reasoning || choice?.text || '';
          const reasoning = choice?.delta?.reasoning_content;
          
          if (choice?.finish_reason) {
            finishReason = choice.finish_reason;
          }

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
              // Deduplication / Cumulative check for Kilo (and others if needed)
              let textToAppend = delta;
              
              if (options.jsonMode && !hasStartedJson) {
                const braceIndex = delta.indexOf('{');
                if (braceIndex !== -1) {
                  hasStartedJson = true;
                  textToAppend = delta.substring(braceIndex);
                } else {
                  textToAppend = ''; // skip pre-brace noise
                }
              }

              if (textToAppend && providerName === 'kilo' && fullText.length > 0) {
                // Handle Cumulative: if delta starts with fullText
                if (textToAppend.startsWith(fullText)) {
                  textToAppend = textToAppend.substring(fullText.length);
                } else {
                  // Handle Partial Overlap: find longest suffix of fullText that matches prefix of textToAppend
                  // We limit the search to 200 characters for performance
                  const searchLen = Math.min(fullText.length, textToAppend.length, 200);
                  for (let i = searchLen; i > 0; i--) {
                    if (fullText.endsWith(textToAppend.substring(0, i))) {
                      textToAppend = textToAppend.substring(i);
                      break;
                    }
                  }
                }
              }

              if (textToAppend) {
                fullText += textToAppend;
                options.onDelta?.(textToAppend);
              }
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
      providerUsed: providerName,
      finishReason
    };
  }

  private async consumeRawOrSSEStream(
    response: Response,
    options: ProviderRequestOptions,
    providerName: string,
    modelName: string
  ): Promise<ProviderResponse> {
    const reader = response.body?.getReader();
    if (!reader) throw new Error('Response body is null');

    const decoder = new TextDecoder('utf-8');
    let fullText = '';
    let hasStartedJson = false;
    const thoughts: string[] = [];

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const delta = decoder.decode(value, { stream: true });
      if (delta) {
        let textToAppend = delta;

        if (options.jsonMode && !hasStartedJson) {
          const braceIndex = delta.indexOf('{');
          if (braceIndex !== -1) {
            hasStartedJson = true;
            textToAppend = delta.substring(braceIndex);
          } else {
            textToAppend = '';
          }
        }

        if (textToAppend && providerName === 'kilo' && fullText.length > 0) {
          if (textToAppend.startsWith(fullText)) {
            textToAppend = textToAppend.substring(fullText.length);
          } else {
            const searchLen = Math.min(fullText.length, textToAppend.length, 200);
            for (let i = searchLen; i > 0; i--) {
              if (fullText.endsWith(textToAppend.substring(0, i))) {
                textToAppend = textToAppend.substring(i);
                break;
              }
            }
          }
        }

        if (textToAppend) {
          fullText += textToAppend;
          options.onDelta?.(textToAppend);
        }
      }
    }

    return {
      text: fullText,
      thoughts,
      modelUsed: modelName,
      providerUsed: providerName
    };
  }

  private cleanGeminiModelName(m?: string): string {
    if (!m) return "gemini-3.6-flash";
    const name = m.replace(/^models\//, '').trim();
    if (name.includes("pro")) return "gemini-3.1-pro-preview";
    if (name.includes("flash") || name.includes("2.") || name.includes("1.5")) return "gemini-3.6-flash";
    return name.startsWith("gemini-") ? name : "gemini-3.6-flash";
  }
}

export const universalAI = new UniversalAIProvider();

/**
 * Robust JSON repair and parser for handling free model outputs (Kilo, OpenRouter, Gemini, etc.)
 * Fixes unescaped internal quotes, unescaped newlines, trailing commas, and incomplete brackets.
 */
/**
 * Escapes literal newlines and tabs inside strings for JSON validity.
 */
function aggressiveRepair(input: string): string {
  let result = "";
  let inString = false;
  let escaped = false;
  
  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (escaped) {
      result += char;
      escaped = false;
      continue;
    }
    if (char === '\\') {
      result += char;
      escaped = true;
      continue;
    }
    if (char === '"') {
      inString = !inString;
      result += char;
      continue;
    }
    if (inString) {
      if (char === '\n') result += "\\n";
      else if (char === '\r') result += "";
      else if (char === '\t') result += "\\t";
      else result += char;
    } else {
      result += char;
    }
  }
  return result;
}

export function repairAndParseJson(raw: string): any {
  if (!raw || typeof raw !== 'string') return null;

  // Pre-repair: Handle concatenation artifacts (repeated JSON starts, markdown blocks in middle)
  let cleanedRaw = raw
    .replace(/```json/gi, '')
    .replace(/```/g, '')
    .trim();

  // If there are multiple { ... } blocks due to repetition during continuation,
  // we try to extract all slides from all blocks and merge them.
  const extractSlides = (txt: string): any[] => {
    const slides: any[] = [];
    // This regex looks for objects inside an array-like structure after "slides":
    // It's a bit fuzzy but better than nothing
    const slideRegex = /\{\s*"id"\s*:\s*"[^"]*"\s*,[^}]*?\}/g;
    let match;
    while ((match = slideRegex.exec(txt)) !== null) {
      try {
        const s = JSON.parse(match[0]);
        if (s && s.id) slides.push(s);
      } catch (e) {}
    }
    return slides;
  };

  const tryParse = (s: string) => {
    try {
      const parsed = JSON.parse(s);
      if (parsed && !parsed.slides && parsed.pages) parsed.slides = parsed.pages;
      if (parsed && !parsed.slides && parsed.data) parsed.slides = parsed.data;
      if (parsed && !parsed.slides && Array.isArray(parsed)) return { slides: parsed };
      return parsed;
    } catch (e) {
      return null;
    }
  };

  let p = tryParse(cleanedRaw);
  if (p && p.slides && p.slides.length > 0) return p;

  // If simple parse fails, try to find the start and end of the largest JSON block
  let text = cleanedRaw;
  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');
  if (firstBrace !== -1) {
    if (lastBrace > firstBrace) {
      text = text.substring(firstBrace, lastBrace + 1);
    } else {
      text = text.substring(firstBrace);
    }
  }

  p = tryParse(text);
  if (p && p.slides && p.slides.length > 0) return p;

  // Strategy A: Basic structural fixes
  let repaired = text
    .replace(/,\s*([\}\]])/g, '$1') 
    .replace(/\"[\s\n]*\"/g, '""');

  p = tryParse(repaired);
  if (p && p.slides && p.slides.length > 0) return p;

  // Strategy B: Replace internal unescaped quotes in value strings
  const fixedQuotes = repaired.replace(/:\s*"([^"]*?)"/g, (match, content) => {
    return `: "${content.replace(/"/g, '”')}"`;
  });
  p = tryParse(fixedQuotes);
  if (p && p.slides && p.slides.length > 0) return p;

  // Strategy C: Aggressive text cleaning (newlines/tabs)
  const fixedText = aggressiveRepair(fixedQuotes);
  p = tryParse(fixedText);
  if (p && p.slides && p.slides.length > 0) return p;

  // Strategy D: Structural auto-closing
  let openBraces = 0;
  let openBrackets = 0;
  let inString = false;
  let escaped = false;
  let cleanChars = [];

  for (let i = 0; i < fixedText.length; i++) {
    const char = fixedText[i];
    cleanChars.push(char);
    if (escaped) { escaped = false; continue; }
    if (char === '\\') { escaped = true; continue; }
    if (char === '"') { inString = !inString; continue; }
    if (!inString) {
      if (char === '{') openBraces++;
      if (char === '}') openBraces--;
      if (char === '[') openBrackets++;
      if (char === ']') openBrackets--;
    }
  }

  let completion = cleanChars.join('');
  if (inString) completion += '"';
  while (openBrackets > 0) { completion += ']'; openBrackets--; }
  while (openBraces > 0) { completion += '}'; openBraces--; }

  p = tryParse(completion);
  if (p && p.slides && p.slides.length > 0) return p;

  // Strategy E: Regex extraction (The "Salvation" Strategy)
  // If all structural repairs fail, we just grab everything that looks like a slide
  const salvagedSlides = extractSlides(cleanedRaw);
  if (salvagedSlides.length > 0) {
    // Try to find a title in the mess
    const titleMatch = cleanedRaw.match(/\"deckTitle\"\s*:\s*\"([^\"]+)\"/);
    return {
      deckTitle: titleMatch ? titleMatch[1] : "مستند محقق (مسترجع)",
      slides: salvagedSlides
    };
  }

  return null;
}