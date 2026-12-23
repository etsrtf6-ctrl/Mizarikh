import fs from 'fs';
let code = fs.readFileSync('src/components/slides/LiveExecutionStream.tsx', 'utf8');

const interfaceMarker = "interface LiveExecutionStreamProps {";
code = code.replace(interfaceMarker, "export interface LogEvent {\n  id: string;\n  time: string;\n  phase: string;\n  detail: string;\n  status: 'pending' | 'running' | 'completed';\n  codeSnippet?: string;\n}\n\ninterface LiveExecutionStreamProps {");
code = code.replace("interface LogEvent {\n  id: string;\n  time: string;\n  phase: string;\n  detail: string;\n  status: 'pending' | 'running' | 'completed';\n  codeSnippet?: string;\n}", "");

code = code.replace("onCancel?: () => void;\n}", "onCancel?: () => void;\n  streamLogs?: LogEvent[];\n}");
code = code.replace("onCancel\n})", "onCancel,\n  streamLogs\n})");

const useEffectRegex = /useEffect\(\(\) => \{[\s\S]*?timers\.push\(timer\);\n    \}\);\n\n    const tokenInterval = setInterval\(\(\) => \{[\s\S]*?\}, \[\]\);/g;

const newUseEffect = `useEffect(() => {
    if (streamLogs) {
      setLogs(streamLogs);
      setActiveStep(Math.max(0, streamLogs.length - 1));
      return;
    }

    const timers: NodeJS.Timeout[] = [];

    initialSteps.forEach((step, idx) => {
      const timer = setTimeout(() => {
        setActiveStep(idx);
        const now = new Date();
        const timeStr = \`\${now.getHours().toString().padStart(2, '0')}:\${now.getMinutes().toString().padStart(2, '0')}:\${now.getSeconds().toString().padStart(2, '0')}.\${now.getMilliseconds().toString().padStart(3, '0')}\`;
        
        setLogs(prev => [
          ...prev,
          {
            id: \`log-\${idx}-\${Date.now()}\`,
            time: timeStr,
            phase: step.phase,
            detail: step.detail,
            status: idx === initialSteps.length - 1 ? 'completed' : 'running',
            codeSnippet: step.codeSnippet
          }
        ]);
      }, idx * 1000);

      timers.push(timer);
    });

    const tokenInterval = setInterval(() => {
      setTokenCount(prev => prev + Math.floor(Math.random() * 32) + 16);
    }, 120);

    return () => {
      timers.forEach(t => clearTimeout(t));
      clearInterval(tokenInterval);
    };
  }, [streamLogs]);`;

code = code.replace(useEffectRegex, newUseEffect);

fs.writeFileSync('src/components/slides/LiveExecutionStream.tsx', code);
console.log("Patched LiveExecutionStream successfully");
