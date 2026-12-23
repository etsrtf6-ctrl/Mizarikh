import fs from 'fs';
let code = fs.readFileSync('src/components/slides/SlideStudioModal.tsx', 'utf8');

// 1. Add state
const stateMarker = "const [isGenerating, setIsGenerating] = useState(false);";
if (!code.includes("const [streamLogs, setStreamLogs]")) {
  code = code.replace(stateMarker, stateMarker + "\n  const [streamLogs, setStreamLogs] = useState<any[] | undefined>(undefined);");
}

// 2. Replace handleGenerateDeck
const startFn = "const handleGenerateDeck = async () => {";
const endFn = "setIsGenerating(false);\n    }\n  };";

const startIndex = code.indexOf(startFn);
const endIndex = code.indexOf(endFn, startIndex) + endFn.length;

if (startIndex === -1 || endIndex === -1) {
  console.log("Could not find handleGenerateDeck");
  process.exit(1);
}

const newHandleGenerateDeck = `const handleGenerateDeck = async () => {
    if (!topic.trim() || isGenerating) return;
    setIsGenerating(true);
    setStreamLogs([]);
    
    try {
      const response = await fetch('/api/generate-slides', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic.trim(),
          model,
          slideCount,
          theme,
          format,
          paperOrientation,
          audience,
          sourceData: initialSourceData
        })
      });

      if (!response.ok) {
        throw new Error('فشل استدعاء النموذج');
      }
      
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let stepCount = 0;
      
      let thoughtBuffer = "";

      while (reader && !done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) {
          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\\n');
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const dataStr = line.slice(6).trim();
              if (dataStr === '[DONE]') continue;
              if (!dataStr) continue;
              
              try {
                const parsed = JSON.parse(dataStr);
                
                if (parsed.error) {
                  throw new Error(parsed.error);
                }
                
                if (parsed.type === 'thought' && parsed.thought) {
                  thoughtBuffer += parsed.thought;
                  
                  // Update logs with thought
                  setStreamLogs(prev => {
                    const current = prev || [];
                    const lastLog = current[current.length - 1];
                    const now = new Date();
                    const timeStr = \`\${now.getHours().toString().padStart(2, '0')}:\${now.getMinutes().toString().padStart(2, '0')}:\${now.getSeconds().toString().padStart(2, '0')}.\${now.getMilliseconds().toString().padStart(3, '0')}\`;

                    if (!lastLog || lastLog.phase === 'توليد الهيكل') {
                       return [...current, {
                         id: \`log-\${Date.now()}\`,
                         time: timeStr,
                         phase: 'تفكير وتحليل النموذج',
                         detail: 'استنباط الروايات واستدعاء الأسانيد...',
                         status: 'running',
                         codeSnippet: thoughtBuffer
                       }];
                    } else {
                       const updated = [...current];
                       updated[updated.length - 1].codeSnippet = thoughtBuffer;
                       return updated;
                    }
                  });
                }
                
                if (parsed.type === 'chunk' && parsed.chunk) {
                   // When we start getting chunks, model has finished thinking
                   setStreamLogs(prev => {
                    const current = prev || [];
                    const now = new Date();
                    const timeStr = \`\${now.getHours().toString().padStart(2, '0')}:\${now.getMinutes().toString().padStart(2, '0')}:\${now.getSeconds().toString().padStart(2, '0')}.\${now.getMilliseconds().toString().padStart(3, '0')}\`;
                    
                    const lastLog = current[current.length - 1];
                    if (lastLog && lastLog.phase === 'تفكير وتحليل النموذج') {
                       lastLog.status = 'completed';
                    }

                    if (!current.find(l => l.phase === 'توليد الهيكل')) {
                        return [...current, {
                           id: \`log-\${Date.now()}\`,
                           time: timeStr,
                           phase: 'توليد الهيكل',
                           detail: 'كتابة المستند (JSON Stream)',
                           status: 'running',
                           codeSnippet: parsed.chunk
                        }];
                    } else {
                       const updated = [...current];
                       updated[updated.length - 1].codeSnippet += parsed.chunk;
                       return updated;
                    }
                  });
                }
                
                if (parsed.type === 'deck_fallback' || parsed.type === 'done') {
                   if (parsed.payload?.deck || parsed.deck) {
                      const newDeck = parsed.payload?.deck || parsed.deck;
                      setDeck(newDeck);
                      setSelectedSlideIndex(0);
                      setIsLiveForging(true);
                      setIsSequentialForge(false);
                      setIsGenerating(false);
                      setStreamLogs(prev => {
                         const current = prev || [];
                         if (current.length > 0) {
                             current[current.length - 1].status = 'completed';
                         }
                         return current;
                      });
                   }
                }
              } catch (e) {
                // partial JSON, ignore
              }
            }
          }
        }
      }

    } catch (err: any) {
      console.error('Error generating slides/document:', err);
      alert(\`حدث خطأ أثناء التوليد: \${err.message}\`);
      setIsGenerating(false);
    }
  };`;

code = code.substring(0, startIndex) + newHandleGenerateDeck + code.substring(endIndex);

// 3. Update LiveExecutionStream prop
code = code.replace("onCancel={() => setIsGenerating(false)}\n          />", "onCancel={() => setIsGenerating(false)}\n            streamLogs={streamLogs}\n          />");

fs.writeFileSync('src/components/slides/SlideStudioModal.tsx', code);
console.log("Patched SlideStudioModal successfully");
