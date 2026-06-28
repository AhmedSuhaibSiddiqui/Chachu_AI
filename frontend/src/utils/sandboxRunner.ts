const jsIframeSrc = `
  <!DOCTYPE html>
  <html>
  <head>
    <script>
      window.addEventListener('message', (event) => {
        const { code } = event.data;
        const logs = [];
        const errors = [];
        const originalLog = console.log;
        const originalError = console.error;
        
        console.log = (...args) => {
          logs.push(args.map(arg => typeof arg === 'object' ? JSON.stringify(arg) : String(arg)).join(' '));
        };
        console.error = (...args) => {
          errors.push(args.map(arg => typeof arg === 'object' ? JSON.stringify(arg) : String(arg)).join(' '));
        };
        
        try {
          const result = eval(code);
          event.source.postMessage({
            type: 'result',
            logs,
            errors,
            returnValue: result !== undefined ? String(result) : undefined
          }, '*');
        } catch (err) {
          event.source.postMessage({
            type: 'error',
            logs,
            errors: [...errors, err.message],
            returnValue: undefined
          }, '*');
        } finally {
          console.log = originalLog;
          console.error = originalError;
        }
      });
    </script>
  </head>
  <body></body>
  </html>
`;

export function runJS(code: string, timeoutMs: number = 10000): Promise<{ stdout: string; stderr: string; timeMs: number }> {
  return new Promise((resolve) => {
    const startTime = performance.now();
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.sandbox = 'allow-scripts';
    
    const blob = new Blob([jsIframeSrc], { type: 'text/html' });
    const blobUrl = URL.createObjectURL(blob);
    iframe.src = blobUrl;
    
    let isFinished = false;
    
    const cleanup = () => {
      isFinished = true;
      window.removeEventListener('message', handleMessage);
      try {
        document.body.removeChild(iframe);
      } catch (e) {}
      URL.revokeObjectURL(blobUrl);
    };
    
    const timeout = setTimeout(() => {
      if (!isFinished) {
        cleanup();
        resolve({
          stdout: '',
          stderr: `Execution timed out after ${timeoutMs / 1000}s.`,
          timeMs: Math.round(performance.now() - startTime)
        });
      }
    }, timeoutMs);
    
    const handleMessage = (event: MessageEvent) => {
      if (event.data && (event.data.type === 'result' || event.data.type === 'error')) {
        clearTimeout(timeout);
        const elapsed = Math.round(performance.now() - startTime);
        const { logs, errors, returnValue } = event.data;
        cleanup();
        
        let stdout = logs.join('\n');
        if (returnValue !== undefined && stdout === '') {
          stdout = returnValue;
        }
        
        resolve({
          stdout,
          stderr: errors.join('\n'),
          timeMs: elapsed
        });
      }
    };
    
    window.addEventListener('message', handleMessage);
    
    iframe.onload = () => {
      iframe.contentWindow?.postMessage({ code }, '*');
    };
    
    document.body.appendChild(iframe);
  });
}

// ── Python Wasm execution using Pyodide ──────────────────────────────────────────

let pyodideInstance: any = null;
let stdoutLogs: string[] = [];
let stderrLogs: string[] = [];

function loadPyodideScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if ((window as any).loadPyodide) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.1/full/pyodide.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Pyodide script from CDN'));
    document.head.appendChild(script);
  });
}

export async function getPyodide(onStatus: (status: string) => void) {
  if (pyodideInstance) return pyodideInstance;
  
  onStatus('Fetching Python compiler...');
  await loadPyodideScript();
  
  onStatus('Initializing runtime...');
  pyodideInstance = await (window as any).loadPyodide({
    indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.1/full/'
  });
  
  return pyodideInstance;
}

export async function runPython(
  code: string,
  onStatus: (status: string) => void
): Promise<{ stdout: string; stderr: string; timeMs: number }> {
  const startTime = performance.now();
  try {
    const pyodide = await getPyodide(onStatus);
    
    stdoutLogs = [];
    stderrLogs = [];
    
    onStatus('Running...');
    
    pyodide.setStdout({
      batched: (text: string) => {
        stdoutLogs.push(text);
      }
    });
    pyodide.setStderr({
      batched: (text: string) => {
        stderrLogs.push(text);
      }
    });
    
    onStatus('Installing dependencies (if any)...');
    try {
      await pyodide.loadPackagesFromImports(code);
    } catch (e) {
      console.warn("Could not load some python packages:", e);
    }
    
    onStatus('Running...');
    
    const pyResult = await pyodide.runPythonAsync(code);
    const elapsed = Math.round(performance.now() - startTime);
    
    let stdout = stdoutLogs.join('\n');
    let stderr = stderrLogs.join('\n');
    
    if (stdout === '' && pyResult !== undefined && pyResult !== null) {
      stdout = String(pyResult);
    }
    
    return {
      stdout,
      stderr,
      timeMs: elapsed
    };
  } catch (err: any) {
    const elapsed = Math.round(performance.now() - startTime);
    return {
      stdout: stdoutLogs.join('\n'),
      stderr: (stderrLogs.join('\n') + '\n' + err.message).trim(),
      timeMs: elapsed
    };
  }
}
