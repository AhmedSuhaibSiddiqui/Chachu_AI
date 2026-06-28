import { useEffect, useRef, useMemo, useState } from 'react';
import MarkdownRenderer from '../markdown/MarkdownRenderer';
import type { ExtractedBlock } from '../markdown/CodeWidget';
import { Play, Trash2, Terminal, Check, AlertCircle, Loader, Cpu, Clock, Activity, FileCode, FolderOpen, Download } from 'lucide-react';
import { runJS, runPython } from '../../utils/sandboxRunner';
import CodeBlock from '../markdown/CodeBlock';
import JSZip from 'jszip';

interface Props {
  blocks: ExtractedBlock[];
}

export default function ArtifactPreview({ blocks }: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const { error, htmlContent, isDocument, documentContent, isRunnableScript, runnableBlock, isWebPreview } = useMemo(() => {
    // Check for document blocks (.docx/document)
    const docBlock = blocks.find(b => ['document', 'docx'].includes(b.language.toLowerCase()));
    if (docBlock) {
      return { error: null, htmlContent: '', isDocument: true, documentContent: docBlock.code, isRunnableScript: false, runnableBlock: null, isWebPreview: false };
    }

    const fileBlocks = blocks.filter(b => b.type === 'file');

    const isReactLike = (code: string, language: string) => {
      const lang = language.toLowerCase();
      if (['jsx', 'tsx'].includes(lang)) return true;
      const hasReactImport = /import\s+.*?\s+from\s+['"]react['"]/i.test(code);
      const hasJSX = /<[a-zA-Z]+[a-zA-Z0-9]*([\s\S]*?)>/.test(code);
      const hasCreateElement = /React\.createElement/.test(code);
      return hasReactImport || hasJSX || hasCreateElement;
    };

    // Build React code from any .js, .jsx, .ts, .tsx blocks
    const reactBlocks = fileBlocks.filter(b => {
      const lang = b.language.toLowerCase();
      if (!['javascript', 'js', 'jsx', 'typescript', 'ts', 'tsx'].includes(lang)) return false;
      const title = b.title.toLowerCase();
      // Exclude config files that break the simple Babel compilation environment
      if (title.includes('config.') || title.includes('setup.') || title.endsWith('env.d.ts')) return false;
      // Exclude by content if the filename was lost
      if (b.code.includes('defineConfig') || b.code.includes('vite.config') || b.code.includes('tailwind.config')) return false;
      return isReactLike(b.code, b.language);
    });

    const htmlBlocks = fileBlocks.filter(b => b.language.toLowerCase() === 'html');
    const cssBlocks = fileBlocks.filter(b => b.language.toLowerCase() === 'css');

    const isWeb = reactBlocks.length > 0 || htmlBlocks.length > 0;

    if (isWeb) {
      const customCss = cssBlocks.map(b => b.code).join('\n');

      const hasAstro = blocks.some(b => b.language.toLowerCase() === 'astro' || b.title.toLowerCase().endsWith('.astro'));
      if (hasAstro) {
        return { error: "Live Preview cannot compile Astro projects in the browser. Please ask the AI to write it in 'pure React' to use the preview!", htmlContent: '', isDocument: false, documentContent: '', isRunnableScript: false, runnableBlock: null, isWebPreview: true };
      }
      const hasVueOrSvelte = blocks.some(b => ['vue', 'svelte'].includes(b.language.toLowerCase()) || b.title.toLowerCase().match(/\.(vue|svelte)$/));
      if (hasVueOrSvelte) {
        return { error: "Live Preview cannot compile Vue/Svelte. Please ask the AI to write it in pure React or HTML to use the preview.", htmlContent: '', isDocument: false, documentContent: '', isRunnableScript: false, runnableBlock: null, isWebPreview: true };
      }

      // Concatenate React code
      let sandboxCode = reactBlocks.map(b => b.code).join('\n\n// --- NEXT FILE ---\n\n');

      if (reactBlocks.length > 0) {
        sandboxCode = sandboxCode.replace(/import\s+{([^}]+)}\s+from\s+['"]lucide-react['"];?/g, (_, p1) => {
          const icons = p1.split(',').map((i: string) => i.trim()).filter(Boolean);
          return icons.map((i: string) => {
            const parts = i.split(/\s+as\s+/);
            const originalName = parts[0].trim();
            const componentName = parts.length > 1 ? parts[1].trim() : originalName;
            
            return `var ${componentName} = ({ color = 'currentColor', size = 24, strokeWidth = 2, className = '', ...props }) => {
              const iconName = '${originalName}';
              const iconsObj = window.lucide?.icons || window.lucide || {};
              let iconNode = iconsObj[iconName];
              if (!iconNode) {
                const lowerName = iconName.toLowerCase();
                const key = Object.keys(iconsObj).find(k => k.toLowerCase() === lowerName || k.replace(/-/g, '').toLowerCase() === lowerName);
                if (key) iconNode = iconsObj[key];
              }
              
              if (!iconNode) return React.createElement('span', { className: 'lucide-mock', ...props }, '[' + iconName + ']');
              
              // Depending on the lucide version, iconNode might be an array of children or an array starting with 'svg'
              const children = Array.isArray(iconNode) && iconNode[0] === 'svg' && Array.isArray(iconNode[2]) ? iconNode[2] : iconNode;
              
              return React.createElement('svg', {
                xmlns: 'http://www.w3.org/2000/svg',
                width: size,
                height: size,
                viewBox: '0 0 24 24',
                fill: 'none',
                stroke: color,
                strokeWidth: strokeWidth,
                strokeLinecap: 'round',
                strokeLinejoin: 'round',
                className: className,
                ...props,
                dangerouslySetInnerHTML: {
                  __html: Array.isArray(children) ? children.map(node => {
                    const tag = node[0];
                    const attrs = node[1] || {};
                    const attrString = Object.keys(attrs).map(k => k + '="' + attrs[k] + '"').join(' ');
                    return '<' + tag + ' ' + attrString + '></' + tag + '>';
                  }).join('') : ''
                }
              });
            };`;
          }).join('\n');
        });

        sandboxCode = sandboxCode
          .replace(/import\s+(?:React,\s+)?{?[^}]*}?\s+from\s+['"]react['"];?/g, '')
          .replace(/import\s+.*?from\s+['"].*?['"];?/g, '')
          .replace(/import\s+['"].*?['"];?/g, '')
          .replace(/export\s+default\s+function\s+([a-zA-Z0-9_]+)/g, 'function $1')
          .replace(/export\s+default\s+class\s+([a-zA-Z0-9_]+)/g, 'class $1')
          .replace(/export\s+default\s+/g, 'module.exports.default = ')
          .replace(/export\s+{[^}]+};?/g, '')
          .replace(/export\s+(const|function|class|let|var)/g, '$1');
      }

      // Safe CSS cleanup
      const safeCustomCss = customCss.replace(/<\/style>/gi, '');

      // Extract component names to register them on window.__sandbox_components
      const componentNames: string[] = [];
      const funcRegex = /\bfunction\s+([A-Z][a-zA-Z0-9_]*)\b/g;
      const classRegex = /\bclass\s+([A-Z][a-zA-Z0-9_]*)\b/g;
      const varRegex = /\b(?:const|let|var)\s+([A-Z][a-zA-Z0-9_]*)\b/g;

      let match;
      const seen = new Set<string>();

      while ((match = funcRegex.exec(sandboxCode)) !== null) {
        if (!seen.has(match[1])) {
          seen.add(match[1]);
          componentNames.push(match[1]);
        }
      }
      while ((match = classRegex.exec(sandboxCode)) !== null) {
        if (!seen.has(match[1])) {
          seen.add(match[1]);
          componentNames.push(match[1]);
        }
      }
      while ((match = varRegex.exec(sandboxCode)) !== null) {
        if (!seen.has(match[1])) {
          seen.add(match[1]);
          componentNames.push(match[1]);
        }
      }

      const registryCode = `
        window.__sandbox_components = window.__sandbox_components || {};
        ${componentNames.map(name => `try { window.__sandbox_components['${name}'] = ${name}; } catch(e) {}`).join('\n')}
      `;

      // Escape all </script> occurrences inside sandboxCode and registryCode to prevent XSS
      const escapedSandboxCode = sandboxCode.replace(/<\/script>/gi, '<\\/script>');
      const escapedRegistryCode = registryCode.replace(/<\/script>/gi, '<\\/script>');

      const possibleNames = reactBlocks
        .map(b => b.title.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_]/g, ""))
        .filter(name => /^[A-Z]/.test(name))
        .reverse();
      const escapedPossibleNamesStr = JSON.stringify(possibleNames).replace(/<\/script>/gi, '<\\/script>');

      const content = reactBlocks.length > 0 ? `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <script src="https://cdn.tailwindcss.com"></script>
            <script crossorigin src="https://unpkg.com/react@18/umd/react.development.js"></script>
            <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
            <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
            <script src="https://unpkg.com/lucide@latest"></script>
            <script>
              Babel.registerPreset('react-classic', {
                presets: [[Babel.availablePresets['react'], { runtime: 'classic' }]]
              });
            </script>
            <style>
              body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background: transparent; color: #f8fafc; }
              * { box-sizing: border-box; }
              .lucide-mock { display: inline-flex; align-items: center; justify-content: center; font-size: 10px; background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); border-radius: 4px; padding: 2px 4px; color: #94a3b8; }
              ${safeCustomCss}
            </style>
          </head>
          <body>
            <div id="root"></div>
            <script type="text/babel" data-type="module" data-presets="react-classic">
              try {
                const module = { exports: {} };
                const exports = module.exports;
                const { useState, useEffect, useCallback, useMemo, useRef } = React;
                const Link = ({ to, children, className, ...props }) => React.createElement('a', { href: '#', className, ...props, onClick: (e) => e.preventDefault() }, children);
                const BrowserRouter = ({ children }) => React.createElement(React.Fragment, null, children);
                const Routes = ({ children }) => React.createElement(React.Fragment, null, children);
                const Route = ({ element }) => element;
                const useNavigate = () => () => {};
                const defineConfig = (c) => c;
                const motion = new Proxy(function(){}, {
                  get: (_, prop) => ({ children, ...props }) => {
                    const safeProps = { ...props };
                    ['initial', 'animate', 'exit', 'transition', 'whileHover', 'whileTap', 'variants', 'layout', 'layoutId'].forEach(k => delete safeProps[k]);
                    return React.createElement(prop, safeProps, children);
                  },
                  apply: (_, __, args) => ({ children, ...props }) => {
                    const safeProps = { ...props };
                    ['initial', 'animate', 'exit', 'transition', 'whileHover', 'whileTap', 'variants', 'layout', 'layoutId'].forEach(k => delete safeProps[k]);
                    return React.createElement(args[0], safeProps, children);
                  }
                });
                const AnimatePresence = ({ children }) => React.createElement(React.Fragment, null, children);

                ${escapedSandboxCode}
                ${escapedRegistryCode}

                const _sandboxRootEl = document.getElementById('root');
                const _sandboxReactRoot = ReactDOM.createRoot(_sandboxRootEl);
                if (typeof App !== 'undefined') {
                   _sandboxReactRoot.render(React.createElement(App));
                } else if (typeof module.exports.default === 'function') {
                   _sandboxReactRoot.render(React.createElement(module.exports.default));
                } else if (typeof DefaultExport !== 'undefined') {
                   _sandboxReactRoot.render(React.createElement(DefaultExport));
                } else {
                   const possibleNames = ${escapedPossibleNamesStr};
                   let rendered = false;
                   const registry = window.__sandbox_components || {};
                   for (const name of possibleNames) {
                      const comp = registry[name];
                      if (typeof comp === 'function') {
                         _sandboxReactRoot.render(React.createElement(comp));
                         rendered = true;
                         break;
                      }
                   }
                   if (!rendered) {
                      const keys = Object.keys(registry).filter(k => /^[A-Z]/.test(k));
                      if (keys.length > 0) {
                         const comp = registry[keys[keys.length - 1]];
                         if (typeof comp === 'function') {
                            _sandboxReactRoot.render(React.createElement(comp));
                            rendered = true;
                         }
                      }
                   }
                   if (!rendered && ${!(sandboxCode.includes('ReactDOM.render') || sandboxCode.includes('createRoot'))}) {
                      _sandboxRootEl.innerHTML = '<div style="color:#f87171; padding: 20px;">Could not find a default export component to render.</div>';
                   }
                }
              } catch (err) {
                document.getElementById('root').innerHTML = '<div style="color:#f87171; padding: 20px; font-family: monospace;"><h3>Compilation Error</h3><pre>' + err.message + '</pre></div>';
                console.error(err);
              }
            </script>
          </body>
        </html>
      ` : (htmlBlocks.length > 0 ? htmlBlocks.map(b => b.code).join('\n') : '');

      return { error: null, htmlContent: content, isDocument: false, documentContent: '', isRunnableScript: false, runnableBlock: null, isWebPreview: true };
    }

    // If there is exactly one runnable script (plain script, not React)
    const isSingleScript = fileBlocks.length === 1;
    const firstBlock = fileBlocks[0];
    const isRunnable = firstBlock && 
                       ['javascript', 'js', 'typescript', 'ts', 'python', 'py'].includes(firstBlock.language.toLowerCase()) && 
                       !isReactLike(firstBlock.code, firstBlock.language);

    if (isSingleScript && isRunnable) {
      return { error: null, htmlContent: '', isDocument: false, documentContent: '', isRunnableScript: true, runnableBlock: firstBlock, isWebPreview: false };
    }

    return { error: null, htmlContent: '', isDocument: false, documentContent: '', isRunnableScript: false, runnableBlock: null, isWebPreview: false };
  }, [blocks]);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe || error || !isWebPreview) return;
    iframe.srcdoc = htmlContent;
  }, [htmlContent, error, isWebPreview]);

  if (isDocument) {
    return (
      <div className="w-full h-full overflow-auto bg-[#e5e7eb] p-4 sm:p-8 flex justify-center items-start">
        <div className="bg-white text-black p-8 sm:p-12 shadow-2xl max-w-[850px] w-full min-h-[1100px] docx-preview prose prose-slate">
          <MarkdownRenderer content={documentContent || ''} onSend={() => {}} />
        </div>
      </div>
    );
  }

  if (isRunnableScript && runnableBlock) {
    return <ScriptPlayground block={runnableBlock} />;
  }

  if (isWebPreview) {
    return (
      <div className="w-full h-full relative bg-[#12121a]">
        {error ? (
          <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-white/60">
            <p>{error}</p>
          </div>
        ) : (
          <iframe
            ref={iframeRef}
            title="Artifact Preview"
            className="w-full h-full border-none bg-transparent"
            sandbox="allow-scripts allow-forms allow-popups allow-modals"
          />
        )}
      </div>
    );
  }

  return (
    <div className="w-full h-full flex items-center justify-center bg-[#12121a] text-white/50 text-[13px] select-none text-center p-6">
      <p>Preview is not supported for this type of file.<br />Please switch to the Code tab to explore the files.</p>
    </div>
  );
}

// ── ProjectCodeExplorer: Multi-File Project Explorer Sidebar with Draggable Splitting ──

interface ProjectCodeExplorerProps {
  files: ExtractedBlock[];
  selectedId?: string;
}

export function ProjectCodeExplorer({ files, selectedId }: ProjectCodeExplorerProps) {
  const [selectedFileId, setSelectedFileId] = useState<string>(() => {
    if (selectedId && files.some(f => f.id === selectedId)) {
      return selectedId;
    }
    return files.length > 0 ? files[0].id : '';
  });
  
  const selectedFile = files.find(f => f.id === selectedFileId);

  // States & ref for draggable sidebar split-pane
  const containerRef = useRef<HTMLDivElement>(null);
  const [sidebarWidth, setSidebarWidth] = useState<number>(25); // percentage (15 to 40)
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isLg, setIsLg] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(min-width: 1024px)').matches;
    }
    return false;
  });
  const [zipping, setZipping] = useState(false);

  // Check screen size
  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)');
    const listener = (e: MediaQueryListEvent) => setIsLg(e.matches);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, []);

  // Draggable handlers
  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const newWidth = ((e.clientX - rect.left) / rect.width) * 100;
      setSidebarWidth(Math.max(15, Math.min(40, newWidth)));
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!containerRef.current || e.touches.length === 0) return;
      const rect = containerRef.current.getBoundingClientRect();
      const newWidth = ((e.touches[0].clientX - rect.left) / rect.width) * 100;
      setSidebarWidth(Math.max(15, Math.min(40, newWidth)));
    };

    const handleTouchEnd = () => {
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isDragging]);

  const handleDownloadFile = (block: ExtractedBlock) => {
    const blob = new Blob([block.code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = block.title;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadZip = async () => {
    setZipping(true);
    try {
      const zip = new JSZip();
      files.forEach(f => {
        const filePath = f.title.replace(/^\//, '');
        zip.file(filePath, f.code);
      });
      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'project_files.zip';
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
    } finally {
      setZipping(false);
    }
  };

  // Helper for file icons
  const getFileIcon = (title: string) => {
    const ext = title.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'js':
      case 'jsx':
      case 'ts':
      case 'tsx':
        return <FileCode size={14} className="text-yellow-400 font-mono" />;
      case 'html':
        return <FileCode size={14} className="text-orange-500 font-mono" />;
      case 'css':
        return <FileCode size={14} className="text-blue-400 font-mono" />;
      case 'json':
        return <FileCode size={14} className="text-green-400 font-mono" />;
      default:
        return <FileCode size={14} className="text-gray-400 font-mono" />;
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#0a0a0f] text-white overflow-hidden">
      {/* Top Header Bar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-[#0d0d15] select-none">
        <div className="flex items-center gap-3">
          <FolderOpen className="text-accent" style={{ color: 'var(--accent)' }} size={18} />
          <div>
            <h2 className="text-[13px] font-bold uppercase tracking-wider text-white">Project Files</h2>
            <p className="text-[10px] text-white/40 mt-0.5">{files.length} file{files.length === 1 ? '' : 's'} total</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadZip}
          disabled={zipping}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-black hover:scale-[1.02] active:scale-[0.98] transition-all text-xs font-bold uppercase tracking-wider disabled:opacity-50"
          style={{
            background: 'linear-gradient(135deg, var(--accent) 0%, var(--accent-light) 100%)',
            boxShadow: '0 4px 12px var(--accent-glow)'
          }}
        >
          {zipping ? <Loader size={13} className="animate-spin" /> : <Download size={13} fill="black" />}
          <span>{zipping ? 'Zipping...' : 'Download ZIP'}</span>
        </button>
      </div>

      {/* Workspace Area */}
      <div
        ref={containerRef}
        className={`flex-1 flex flex-col lg:flex-row w-full overflow-hidden ${
          isDragging ? 'select-none cursor-col-resize' : ''
        }`}
      >
        {/* Sidebar: File List */}
        <div
          className="bg-[#12121a] flex flex-col h-full border-r border-white/5 overflow-y-auto p-4 select-none"
          style={{
            width: isLg ? `${sidebarWidth}%` : '100%',
            flexBasis: isLg ? `${sidebarWidth}%` : 'auto',
            maxHeight: isLg ? 'none' : '200px', // limit sidebar height on mobile
            transition: isDragging ? 'none' : 'width 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), flex-basis 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)'
          }}
        >
          <div className="flex flex-col gap-1">
            {files.map(file => {
              const isSelected = file.id === selectedFileId;
              return (
                <div
                  key={file.id}
                  onClick={() => setSelectedFileId(file.id)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-all border ${
                    isSelected
                      ? 'bg-accent/10 border-accent/20 text-accent font-bold shadow-[0_0_8px_var(--accent-glow)]'
                      : 'bg-transparent border-transparent hover:bg-white/[0.02] text-white/70 hover:text-white'
                  }`}
                  style={{
                    color: isSelected ? 'var(--accent)' : undefined,
                    borderColor: isSelected ? 'var(--border-accent)' : undefined,
                    backgroundColor: isSelected ? 'var(--accent-glow)' : undefined
                  }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {getFileIcon(file.title)}
                    <span className="text-[12.5px] truncate font-mono">{file.title}</span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownloadFile(file);
                    }}
                    className="p-1 rounded hover:bg-white/10 text-white/40 hover:text-white transition-all"
                    title="Download file"
                  >
                    <Download size={12} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Resizer Handle */}
        {isLg && (
          <div
            onMouseDown={() => setIsDragging(true)}
            onTouchStart={() => setIsDragging(true)}
            className="relative w-1.5 hover:w-2 bg-[#181824] hover:bg-accent/40 active:bg-accent cursor-col-resize transition-all duration-150 flex-shrink-0 z-10 flex items-center justify-center group"
            style={{
              borderColor: isDragging ? 'var(--accent)' : 'rgba(255,255,255,0.05)',
              borderLeftWidth: '1px',
              borderRightWidth: '1px',
              boxShadow: isDragging ? '0 0 12px var(--accent-glow)' : 'none',
            }}
          >
            <div className="absolute top-1/2 -translate-y-1/2 w-[2px] h-8 bg-white/20 group-hover:bg-accent group-active:bg-accent rounded-full transition-colors flex flex-col justify-between py-1">
              <span className="w-full h-[2px] bg-current rounded-full" />
              <span className="w-full h-[2px] bg-current rounded-full" />
              <span className="w-full h-[2px] bg-current rounded-full" />
            </div>
          </div>
        )}

        {/* Code Content Panel */}
        <div
          className="flex-1 flex flex-col h-full bg-[#1e1e2e] overflow-hidden"
          style={{
            width: isLg ? `${100 - sidebarWidth}%` : '100%',
            flexBasis: isLg ? `${100 - sidebarWidth}%` : 'auto',
            transition: isDragging ? 'none' : 'width 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), flex-basis 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)'
          }}
        >
          {selectedFile ? (
            <div className="flex flex-col h-full overflow-hidden">
              {/* Tab Header */}
              <div className="flex items-center justify-between px-5 py-3 border-b border-white/5 bg-[#181824] select-none">
                <span className="text-[11px] font-bold text-white/50 tracking-wider uppercase flex items-center gap-1.5 font-mono">
                  {getFileIcon(selectedFile.title)}
                  {selectedFile.title}
                </span>
                <span className="text-[9px] font-bold text-accent uppercase tracking-wider bg-accent/10 border border-accent/20 px-2 py-0.5 rounded" style={{ color: 'var(--accent)', borderColor: 'var(--border-accent)', backgroundColor: 'var(--accent-glow)' }}>
                  {selectedFile.language}
                </span>
              </div>
              <div className="flex-1 overflow-auto">
                <CodeBlock code={selectedFile.code} language={selectedFile.language} isWidget={true} />
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-white/30 text-xs">
              Select a file from the sidebar to view code
            </div>
          )}
        </div>
      </div>
    </div>
  );
}



// ── ScriptPlayground: High-Fidelity IDE & Console Workspace ──────────────────────────

interface ScriptPlaygroundProps {
  block: ExtractedBlock;
}

function ScriptPlayground({ block }: ScriptPlaygroundProps) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'running' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('Ready to run');
  const [stdout, setStdout] = useState<string>('');
  const [stderr, setStderr] = useState<string>('');
  const [timeMs, setTimeMs] = useState<number | null>(null);

  // States & ref for draggable split-pane
  const containerRef = useRef<HTMLDivElement>(null);
  const [leftWidth, setLeftWidth] = useState<number>(50); // percentage width of left panel
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isLg, setIsLg] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(min-width: 1024px)').matches;
    }
    return false;
  });

  const isPython = ['python', 'py'].includes(block.language.toLowerCase());

  // Watch screen size for side-by-side split layout (min-width: 1024px)
  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)');
    const listener = (e: MediaQueryListEvent) => setIsLg(e.matches);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, []);

  // Window-level mouse & touch listeners during active drag
  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const newWidth = ((e.clientX - rect.left) / rect.width) * 100;
      // Constraint bounds between 20% and 80%
      setLeftWidth(Math.max(20, Math.min(80, newWidth)));
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!containerRef.current || e.touches.length === 0) return;
      const rect = containerRef.current.getBoundingClientRect();
      const newWidth = ((e.touches[0].clientX - rect.left) / rect.width) * 100;
      setLeftWidth(Math.max(20, Math.min(80, newWidth)));
    };

    const handleTouchEnd = () => {
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isDragging]);

  const handleRun = async () => {
    if (status === 'loading' || status === 'running') return;
    setStatus('loading');
    setStdout('');
    setStderr('');
    setTimeMs(null);

    try {
      if (isPython) {
        setStatusMessage('Loading Python Wasm engine...');
        const result = await runPython(block.code, (statusTxt) => {
          setStatusMessage(statusTxt);
          if (statusTxt === 'Running...') setStatus('running');
        });
        setStdout(result.stdout);
        setStderr(result.stderr);
        setTimeMs(result.timeMs);
        if (result.stderr) {
          setStatus('error');
          setStatusMessage(`Failed with errors (${result.timeMs}ms)`);
        } else {
          setStatus('success');
          setStatusMessage(`Finished successfully in ${result.timeMs}ms`);
        }
      } else {
        setStatusMessage('Running script...');
        setStatus('running');
        const result = await runJS(block.code);
        setStdout(result.stdout);
        setStderr(result.stderr);
        setTimeMs(result.timeMs);
        if (result.stderr) {
          setStatus('error');
          setStatusMessage(`Failed with errors (${result.timeMs}ms)`);
        } else {
          setStatus('success');
          setStatusMessage(`Finished successfully in ${result.timeMs}ms`);
        }
      }
    } catch (e: any) {
      setStatus('error');
      setStatusMessage('Execution crashed');
      setStderr(e.message || String(e));
    }
  };

  const handleClear = () => {
    setStdout('');
    setStderr('');
    setStatus('idle');
    setStatusMessage('Ready to run');
    setTimeMs(null);
  };

  useEffect(() => {
    handleRun();
  }, [block.code, block.language]);

  // Count lines in output
  const lineCount = useMemo(() => {
    const outLines = stdout ? stdout.split('\n').length : 0;
    const errLines = stderr ? stderr.split('\n').length : 0;
    return outLines + errLines;
  }, [stdout, stderr]);

  return (
    <div
      ref={containerRef}
      className={`flex flex-col lg:flex-row h-full w-full bg-[#0a0a0f] text-white overflow-hidden ${
        isDragging ? 'select-none cursor-col-resize' : ''
      }`}
    >
      {/* Left side: Code display editor */}
      <div
        className="flex flex-col h-full overflow-hidden bg-[#12121a]"
        style={{
          width: isLg ? `${leftWidth}%` : '100%',
          flexBasis: isLg ? `${leftWidth}%` : 'auto',
          transition: isDragging ? 'none' : 'width 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), flex-basis 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)'
        }}
      >
        {/* Editor tab bar */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-white/5 bg-[#181824] select-none">
          <div className="flex items-center gap-3">
            {/* macOS buttons */}
            <div className="flex gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500/70 border border-red-600/30"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/70 border border-yellow-600/30"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-green-500/70 border border-green-600/30"></span>
            </div>
            <span className="text-[12px] font-bold text-white/50 tracking-wider uppercase ml-2 flex items-center gap-1.5">
              <FileCode size={13} className="text-accent" style={{ color: 'var(--accent)' }} />
              {block.title}
            </span>
          </div>
          <span className="text-[10px] font-bold text-accent uppercase tracking-wider bg-accent/10 border border-accent/20 px-2 py-0.5 rounded" style={{ color: 'var(--accent)', borderColor: 'var(--border-accent)', backgroundColor: 'var(--accent-glow)' }}>
            Source
          </span>
        </div>
        
        {/* Code container */}
        <div className="flex-1 overflow-auto bg-[#1e1e2e]">
          <CodeBlock code={block.code} language={block.language} isWidget={true} />
        </div>
      </div>

      {/* Draggable Divider / Splitter Handle */}
      {isLg && (
        <div
          onMouseDown={() => setIsDragging(true)}
          onTouchStart={() => setIsDragging(true)}
          className={`relative w-1.5 hover:w-2 bg-[#181824] hover:bg-accent/40 active:bg-accent cursor-col-resize transition-all duration-150 flex-shrink-0 z-10 flex items-center justify-center group`}
          style={{
            borderColor: isDragging ? 'var(--accent)' : 'rgba(255,255,255,0.05)',
            borderLeftWidth: '1px',
            borderRightWidth: '1px',
            boxShadow: isDragging ? '0 0 12px var(--accent-glow)' : 'none',
          }}
        >
          {/* Cyberpunk grip indicator dots/line inside the handle */}
          <div className="absolute top-1/2 -translate-y-1/2 w-[2px] h-8 bg-white/20 group-hover:bg-accent group-active:bg-accent rounded-full transition-colors flex flex-col justify-between py-1">
            <span className="w-full h-[2px] bg-current rounded-full" />
            <span className="w-full h-[2px] bg-current rounded-full" />
            <span className="w-full h-[2px] bg-current rounded-full" />
          </div>
        </div>
      )}

      {/* Right side: Terminal Console */}
      <div
        className="flex flex-col h-full overflow-hidden bg-[#070709]"
        style={{
          width: isLg ? `${100 - leftWidth}%` : '100%',
          flexBasis: isLg ? `${100 - leftWidth}%` : 'auto',
          transition: isDragging ? 'none' : 'width 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), flex-basis 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)'
        }}
      >
        {/* Terminal Header & Telemetry Strip */}
        <div className="border-b border-white/5 bg-[#0b0b0f] px-5 py-3 flex flex-col gap-3">
          <div className="flex items-center justify-between select-none">
            <div className="flex items-center gap-2">
              <Terminal size={14} className={status === 'running' ? 'text-accent animate-pulse' : 'text-white/40'} style={{ color: status === 'running' ? 'var(--accent)' : undefined }} />
              <span className="text-[11px] font-bold uppercase tracking-wider text-white/60">Playground Console</span>
            </div>
            
            {/* Status indicator */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/5 text-[10px] font-bold uppercase tracking-wider">
              {status === 'loading' && <Loader size={11} className="animate-spin text-accent" style={{ color: 'var(--accent)' }} />}
              {status === 'running' && <span className="w-1.5 h-1.5 rounded-full bg-accent animate-ping" style={{ backgroundColor: 'var(--accent)' }} />}
              {status === 'success' && <Check size={11} className="text-green-400" />}
              {status === 'error' && <AlertCircle size={11} className="text-red-400" />}
              <span className={
                status === 'success' ? 'text-green-400' :
                status === 'error' ? 'text-red-400' :
                'text-white/60'
              }>
                {status}
              </span>
            </div>
          </div>

          {/* Telemetry Cards Grid */}
          <div className="grid grid-cols-3 gap-2.5">
            {/* Telemetry Card 1 */}
            <div className="bg-white/[0.02] border border-white/5 rounded-lg p-2 flex items-center gap-2.5">
              <div className="p-1.5 rounded-md bg-white/5 text-white/60 flex-shrink-0">
                <Clock size={14} />
              </div>
              <div className="min-w-0">
                <p className="text-[9px] text-white/30 uppercase font-black tracking-wider">Execution</p>
                <p className="text-[12px] font-bold text-white/80 font-mono truncate">
                  {timeMs !== null ? `${timeMs}ms` : '--'}
                </p>
              </div>
            </div>

            {/* Telemetry Card 2 */}
            <div className="bg-white/[0.02] border border-white/5 rounded-lg p-2 flex items-center gap-2.5">
              <div className="p-1.5 rounded-md bg-white/5 text-white/60 flex-shrink-0">
                <Cpu size={14} />
              </div>
              <div className="min-w-0">
                <p className="text-[9px] text-white/30 uppercase font-black tracking-wider">Environment</p>
                <p className="text-[11px] font-bold text-white/80 truncate">
                  {isPython ? 'Wasm Python' : 'Iframe JS'}
                </p>
              </div>
            </div>

            {/* Telemetry Card 3 */}
            <div className="bg-white/[0.02] border border-white/5 rounded-lg p-2 flex items-center gap-2.5">
              <div className="p-1.5 rounded-md bg-white/5 text-white/60 flex-shrink-0">
                <Activity size={14} />
              </div>
              <div className="min-w-0">
                <p className="text-[9px] text-white/30 uppercase font-black tracking-wider">Outputs</p>
                <p className="text-[12px] font-bold text-white/80 font-mono truncate">
                  {lineCount} {lineCount === 1 ? 'line' : 'lines'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Terminal Screen Body */}
        <div className="flex-1 p-5 overflow-y-auto font-mono text-[13px] bg-black/60 flex flex-col gap-2 relative">
          {(status === 'loading' || status === 'running') && !stdout && !stderr && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-xs select-none">
              <div className="flex flex-col items-center gap-4 p-6 rounded-2xl bg-[#0b0b0f] border border-white/10 shadow-2xl">
                <div className="relative flex items-center justify-center w-10 h-10">
                  <svg className="animate-spin w-full h-full text-accent" viewBox="0 0 100 100" style={{ color: 'var(--accent)', animationDuration: '2.5s' }}>
                    <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="6" strokeDasharray="15 10" fill="none" opacity="0.15" />
                    <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="6" strokeDasharray="35 115" fill="none" strokeLinecap="round" />
                  </svg>
                  <div className="absolute w-3.5 h-3.5 rounded-full bg-accent animate-pulse shadow-[0_0_10px_var(--accent)]" style={{ backgroundColor: 'var(--accent)' }} />
                </div>
                <span className="text-[11px] font-bold text-white/60 uppercase tracking-widest animate-pulse">{statusMessage}</span>
              </div>
            </div>
          )}

          {/* Prompt prefix and outputs */}
          <div className="flex flex-col gap-1.5 select-text">
            {isPython ? (
              <span className="text-white/20 select-none"> Run started (Python 3.11 WASM Virtual Env)</span>
            ) : (
              <span className="text-white/20 select-none">$ node {block.title}</span>
            )}
            
            {/* Stdout lines */}
            {stdout && (
              <div className="whitespace-pre-wrap break-all text-white/90 leading-relaxed font-mono drop-shadow-[0_0_8px_rgba(255,255,255,0.05)]">
                {stdout}
              </div>
            )}

            {/* Stderr lines */}
            {stderr && (
              <div className="whitespace-pre-wrap break-all text-red-400 font-semibold bg-red-950/20 border border-red-900/10 p-3 rounded-lg mt-2 leading-relaxed">
                {stderr}
              </div>
            )}

            {/* Empty Output */}
            {status !== 'idle' && status !== 'loading' && status !== 'running' && !stdout && !stderr && (
              <div className="text-white/25 italic py-1">
                [Process completed with exit code 0 and no console logs]
              </div>
            )}

            {/* Cursor placeholder */}
            {status === 'running' && (
              <span className="inline-block w-2 h-4 bg-accent animate-pulse" style={{ backgroundColor: 'var(--accent)' }}></span>
            )}
          </div>
        </div>

        {/* Terminal Controls Bar */}
        <div className="px-5 py-4 border-t border-white/5 bg-[#0b0b0f] flex items-center justify-between select-none">
          <div className="text-[11px] font-bold text-white/40 uppercase tracking-wider">
            {statusMessage}
          </div>
          
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleClear}
              disabled={status === 'loading' || status === 'running'}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-all text-xs font-bold"
            >
              <Trash2 size={13} />
              <span>Clear Console</span>
            </button>
            
            <button
              type="button"
              onClick={handleRun}
              disabled={status === 'loading' || status === 'running'}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-black disabled:opacity-40 disabled:pointer-events-none hover:scale-[1.02] active:scale-[0.98] transition-all text-xs uppercase tracking-wider"
              style={{
                background: 'linear-gradient(135deg, var(--accent) 0%, var(--accent-light) 100%)',
                boxShadow: '0 4px 15px var(--accent-glow)'
              }}
            >
              <Play size={13} fill="black" />
              <span>Run Script</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
