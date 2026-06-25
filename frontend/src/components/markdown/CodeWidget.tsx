import { useState, useMemo } from 'react';
import { useArtifact } from '../../contexts/ArtifactContext';
import { FileCode, Terminal, FolderTree, Download, Maximize2, Check, FileText, Play, Loader } from 'lucide-react';
import { exportToWord } from '../../utils/wordExport';
import ScriptExecutor from '../chat/ScriptExecutor';
import JSZip from 'jszip';

export interface ExtractedBlock {
  id: string;
  title: string;
  language: string;
  code: string;
  type: 'file' | 'terminal' | 'structure';
}

interface CodeWidgetProps {
  blocks: ExtractedBlock[];
}

const isReactLike = (code: string, language: string) => {
  const lang = language.toLowerCase();
  if (['jsx', 'tsx'].includes(lang)) return true;
  const hasReactImport = /import\s+.*?\s+from\s+['"]react['"]/i.test(code);
  const hasJSX = /<[a-zA-Z]+[a-zA-Z0-9]*([\s\S]*?)>/.test(code);
  const hasCreateElement = /React\.createElement/.test(code);
  return hasReactImport || hasJSX || hasCreateElement;
};

export default function CodeWidget({ blocks }: CodeWidgetProps) {
  const { openArtifact } = useArtifact();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [openRunnerId, setOpenRunnerId] = useState<string | null>(null);
  const [zipping, setZipping] = useState(false);

  // Always ensure 'structure' blocks appear at the very top of the list
  const sortedBlocks = useMemo(() => {
    return [...blocks].sort((a, b) => {
      if (a.type === 'structure' && b.type !== 'structure') return -1;
      if (b.type === 'structure' && a.type !== 'structure') return 1;
      return 0;
    });
  }, [blocks]);

  if (!blocks.length) return null;

  const handleDownload = (block: ExtractedBlock) => {
    const blob = new Blob([block.code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    
    // Create a reasonable filename
    let filename = block.title;
    if (!filename.includes('.')) {
      const extMap: Record<string, string> = {
        javascript: 'js', typescript: 'ts', python: 'py', html: 'html', css: 'css',
        json: 'json', bash: 'sh', shell: 'sh', react: 'jsx', jsx: 'jsx', tsx: 'tsx'
      };
      const ext = extMap[block.language.toLowerCase()] || 'txt';
      filename = `${filename.replace(/\s+/g, '_').toLowerCase()}.${ext}`;
    }
    
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);

    setCopiedId(block.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownloadAllZip = async () => {
    setZipping(true);
    try {
      const zip = new JSZip();
      let hasFiles = false;

      blocks.forEach(block => {
        if (block.type === 'file') {
          hasFiles = true;
          // Normalize paths
          const filePath = block.title.replace(/^\//, '');
          zip.file(filePath, block.code);
        }
      });

      if (!hasFiles) {
        setZipping(false);
        return;
      }

      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = `project_files.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to generate ZIP:', err);
    } finally {
      setZipping(false);
    }
  };

  const handleDocumentDownload = (block: ExtractedBlock) => {
    exportToWord(block.code, block.title || 'Document');
    setCopiedId(block.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCopyScaffold = (block: ExtractedBlock) => {
    const lines = block.code.split('\n').filter(l => l.trim().length > 0);
    const nodes = lines.map(line => {
      const match = line.match(/^([│├└─\s•\-*]*)(.*)$/);
      const prefix = match ? match[1] : '';
      let name = match ? match[2] : line;
      name = name.trim();
      
      const isFolder = name.endsWith('/') || !name.includes('.');
      if (name.endsWith('/')) name = name.slice(0, -1);

      let level = 0;
      if (prefix.includes('│') || prefix.includes('├') || prefix.includes('└') || prefix.includes('─')) {
        level = Math.floor(prefix.length / 4);
      } else {
        const leadingSpaces = prefix.replace(/[•\-*]/g, '').length;
        level = Math.floor(leadingSpaces / 2);
      }

      return { name, isFolder, level };
    });

    const directories: string[] = [];
    const files: string[] = [];
    const currentPath: string[] = [];

    nodes.forEach(node => {
      currentPath[node.level] = node.name;
      currentPath.length = node.level + 1;
      const fullPath = currentPath.join('/');
      if (node.isFolder) {
        directories.push(`"${fullPath}"`);
      } else {
        files.push(`"${fullPath}"`);
      }
    });

    const implicitDirs = new Set(directories);
    files.forEach(f => {
      const parts = f.replace(/"/g, '').split('/');
      parts.pop();
      let p = '';
      for (const part of parts) {
        p += (p ? '/' : '') + part;
        implicitDirs.add(`"${p}"`);
      }
    });
    
    const allDirs = Array.from(implicitDirs).filter(d => d !== '""');

    const psDirs = allDirs.length > 0 ? `New-Item -ItemType Directory -Force ${allDirs.join(', ')}` : '';
    const psFiles = files.length > 0 ? `New-Item -ItemType File -Force ${files.join(', ')}` : '';
    const psCmd = [psDirs, psFiles].filter(Boolean).join('\n');

    const shDirs = allDirs.length > 0 ? `mkdir -p ${allDirs.map(d => d.replace(/"/g, '')).join(' ')}` : '';
    const shFiles = files.length > 0 ? `touch ${files.map(f => f.replace(/"/g, '')).join(' ')}` : '';
    const shCmd = [shDirs, shFiles].filter(Boolean).join('\n');

    const finalScript = `# --- Windows PowerShell ---\n${psCmd}\n\n# --- Linux / macOS ---\n${shCmd}`;
    
    navigator.clipboard.writeText(finalScript);
    setCopiedId(block.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="flex flex-col gap-3 w-full mb-4">
      {sortedBlocks.map((block) => {
        const isRunnable = ['javascript', 'js', 'jsx', 'typescript', 'ts', 'tsx', 'python', 'py'].includes(block.language.toLowerCase()) && 
                           block.type !== 'structure' &&
                           !isReactLike(block.code, block.language);
        return (
          <div key={block.id} className="flex flex-col gap-2 max-w-[500px]">
            <div className="bg-[#1e1e2e] border border-white/10 rounded-xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm hover:border-white/20 transition-colors">
              
              {/* Left Side: Icon & Info */}
              <div className="flex items-center gap-3 min-w-0">
                <div className="bg-black/30 p-2.5 rounded-lg flex-shrink-0 ring-1 ring-white/5">
                  {block.type === 'structure' ? <FolderTree className="w-5 h-5 text-accent" /> :
                   block.type === 'terminal' ? <Terminal className="w-5 h-5 text-accent" /> :
                   block.language === 'document' ? <FileText className="w-5 h-5 text-accent" style={{ color: 'var(--accent)' }} /> :
                   <FileCode className="w-5 h-5 text-accent" />}
                </div>
                <div className="min-w-0">
                  <p className="text-[13.5px] text-white font-semibold truncate">
                    {block.title}
                  </p>
                  <p className="text-[11px] text-white/50 uppercase tracking-wider font-medium mt-0.5">
                    {block.type === 'structure' ? 'Project Structure' : block.language || 'Plain Text'}
                  </p>
                </div>
              </div>

              {/* Right Side: Actions */}
              <div className="flex items-center gap-2 flex-shrink-0">
                {block.type === 'structure' ? (
                  <button type="button"
                    onClick={() => handleCopyScaffold(block)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-white/80 hover:text-white transition-all shadow-sm text-[12px] font-medium"
                    title="Copy initialization commands"
                  >
                    {copiedId === block.id ? <Check className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} /> : <Terminal className="w-3.5 h-3.5" />}
                    {copiedId === block.id ? 'Copied Script' : 'Copy Scaffold'}
                  </button>
                ) : (
                  <button type="button"
                    onClick={() => handleDownload(block)}
                    className="flex items-center justify-center p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-white/70 hover:text-white transition-all shadow-sm"
                    title="Download File"
                  >
                    {copiedId === block.id ? <Check className="w-4 h-4" style={{ color: 'var(--accent)' }} /> : <Download className="w-4 h-4" />}
                  </button>
                )}
                
                {['document', 'docx'].includes(block.language.toLowerCase()) && (
                  <button type="button"
                    onClick={() => handleDocumentDownload(block)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all shadow-sm text-[12px] font-medium"
                    style={{ backgroundColor: 'var(--accent-glow)', borderColor: 'var(--border-accent)', color: 'var(--accent)' }}
                    title="Export as Word Document"
                  >
                    {copiedId === block.id ? <Check className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} /> : <Download className="w-3.5 h-3.5" />}
                    {copiedId === block.id ? 'Downloaded' : 'Download DOCX'}
                  </button>
                )}

                {isRunnable && (
                  <button type="button"
                    onClick={() => setOpenRunnerId(openRunnerId === block.id ? null : block.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all shadow-sm text-[12px] font-medium"
                    style={{
                      backgroundColor: openRunnerId === block.id ? 'var(--accent)' : 'var(--accent-glow)',
                      borderColor: 'var(--border-accent)',
                      color: openRunnerId === block.id ? 'black' : 'var(--accent)'
                    }}
                    title="Run Script"
                  >
                    <Play size={12} fill={openRunnerId === block.id ? 'black' : 'var(--accent)'} />
                    {openRunnerId === block.id ? 'Hide Console' : 'Run Code'}
                  </button>
                )}
                
                <button type="button"
                  onClick={() => openArtifact(blocks, block.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent/10 hover:bg-accent/20 border border-accent/20 text-accent font-medium text-[12px] transition-all shadow-sm"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  Expand
                </button>
              </div>

            </div>

            {openRunnerId === block.id && (
              <div className="w-full">
                <ScriptExecutor 
                  code={block.code} 
                  language={block.language} 
                  onClose={() => setOpenRunnerId(null)} 
                />
              </div>
            )}
          </div>
        );
      })}

      {/* ZIP Download Button */}
      {blocks.filter(b => b.type === 'file').length > 1 && (
        <div className="mt-1 max-w-[500px]">
          <button
            type="button"
            onClick={handleDownloadAllZip}
            disabled={zipping}
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-accent/20 bg-accent/10 text-accent hover:bg-accent/20 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 transition-all text-sm font-bold shadow-sm"
          >
            {zipping ? (
              <Loader className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            {zipping ? 'Creating ZIP Archive...' : 'Download Project (ZIP Archive)'}
          </button>
        </div>
      )}
    </div>
  );
}
