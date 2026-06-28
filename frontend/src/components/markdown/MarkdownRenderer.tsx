/**
 * MarkdownRenderer — Full markdown-to-JSX renderer for bot messages.
 *
 * Supported elements:
 *   - Paragraphs, bold, italic, strikethrough
 *   - Fenced code blocks (→ CodeBlock component, VS Code theme)
 *   - Inline code (orange accent)
 *   - Ordered + unordered lists
 *   - Headings (h1–h3)
 *   - Blockquotes
 *   - Horizontal rules
 *   - Links (open in new tab)
 */
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import { useMemo } from 'react';
import CodeBlock from './CodeBlock';
import MermaidBlock from './MermaidBlock';
import CodeWidget, { type ExtractedBlock } from './CodeWidget';
import ProjectStructureViewer from '../artifacts/ProjectStructureViewer';
import RecipeCard from '../chat/RecipeCard';
import QuizWidget from '../chat/QuizWidget';
import DesignSystemCard from '../chat/DesignSystemCard';
import PoemCard from '../chat/PoemCard';
import ProductivityWidget from '../chat/ProductivityWidget';
import { WeatherWidget } from '../chat/WeatherWidget';
import TableWidget from '../chat/TableWidget';

// Premium Rotating Dashed HUD Loader Component
function PremiumLoader({ color = 'var(--accent)', size = 40 }: { color?: string; size?: number }) {
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      {/* Outer rotating dashed ring */}
      <svg className="animate-spin w-full h-full" viewBox="0 0 100 100" style={{ color: color, animationDuration: '2.5s' }}>
        <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="6" strokeDasharray="15 10" fill="none" opacity="0.15" />
        <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="6" strokeDasharray="35 115" fill="none" strokeLinecap="round" />
      </svg>
      {/* Inner core pulsing */}
      <div 
        className="absolute rounded-full animate-pulse" 
        style={{ 
          width: size * 0.35, 
          height: size * 0.35, 
          backgroundColor: color,
          boxShadow: `0 0 12px ${color}`
        }} 
      />
    </div>
  );
}


interface MarkdownRendererProps {
  content: string;
  onSend?: (text: string) => void;
  loading?: boolean;
}

export default function MarkdownRenderer({ content, onSend, loading }: MarkdownRendererProps) {
  const { cleanContent, blocks } = useMemo(() => {
    const blocks: ExtractedBlock[] = [];
    let cleanContent = content;
    let counter = 0;

    // Match code blocks: ```language\ncode\n```
    const codeBlockRegex = /```(.*)\n([\s\S]*?)```/g;
    
    // Check if there are multiple code blocks (excluding mermaid & recipe & quiz & design_system & poem & productivity)
    const matches = Array.from(content.matchAll(codeBlockRegex)).filter(m => {
      const rawLang = m[1].trim().toLowerCase().split(/\s+/)[0];
      return !['mermaid', 'recipe', 'quiz', 'design_system', 'poem', 'productivity', 'weather'].includes(rawLang);
    });

    if (matches.length > 0) {
      cleanContent = content.replace(codeBlockRegex, (fullMatch, langLine, code, offset, fullString) => {
        let rawLangLine = langLine.trim();
        let rawLang = rawLangLine.split(/\s+/)[0].toLowerCase();
        
        if (['mermaid', 'recipe', 'quiz', 'design_system', 'poem', 'productivity', 'weather'].includes(rawLang)) return fullMatch;

        // Skip very short blocks (e.g. `npm start`) from tabs unless there are multiple
        if (matches.length === 1 && code.split('\n').length <= 2) {
          return fullMatch;
        }

        let normalizedLang = rawLang;
        let filenameFromLang = rawLangLine.substring(rawLang.length).trim();
        
        // Handle ```requirements.txt or ```dockerfile
        if (rawLang.includes('.')) {
          filenameFromLang = rawLangLine;
          normalizedLang = rawLang.split('.').pop() || 'text';
        }

        const isStructure = ['structure', 'directory', 'tree', 'project-structure', 'file-structure'].includes(normalizedLang) ||
                            code.includes('├──') ||
                            code.includes('└──') ||
                            (code.includes('•') && (code.includes('.js') || code.includes('.tsx') || code.includes('.css') || code.includes('src/')));
        const isTerminal = ['bash', 'sh', 'shell', 'zsh', 'cmd', 'powershell'].includes(normalizedLang);

        // Skip plain text blocks, structure blocks, and terminal commands (let them render inline as usual)
        if (isStructure || isTerminal || (normalizedLang === '' || normalizedLang === 'text' || normalizedLang === 'plaintext')) {
          return fullMatch;
        }

        let title = filenameFromLang || 'Code';
        let type: 'file' | 'terminal' | 'structure' = 'file';
        
        let lang = normalizedLang || 'text';
        code = code.trim();

        // Detect filename or title from the first few lines if title is still 'Code'
        if (title === 'Code') {
          const lines = code.split('\n');
          for (let i = 0; i < Math.min(5, lines.length); i++) {
            let line = lines[i].trim();
            // Remove frontmatter dashes or generic comment symbols
            line = line.replace(/^(---|<!--|-->|\/\*|\*\/|\/\/|#)\s*/g, '').trim();
            
            // If the line looks like a filename (has a dot, no spaces, typical extension)
            if (/^[a-zA-Z0-9_\-\/]+\.[a-zA-Z0-9]+$/.test(line)) {
              title = line.split('/').pop() || line; // take basename
              const ext = title.split('.').pop()?.toLowerCase();
              if (ext) {
                const extMap: Record<string, string> = {
                  js: 'javascript', jsx: 'jsx', ts: 'typescript', tsx: 'tsx',
                  py: 'python', html: 'html', css: 'css', json: 'json', sh: 'bash',
                  md: 'markdown', txt: 'text', astro: 'astro', vue: 'vue', svelte: 'svelte'
                };
                if (extMap[ext]) {
                  lang = extMap[ext];
                } else {
                  lang = ext; // Fallback to raw extension
                }
              }
              break;
            }
          }
        }

        // Fallback: Detect filename from the markdown text immediately preceding the code block
        if (title === 'Code' && typeof offset === 'number' && typeof fullString === 'string') {
          const textBefore = fullString.substring(0, offset).trimEnd();
          const lastNewlineIdx = textBefore.lastIndexOf('\n');
          const lastLineBefore = textBefore.substring(lastNewlineIdx + 1).trim();
          
          const words = lastLineBefore.split(/\s+/);
          // Check the last few words in the preceding line for something resembling a filename
          for (let i = words.length - 1; i >= Math.max(0, words.length - 3); i--) {
            let word = words[i].replace(/[*`#:'"]/g, '').replace(/^File/i, '').trim();
            word = word.replace(/[.,!?]+$/, ''); // remove trailing punctuation
            
            if (/^[a-zA-Z0-9_\-\/]+\.[a-zA-Z0-9]+$/.test(word)) {
              title = word.split('/').pop() || word;
              const ext = title.split('.').pop()?.toLowerCase();
              if (ext) {
                const extMap: Record<string, string> = {
                  js: 'javascript', jsx: 'jsx', ts: 'typescript', tsx: 'tsx',
                  py: 'python', html: 'html', css: 'css', json: 'json', sh: 'bash',
                  md: 'markdown', txt: 'text', astro: 'astro', vue: 'vue', svelte: 'svelte'
                };
                if (extMap[ext]) {
                  lang = extMap[ext];
                } else {
                  lang = ext;
                }
              }
              break;
            }
          }
        }

        if (title === 'Code') {
          if (lang === 'txt' || lang === 'text') {
            title = 'requirements.txt'; // Smart default for txt files extracted by LLM
          } else {
            const smartDefaults: Record<string, string> = {
              python: 'main.py',
              javascript: 'script.js', js: 'script.js',
              typescript: 'index.ts', ts: 'index.ts',
              jsx: 'App.jsx', tsx: 'App.tsx',
              html: 'index.html',
              css: 'style.css',
              json: 'data.json',
              bash: 'script.sh', shell: 'script.sh', sh: 'script.sh',
              markdown: 'README.md', md: 'README.md'
            };
            
            const baseDefault = smartDefaults[lang];
            if (baseDefault) {
               // If counter is 0, use 'main.py'. If counter > 0, use 'main_1.py'
               if (counter === 0) {
                 title = baseDefault;
               } else {
                 const parts = baseDefault.split('.');
                 const extPart = parts.pop();
                 title = `${parts.join('.')}_${counter}.${extPart}`;
               }
            } else {
               const extMapReverse: Record<string, string> = {
                   javascript: 'js', typescript: 'ts', python: 'py', bash: 'sh', shell: 'sh',
                   text: 'txt', markdown: 'md', html: 'html', css: 'css', json: 'json'
               };
               const ext = extMapReverse[lang] || lang || 'txt';
               title = `untitled_${counter}.${ext}`;
            }
          }
        } else {
          // It has an extension, determine type
          if (title.endsWith('.sh') || title.endsWith('.bat')) type = 'terminal';
        }

        blocks.push({
          id: `block-${counter++}`,
          title,
          language: lang,
          code,
          type
        });

        // Remove the block from markdown text
        return '';
      });
    }

    return { cleanContent, blocks };
  }, [content]);

  return (
    <div className="markdown-container flex flex-col w-full [&>*:first-child]:mt-0">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          // ── Code & Mermaid ────────────────────────────────
          code({ className, children }) {
            const match    = /language-(\w+)/.exec(className || '');
            const codeStr  = String(children).replace(/\n$/, '');
            const isBlock  = codeStr.includes('\n') || !!match;
            const language = match?.[1] ?? '';

            if (isBlock) {
              if (language === 'mermaid') {
                return <MermaidBlock chart={codeStr} />;
              }
              if (language === 'recipe') {
                try {
                  const data = JSON.parse(codeStr);
                  return <div className="my-6 w-full"><RecipeCard recipe={data} /></div>;
                } catch (e) {
                  return (
                    <div className="my-6 w-full p-12 rounded-2xl flex flex-col items-center justify-center gap-5 border shadow-xl" style={{ background: '#1A1A1C', borderColor: '#3F3F46' }}>
                       <PremiumLoader color="var(--accent)" size={42} />
                       <p style={{ color: 'var(--accent)', fontFamily: "'Poppins', sans-serif" }} className="text-xl animate-pulse tracking-wide font-light">Crafting the perfect recipe for you...</p>
                    </div>
                  );
                }
              }
              if (language === 'quiz') {
                try {
                  const data = JSON.parse(codeStr);
                  return <div className="my-4 w-full"><QuizWidget quiz={data} onSend={onSend} loading={loading} /></div>;
                } catch (e) {
                  return (
                    <div className="my-4 w-full max-w-sm p-5 rounded-xl border shadow-lg flex items-center gap-4" style={{ background: '#1A1A1C', borderColor: '#3F3F46' }}>
                       <PremiumLoader color="var(--accent)" size={24} />
                       <p style={{ color: '#E4E4E7' }} className="text-[14.5px] font-medium animate-pulse">Finding the best options...</p>
                    </div>
                  );
                }
              }
              if (language === 'design_system') {
                try {
                  const data = JSON.parse(codeStr);
                  return <div className="my-6 w-full"><DesignSystemCard data={data} /></div>;
                } catch (e) {
                  return (
                    <div className="my-6 w-full p-8 rounded-2xl flex flex-col items-center justify-center gap-5 border shadow-xl" style={{ background: '#1A1A1A', borderColor: '#333333' }}>
                       <PremiumLoader color="#8A2BE2" size={42} />
                       <p style={{ color: '#E4E4E7', fontFamily: "'Inter', sans-serif" }} className="text-sm animate-pulse tracking-wide">Generating beautiful design system...</p>
                    </div>
                  );
                }
              }
              if (language === 'poem') {
                try {
                  const data = JSON.parse(codeStr);
                  return <div className="my-6 w-full"><PoemCard poem={data} /></div>;
                } catch (e) {
                  return (
                    <div className="my-6 w-full p-12 rounded-2xl flex flex-col items-center justify-center gap-5 border shadow-xl" style={{ background: '#1A1A1C', borderColor: '#3F3F46' }}>
                       <PremiumLoader color="#8A2BE2" size={42} />
                       <p style={{ color: '#E4E4E7', fontFamily: "'Poppins', sans-serif" }} className="text-xl animate-pulse tracking-wide font-light">Composing poetic verses...</p>
                    </div>
                  );
                }
              }
              if (language === 'productivity') {
                try {
                  const data = JSON.parse(codeStr);
                  return <div className="my-6 w-full flex justify-start"><ProductivityWidget data={data} /></div>;
                } catch (e) {
                  return (
                    <div className="my-6 w-full p-8 rounded-2xl flex flex-col items-center justify-center gap-4 border shadow-xl" style={{ background: 'linear-gradient(145deg, rgba(26,26,28,0.9), rgba(18,18,20,0.95))', borderColor: 'rgba(255,255,255,0.05)' }}>
                       <PremiumLoader color="var(--accent)" size={32} />
                       <p style={{ color: 'var(--accent)', fontFamily: "'Inter', sans-serif" }} className="text-xs uppercase tracking-widest font-bold animate-pulse">Structuring Action Plan...</p>
                    </div>
                  );
                }
              }
              if (language === 'weather') {
                try {
                  const data = JSON.parse(codeStr);
                  return <WeatherWidget data={data} />;
                } catch (e) {
                  return (
                    <div className="my-4 w-full max-w-[340px] h-[220px] rounded-3xl flex flex-col items-center justify-center gap-3 border shadow-xl" style={{ background: '#1e293b', borderColor: '#334155' }}>
                       <PremiumLoader color="#38bdf8" size={42} />
                       <p className="text-sm font-medium text-sky-200 animate-pulse">Fetching latest weather...</p>
                    </div>
                  );
                }
              }
              const isStructure = ['structure', 'directory', 'tree', 'project-structure', 'file-structure'].includes(language) ||
                                  codeStr.includes('├──') ||
                                  codeStr.includes('└──') ||
                                  (codeStr.includes('•') && (codeStr.includes('.js') || codeStr.includes('.tsx') || codeStr.includes('.css') || codeStr.includes('src/')));
              if (isStructure) {
                return (
                  <div className="my-6 rounded-xl overflow-hidden border border-white/10 shadow-sm">
                    <ProjectStructureViewer code={codeStr} />
                  </div>
                );
              }
              // Fallback for blocks not extracted to tabs
              return <CodeBlock code={codeStr} language={language} />;
            }

            // Inline code
            return (
              <code
                style={{
                  fontFamily:      "'JetBrains Mono', 'Fira Code', monospace",
                  fontSize:        '12.5px',
                  background:      'rgba(16,185,129,0.1)',
                  border:          '1px solid rgba(16,185,129,0.22)',
                  borderRadius:    5,
                  padding:         '1px 6px',
                  color:           'var(--accent-light)',
                  wordBreak:       'break-all',
                }}
              >
                {children}
              </code>
            );
          },

          // ── Tables (remark-gfm) ───────────────────────────
          table({ children }) {
            return <TableWidget>{children}</TableWidget>;
          },
          thead({ children }) {
            return <thead className="bg-white/[0.04] border-b border-white/10">{children}</thead>;
          },
          tbody({ children }) {
            return <tbody className="divide-y divide-white/[0.06]">{children}</tbody>;
          },
          tr({ children }) {
            return <tr className="transition-colors hover:bg-white/[0.02]">{children}</tr>;
          },
          th({ children }) {
            return <th className="px-5 py-3.5 font-semibold text-white/60 uppercase tracking-widest text-[11px] align-middle">{children}</th>;
          },
          td({ children }) {
            return <td className="px-5 py-4 text-white/85 leading-relaxed align-top">{children}</td>;
          },

          // ── Paragraphs ────────────────────────────────────
          p({ children }) {
            return (
              <p style={{ margin: '6px 0', lineHeight: 1.7, wordBreak: 'break-word' }}>
                {children}
              </p>
            );
          },

          // ── Bold / Italic ─────────────────────────────────
          strong({ children }) {
            return <strong style={{ color: '#f5f5f5', fontWeight: 700 }}>{children}</strong>;
          },
          em({ children }) {
            return <em style={{ color: 'rgba(255,255,255,0.75)', fontStyle: 'italic' }}>{children}</em>;
          },

          // ── Lists ─────────────────────────────────────────
          ul({ children }) {
            return <ul style={{ margin: '8px 0', paddingLeft: 20, listStyleType: 'disc', lineHeight: 1.7 }}>{children}</ul>;
          },
          ol({ children }) {
            return <ol style={{ margin: '8px 0', paddingLeft: 20, listStyleType: 'decimal', lineHeight: 1.7 }}>{children}</ol>;
          },
          li({ children }) {
            return <li style={{ margin: '3px 0' }}>{children}</li>;
          },

          // ── Headings ──────────────────────────────────────
          h1({ children }) {
            return <h1 style={{ fontSize: 18, fontWeight: 700, color: '#f5f5f5', margin: '14px 0 6px', lineHeight: 1.3 }}>{children}</h1>;
          },
          h2({ children }) {
            return <h2 style={{ fontSize: 16, fontWeight: 700, color: '#f5f5f5', margin: '12px 0 5px', lineHeight: 1.3 }}>{children}</h2>;
          },
          h3({ children }) {
            return <h3 style={{ fontSize: 14, fontWeight: 600, color: '#e5e5e5', margin: '10px 0 4px', lineHeight: 1.3 }}>{children}</h3>;
          },

          // ── Blockquote ────────────────────────────────────
          blockquote({ children }) {
            return (
              <blockquote
                style={{
                  borderLeft:   '3px solid rgba(16,185,129,0.5)',
                  paddingLeft:  12,
                  margin:       '8px 0',
                  color:        'rgba(255,255,255,0.55)',
                  fontStyle:    'italic',
                  background:   'rgba(16,185,129,0.05)',
                  padding:      '8px 12px',
                  borderRadius: '0 8px 8px 0',
                }}
              >
                {children}
              </blockquote>
            );
          },

          // ── Horizontal rule ───────────────────────────────
          hr() {
            return (
              <hr
                style={{
                  border:      'none',
                  borderTop:   '1px solid rgba(255,255,255,0.08)',
                  margin:      '12px 0',
                }}
              />
            );
          },

          // ── Links ─────────────────────────────────────────
          a({ href, children }) {
            return (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'var(--accent-light)', textDecoration: 'underline', textUnderlineOffset: 3 }}
              >
                {children}
              </a>
            );
          },
        }}
      >
        {cleanContent}
      </ReactMarkdown>
      {blocks.length > 0 && (
        <div className="mt-4">
          <CodeWidget blocks={blocks} />
        </div>
      )}
    </div>
  );
}
