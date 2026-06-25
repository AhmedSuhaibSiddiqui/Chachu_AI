import { useState } from 'react';
import { FileCode, FileImage, FileJson, FileText, Folder, FolderOpen, Code2, TerminalSquare, Terminal, Check } from 'lucide-react';

interface Props {
  code: string;
}

interface ParsedNode {
  name: string;
  isFolder: boolean;
  level: number;
  originalPrefix: string;
}

const getFileIcon = (filename: string) => {
  const ext = filename.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'js':
    case 'jsx':
    case 'ts':
    case 'tsx':
      return <Code2 className="w-4 h-4 text-yellow-400" />;
    case 'html':
      return <FileCode className="w-4 h-4 text-orange-500" />;
    case 'css':
      return <FileCode className="w-4 h-4 text-blue-400" />;
    case 'json':
      return <FileJson className="w-4 h-4 text-green-400" />;
    case 'png':
    case 'jpg':
    case 'jpeg':
    case 'svg':
      return <FileImage className="w-4 h-4 text-purple-400" />;
    case 'sh':
    case 'bat':
      return <TerminalSquare className="w-4 h-4 text-gray-400" />;
    default:
      return <FileText className="w-4 h-4 text-gray-400" />;
  }
};

export default function ProjectStructureViewer({ code }: Props) {
  const [copied, setCopied] = useState(false);

  // Parse the raw tree text into structured nodes
  const lines = code.split('\n').filter(l => l.trim().length > 0);
  
  const nodes: ParsedNode[] = lines.map(line => {
    // Match tree drawing characters, spaces, bullets, and hyphens at the start of the line
    const match = line.match(/^([│├└─\s•\-*]*)(.*)$/);
    const prefix = match ? match[1] : '';
    let name = match ? match[2] : line;
    
    // Remove any trailing or leading spaces from the name just in case
    name = name.trim();
    
    const isFolder = name.endsWith('/') || !name.includes('.');
    if (name.endsWith('/')) {
      name = name.slice(0, -1);
    }

    // Calculate level based on whether it uses tree drawing characters or list indentation
    let level = 0;
    if (prefix.includes('│') || prefix.includes('├') || prefix.includes('└') || prefix.includes('─')) {
      level = Math.floor(prefix.length / 4);
    } else {
      const leadingSpaces = prefix.replace(/[•\-*]/g, '').length;
      level = Math.floor(leadingSpaces / 2);
    }

    return {
      name,
      isFolder,
      level,
      originalPrefix: prefix
    };
  });

  const handleCopyScaffold = () => {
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
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full p-4 sm:p-6 overflow-y-auto bg-[#12121a]">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="bg-black/30 p-2.5 rounded-lg flex-shrink-0 ring-1 ring-white/5">
              <FolderOpen className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Project Structure</h2>
              <p className="text-xs text-white/50 mt-0.5">Interactive File Tree</p>
            </div>
          </div>
          
          <button type="button"
            onClick={handleCopyScaffold}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-white/80 hover:text-white transition-all shadow-sm text-[12px] font-medium"
            title="Copy initialization commands"
          >
            {copied ? <Check className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} /> : <Terminal className="w-3.5 h-3.5" />}
            {copied ? 'Copied Script' : 'Copy Scaffold'}
          </button>
        </div>

        <div className="bg-[#1e1e2e] border border-white/10 rounded-xl p-4 shadow-xl">
          <div className="flex flex-col gap-0.5 font-mono text-[13.5px]">
            {nodes.map((node) => (
              <div 
                key={node.originalPrefix + node.name}
                className="flex items-center group hover:bg-white/5 rounded-md px-2 py-1.5 transition-colors cursor-default"
                style={{ paddingLeft: `${(node.level * 20) + 8}px` }}
              >
                {/* Guide lines (optional, to mimic the tree structure, but clean spacing is usually enough) */}
                
                <div className="flex items-center gap-2.5 min-w-0">
                  {node.isFolder ? (
                    <Folder className="w-4 h-4 text-blue-400 flex-shrink-0 fill-blue-400/20" />
                  ) : (
                    getFileIcon(node.name)
                  )}
                  <span className={`truncate ${node.isFolder ? 'text-white font-medium' : 'text-white/80'}`}>
                    {node.name}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
