import { createContext, useContext, useState, ReactNode } from 'react';

// Map source names to their unique identifiers and colors
export const SOURCE_MAP: Record<string, { id: string; color: string; number: number }> = {
  'Analytics Dashboard': { id: '1', color: 'bg-slate-500', number: 1 },
  'Product Strategy Doc v3.2': { id: '2', color: 'bg-slate-600', number: 2 },
  'User Research Team - Beta Study': { id: '3', color: 'bg-slate-700', number: 3 },
  'Internal Beta Program': { id: '3', color: 'bg-slate-700', number: 3 },
  'Market Research Report': { id: '4', color: 'bg-gray-500', number: 4 },
  'Product Requirements Doc': { id: '5', color: 'bg-gray-600', number: 5 },
  'Engineering Design Doc': { id: '6', color: 'bg-gray-700', number: 6 },
  'AI Strategy Brief': { id: '7', color: 'bg-neutral-500', number: 7 },
  'Risk Assessment Doc': { id: '8', color: 'bg-neutral-600', number: 8 },
  'User Satisfaction Survey': { id: '9', color: 'bg-neutral-700', number: 9 },
  'Growth Metrics Dashboard': { id: '10', color: 'bg-stone-500', number: 10 },
};

interface SourceContextType {
  highlightedSource: string | null;
  setHighlightedSource: (sourceId: string | null) => void;
  onSourceClick: (source: string) => void;
}

const SourceContext = createContext<SourceContextType | undefined>(undefined);

export function SourceProvider({ children, onSourceClick }: { children: ReactNode; onSourceClick: (source: string) => void }) {
  const [highlightedSource, setHighlightedSource] = useState<string | null>(null);

  return (
    <SourceContext.Provider
      value={{
        highlightedSource,
        setHighlightedSource,
        onSourceClick,
      }}
    >
      {children}
    </SourceContext.Provider>
  );
}

export function useSource() {
  const context = useContext(SourceContext);
  if (context === undefined) {
    throw new Error('useSource must be used within a SourceProvider');
  }
  return context;
}