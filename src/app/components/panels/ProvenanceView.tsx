import { useDocument } from '../../contexts/DocumentContext';
import { GitBranch, Users, Clock, FileText, Circle } from 'lucide-react';
import { motion } from 'motion/react';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';
import ProvenanceGraph from '../charts/ProvenanceGraph';

interface ProvenanceViewProps {
  panelWidth?: number;
}

export default function ProvenanceView({ panelWidth = 400 }: ProvenanceViewProps) {
  const { document } = useDocument();

  return (
    <div className="p-6 space-y-6">
      {/* Document lineage graph */}
      <div>
        <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
          <GitBranch className="w-4 h-4" />
          Document Lineage
        </h3>
        
        <ProvenanceGraph width={panelWidth - 48} height={400} />
      </div>

      {/* Collaborators */}
      <div>
        <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
          <Users className="w-4 h-4" />
          Contributors
        </h3>
        <div className="space-y-2">
          {document.collaborators.map((contributor, idx) => (
            <motion.div
              key={contributor}
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: idx * 0.1 }}
              className="flex items-center gap-3 p-3 bg-white rounded-lg border border-slate-200 hover:shadow-sm transition-shadow"
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-400 to-slate-600 flex items-center justify-center text-white font-medium">
                {contributor.split(' ').map(n => n[0]).join('')}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-800">{contributor}</p>
                <p className="text-xs text-slate-500">{Math.floor(Math.random() * 20 + 5)} edits</p>
              </div>
              <Badge variant="secondary" className="text-xs">
                {idx === 0 ? 'Owner' : 'Editor'}
              </Badge>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Version history */}
      <div>
        <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
          <Clock className="w-4 h-4" />
          Evolution Timeline
        </h3>
        <ScrollArea className="h-64">
          <div className="space-y-3">
            {document.versions.slice().reverse().map((version, idx) => (
              <motion.div
                key={version.id}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: idx * 0.1 }}
                className="flex gap-3 relative"
              >
                {idx !== document.versions.length - 1 && (
                  <div className="absolute left-[11px] top-8 bottom-0 w-px bg-slate-200" />
                )}
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-slate-500 flex items-center justify-center relative z-10">
                  <Circle className="w-3 h-3 text-white fill-white" />
                </div>
                <div className="flex-1 pb-4">
                  <div className="bg-white rounded-lg p-3 border border-slate-200 hover:shadow-sm transition-shadow">
                    <p className="text-sm font-medium text-slate-800">{version.changes}</p>
                    <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
                      <span>{version.author}</span>
                      <span>•</span>
                      <span>{new Date(version.timestamp).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Purpose tracking */}
      <div>
        <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
          <FileText className="w-4 h-4" />
          Purpose Evolution
        </h3>
        <div className="space-y-2">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="p-4 bg-gradient-to-r from-slate-50 to-slate-100 rounded-lg border border-slate-200"
          >
            <div className="flex items-start gap-2">
              <Badge className="bg-slate-500">Original</Badge>
              <p className="text-sm text-slate-700 flex-1">
                Product strategy document for internal planning
              </p>
            </div>
          </motion.div>
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="p-4 bg-gradient-to-r from-slate-50 to-slate-100 rounded-lg border border-slate-200"
          >
            <div className="flex items-start gap-2">
              <Badge className="bg-slate-600">Current</Badge>
              <p className="text-sm text-slate-700 flex-1">
                Executive presentation with data visualizations
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}