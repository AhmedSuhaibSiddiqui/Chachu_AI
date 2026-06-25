/**
 * CodeBlock — VS Code-style syntax-highlighted code block.
 * Used inside MarkdownRenderer for fenced code in bot messages.
 *
 * Features:
 * - macOS window chrome (red/yellow/green dots)
 * - Language label
 * - One-click copy button
 * - Line numbers for blocks > 3 lines
 * - vscDarkPlus theme matching VS Code Dark+
 */
import { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

// ── Copy button ────────────────────────────────────────────────────

function CopyButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy(e: React.MouseEvent) {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard not available
    }
  }

  return (
    <button type="button"
      onClick={handleCopy}
      style={{
        fontSize: '11px',
        fontFamily: "'Inter', system-ui, sans-serif",
        color: copied ? '#34d399' : 'rgba(255,255,255,0.35)',
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        padding: '2px 8px',
        borderRadius: 4,
        transition: 'color 0.18s ease',
        letterSpacing: '0.02em',
        fontWeight: 500,
      }}
      aria-label={copied ? 'Copied!' : 'Copy code'}
    >
      {copied ? '✓ Copied' : 'Copy'}
    </button>
  );
}

// ── CodeBlock ──────────────────────────────────────────────────────

interface CodeBlockProps {
  code:     string;
  language: string;
  isWidget?: boolean;
}

export default function CodeBlock({ code, language, isWidget }: CodeBlockProps) {
  const showLineNumbers = code.split('\n').length > 3;
  const displayLang     = language || 'text';

  return (
    <div
      style={{
        margin:       isWidget ? 0 : '20px 0',
        borderRadius: isWidget ? 0 : 12,
        overflow:     'hidden',
        border:       isWidget ? 'none' : '1px solid rgba(255,255,255,0.07)',
        boxShadow:    isWidget ? 'none' : '0 4px 24px rgba(0,0,0,0.5)',
      }}
    >
      {/* ── Header bar ── */}
      <div
        style={{
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'space-between',
          padding:        '7px 14px',
          background:     '#1a1a2e',
          borderBottom:   '1px solid rgba(255,255,255,0.06)',
        }}
      >
        {/* macOS dots + language label */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ display: 'flex', gap: 5 }}>
            {['#ff5f57', '#febc2e', '#28c840'].map(c => (
              <span key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c, display: 'inline-block' }} />
            ))}
          </div>
          <span
            style={{
              fontSize:   11,
              fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
              color:      'rgba(255,255,255,0.35)',
              marginLeft: 4,
              letterSpacing: '0.05em',
            }}
          >
            {displayLang}
          </span>
        </div>

        <CopyButton code={code} />
      </div>

      {/* ── Highlighted code ── */}
      <SyntaxHighlighter
        style={vscDarkPlus}
        language={displayLang}
        PreTag="div"
        showLineNumbers={showLineNumbers}
        customStyle={{
          margin:     0,
          padding:    '16px 18px',
          fontSize:   '13px',
          fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
          background: '#1e1e2e',
          lineHeight: 1.65,
          overflowX:  'auto',
        }}
        lineNumberStyle={{
          color:       'rgba(255,255,255,0.2)',
          minWidth:    '2.5em',
          paddingRight: '1.2em',
          userSelect:  'none',
          fontSize:    '12px',
        }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}
