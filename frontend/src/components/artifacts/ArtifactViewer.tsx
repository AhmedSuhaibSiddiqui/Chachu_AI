import { useState } from 'react';
import { useArtifact } from '../../contexts/ArtifactContext';
import CodeBlock from '../markdown/CodeBlock';
import ArtifactPreview, { ProjectCodeExplorer } from './ArtifactPreview';
import ProjectStructureViewer from './ProjectStructureViewer';
import { X, Code, Play, FolderTree } from 'lucide-react';

export default function ArtifactViewer() {
  const { activeBlocks, activeId, closeArtifact } = useArtifact();
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview');

  if (!activeBlocks.length || !activeId) return null;

  const activeArtifact = activeBlocks.find(b => b.id === activeId) || activeBlocks[0];
  const files = activeBlocks.filter(b => b.type === 'file');

  return (
    <div className="flex flex-col h-full bg-[#1e1e2e] border-l border-white/10 w-full shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-white/10 bg-[#18181b]">
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-black/40 rounded-md flex-shrink-0">
              {activeArtifact.type === 'structure' ? (
                <FolderTree className="w-4 h-4 text-accent" />
              ) : (
                <Code className="w-4 h-4 text-accent" />
              )}
            </div>
            
            {/* Title */}
            <h2 className="text-[13px] text-white font-medium truncate max-w-[200px] ml-1">
              {activeArtifact.title}
            </h2>
          </div>
          
          {/* Tab Switcher */}
          {activeArtifact.type !== 'structure' && (
            <div className="flex items-center bg-black/40 rounded-lg p-1 ml-2">
              <button type="button"
                onClick={() => setActiveTab('preview')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                activeTab === 'preview'
                  ? 'bg-white/10 text-white shadow-sm ring-1 ring-white/10'
                  : 'text-white/50 hover:text-white/80 hover:bg-white/5'
              }`}
            >
              <Play className="w-3 h-3" />
              Preview
            </button>
            <button type="button"
              onClick={() => setActiveTab('code')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                activeTab === 'code'
                  ? 'bg-white/10 text-white shadow-sm ring-1 ring-white/10'
                  : 'text-white/50 hover:text-white/80 hover:bg-white/5'
              }`}
            >
              <Code className="w-3 h-3" />
                Code
              </button>
            </div>
          )}
        </div>

        <button type="button"
          onClick={closeArtifact}
          className="p-1.5 text-white/50 hover:text-white hover:bg-white/10 rounded-lg transition-colors flex-shrink-0"
          title="Close Artifact"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-auto relative bg-[#12121a]">
        {activeArtifact.type === 'structure' ? (
          <div className="absolute inset-0">
            <ProjectStructureViewer code={activeArtifact.code} />
          </div>
        ) : activeTab === 'code' ? (
          <div className="absolute inset-0">
            {files.length > 0 ? (
              <ProjectCodeExplorer files={files} selectedId={activeId} />
            ) : (
              <CodeBlock code={activeArtifact.code} language={activeArtifact.language} isWidget={true} />
            )}
          </div>
        ) : (
          <div className="absolute inset-0">
            <ArtifactPreview blocks={activeBlocks} />
          </div>
        )}
      </div>
    </div>
  );
}
