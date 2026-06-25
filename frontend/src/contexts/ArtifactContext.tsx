import { createContext, useContext, useState, ReactNode } from 'react';
import type { ExtractedBlock } from '../components/markdown/CodeWidget';

interface ArtifactContextType {
  activeBlocks: ExtractedBlock[];
  activeId: string | null;
  openArtifact: (blocks: ExtractedBlock[], id: string) => void;
  closeArtifact: () => void;
}

const ArtifactContext = createContext<ArtifactContextType | null>(null);

export function ArtifactProvider({ children }: { children: ReactNode }) {
  const [activeBlocks, setActiveBlocks] = useState<ExtractedBlock[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  const openArtifact = (blocks: ExtractedBlock[], id: string) => {
    setActiveBlocks(blocks);
    setActiveId(id);
  };

  const closeArtifact = () => {
    setActiveBlocks([]);
    setActiveId(null);
  };

  return (
    <ArtifactContext.Provider value={{ activeBlocks, activeId, openArtifact, closeArtifact }}>
      {children}
    </ArtifactContext.Provider>
  );
}

export function useArtifact() {
  const context = useContext(ArtifactContext);
  if (!context) {
    throw new Error('useArtifact must be used within an ArtifactProvider');
  }
  return context;
}
