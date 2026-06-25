import { useState, useEffect } from 'react';
import { Play, Trash2, X, Terminal, Check, AlertCircle, Loader } from 'lucide-react';
import { runJS, runPython } from '../../utils/sandboxRunner';

interface ScriptExecutorProps {
  code: string;
  language: string;
  onClose?: () => void;
}

export default function ScriptExecutor({ code, language, onClose }: ScriptExecutorProps) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'running' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [stdout, setStdout] = useState<string>('');
  const [stderr, setStderr] = useState<string>('');

  // Normalize language name
  const isPython = ['python', 'py'].includes(language.toLowerCase());
  const isJS = ['javascript', 'js', 'jsx', 'typescript', 'ts', 'tsx'].includes(language.toLowerCase());

  const handleRun = async () => {
    if (status === 'loading' || status === 'running') return;

    setStatus('loading');
    setStdout('');
    setStderr('');

    try {
      if (isPython) {
        setStatusMessage('Loading Python Wasm engine...');
        const result = await runPython(code, (statusTxt) => {
          setStatusMessage(statusTxt);
          if (statusTxt === 'Running...') {
            setStatus('running');
          }
        });
        
        setStdout(result.stdout);
        setStderr(result.stderr);
        
        if (result.stderr) {
          setStatus('error');
          setStatusMessage(`Failed with errors (${result.timeMs}ms)`);
        } else {
          setStatus('success');
          setStatusMessage(`Finished successfully in ${result.timeMs}ms`);
        }
      } else if (isJS) {
        setStatusMessage('Running script...');
        setStatus('running');
        
        const result = await runJS(code);
        
        setStdout(result.stdout);
        setStderr(result.stderr);
        
        if (result.stderr) {
          setStatus('error');
          setStatusMessage(`Failed with errors (${result.timeMs}ms)`);
        } else {
          setStatus('success');
          setStatusMessage(`Finished successfully in ${result.timeMs}ms`);
        }
      } else {
        setStatus('error');
        setStatusMessage('Unsupported language for execution');
      }
    } catch (err: any) {
      setStatus('error');
      setStatusMessage('Execution crashed');
      setStderr(err.message || String(err));
    }
  };

  const handleClear = () => {
    setStdout('');
    setStderr('');
    setStatus('idle');
    setStatusMessage('');
  };

  // Run automatically when first opened
  useEffect(() => {
    handleRun();
  }, [code, language]);

  return (
    <div 
      className="w-full bg-[#0b0b0f] border border-white/10 rounded-xl overflow-hidden shadow-2xl flex flex-col font-mono text-[13px] text-white/90"
      style={{
        boxShadow: status === 'error' ? '0 0 20px rgba(239, 68, 68, 0.07)' : '0 0 20px var(--accent-glow)'
      }}
    >
      {/* Console Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-black/40 border-b border-white/5 select-none">
        <div className="flex items-center gap-2">
          <Terminal size={14} className={status === 'running' ? 'text-accent animate-pulse' : 'text-white/50'} style={{ color: status === 'running' ? 'var(--accent)' : undefined }} />
          <span className="text-[11px] font-black uppercase tracking-wider text-white/60">
            Console Output ({isPython ? 'Python 3.11' : 'JS ES6'})
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Status Badge */}
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-white/5 text-[10px] font-bold uppercase tracking-wider">
            {status === 'loading' && <Loader size={10} className="animate-spin text-accent" style={{ color: 'var(--accent)' }} />}
            {status === 'running' && <span className="w-1.5 h-1.5 rounded-full bg-accent animate-ping" style={{ backgroundColor: 'var(--accent)' }} />}
            {status === 'success' && <Check size={10} className="text-green-400" />}
            {status === 'error' && <AlertCircle size={10} className="text-red-400" />}
            <span className={
              status === 'success' ? 'text-green-400' :
              status === 'error' ? 'text-red-400' :
              'text-white/55'
            }>
              {status}
            </span>
          </div>

          {onClose && (
            <button 
              type="button" 
              onClick={onClose}
              className="p-1 rounded hover:bg-white/5 text-white/40 hover:text-white transition-colors"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Output Console Log Area */}
      <div className="p-4 flex-1 min-h-[120px] max-h-[250px] overflow-y-auto bg-black/25 flex flex-col gap-1.5">
        {/* Loading Spinner / Progress */}
        {(status === 'loading' || status === 'running') && !stdout && !stderr && (
          <div className="flex items-center gap-2.5 py-2 text-white/50 text-[12px] italic">
            <Loader size={13} className="animate-spin text-accent" style={{ color: 'var(--accent)' }} />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Stdout lines */}
        {stdout && (
          <div className="whitespace-pre-wrap break-all text-white/95">
            {stdout}
          </div>
        )}

        {/* Stderr lines */}
        {stderr && (
          <div className="whitespace-pre-wrap break-all text-red-400/90 font-medium bg-red-950/20 border border-red-900/10 p-2 rounded-lg mt-1">
            {stderr}
          </div>
        )}

        {/* Finished / No output status */}
        {status !== 'idle' && status !== 'loading' && status !== 'running' && !stdout && !stderr && (
          <div className="text-white/30 italic text-[12px] py-1">
            [Script completed with no console output]
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-black/20 border-t border-white/5 text-[11px] text-white/40">
        <div>
          {statusMessage && (
            <span className="font-semibold text-white/50">
              {statusMessage}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 select-none">
          <button
            type="button"
            onClick={handleClear}
            disabled={status === 'loading' || status === 'running'}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-all"
          >
            <Trash2 size={12} />
            <span>Clear</span>
          </button>
          
          <button
            type="button"
            onClick={handleRun}
            disabled={status === 'loading' || status === 'running'}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-bold text-black disabled:opacity-40 disabled:pointer-events-none hover:scale-[1.02] active:scale-[0.98] transition-all"
            style={{
              background: 'linear-gradient(135deg, var(--accent) 0%, var(--accent-light) 100%)',
              boxShadow: '0 2px 8px var(--accent-glow)'
            }}
          >
            <Play size={12} fill="black" />
            <span>Run Script</span>
          </button>
        </div>
      </div>
    </div>
  );
}
