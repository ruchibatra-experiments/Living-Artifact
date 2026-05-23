import { X } from 'lucide-react';
import { Button } from './ui/button';
import { motion } from 'motion/react';
import ProvenanceView from './panels/ProvenanceView';
import QualityView from './panels/QualityView';
import SourcesView from './panels/SourcesView';
import AnalyticsView from './panels/AnalyticsView';
import ChatInterface from './ChatInterface';

interface SidePanelProps {
  view: 'provenance' | 'quality' | 'sources' | 'analytics' | 'chat';
  onClose: () => void;
  width?: number;
}

export default function SidePanel({ view, onClose, width = 400 }: SidePanelProps) {
  const titles = {
    provenance: 'Document Provenance',
    quality: 'Quality Metrics',
    sources: 'Source Attribution',
    analytics: 'Document Analytics',
    chat: 'Chat',
  };

  return (
    <div
      className="h-full w-full bg-white border-l border-slate-200 shadow-xl flex flex-col overflow-hidden backdrop-blur-sm"
    >
      {view !== 'chat' && (
        <div className="px-6 py-4 border-b border-slate-200 bg-white backdrop-blur-md flex items-center justify-between shrink-0">
          <h2 className="font-semibold text-slate-900">{titles[view]}</h2>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onClose}
            className="hover:bg-slate-100"
          >
            <X className="w-4 h-4 text-slate-600" />
          </Button>
        </div>
      )}

      <div className={view === 'chat' ? 'flex-1 flex flex-col overflow-hidden min-h-0' : 'flex-1 overflow-y-auto overflow-x-hidden min-h-0'}>
        {view === 'provenance' && <ProvenanceView panelWidth={width} />}
        {view === 'quality' && <QualityView />}
        {view === 'sources' && <SourcesView />}
        {view === 'analytics' && <AnalyticsView />}
        {view === 'chat' && <ChatInterface onSwitchToEditor={onClose} />}
      </div>
    </div>
  );
}