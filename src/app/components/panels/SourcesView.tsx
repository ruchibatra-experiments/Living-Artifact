import { useDocument } from '../../contexts/DocumentContext';
import { useSource, SOURCE_MAP } from '../../contexts/SourceContext';
import { ExternalLink, Database, FileText, Users, TrendingUp, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';
import { useMemo } from 'react';

interface Source {
  id: string;
  name: string;
  type: 'database' | 'document' | 'api' | 'manual';
  usageCount: number;
  lastSync: Date;
  confidence: number;
  url?: string;
  color: string;
  number: number;
}

export default function SourcesView() {
  const { document } = useDocument();
  const { highlightedSource, setHighlightedSource } = useSource();

  // Dynamically generate sources from document blocks
  const sources = useMemo(() => {
    const sourceMap = new Map<string, Source>();
    
    document.blocks.forEach((block) => {
      if (block.metadata?.source) {
        const sourceName = block.metadata.source;
        const sourceInfo = SOURCE_MAP[sourceName];
        
        if (sourceInfo) {
          if (sourceMap.has(sourceName)) {
            const existing = sourceMap.get(sourceName)!;
            existing.usageCount += 1;
            // Update last sync if this block is newer
            if (block.metadata.lastUpdated && block.metadata.lastUpdated > existing.lastSync) {
              existing.lastSync = block.metadata.lastUpdated;
            }
            // Update confidence to average
            if (block.metadata.confidence) {
              existing.confidence = (existing.confidence + block.metadata.confidence) / 2;
            }
          } else {
            // Determine type based on source name
            let type: Source['type'] = 'document';
            let url: string | undefined;
            
            if (sourceName.includes('Dashboard') || sourceName.includes('Analytics')) {
              type = 'database';
              url = 'https://analytics.company.com';
            } else if (sourceName.includes('Survey') || sourceName.includes('Study') || sourceName.includes('Program')) {
              type = 'manual';
            } else if (sourceName.includes('API') || sourceName.includes('Feed')) {
              type = 'api';
            }
            
            sourceMap.set(sourceName, {
              id: sourceInfo.id,
              name: sourceName,
              type,
              usageCount: 1,
              lastSync: block.metadata.lastUpdated || new Date(),
              confidence: block.metadata.confidence || 0.90,
              url,
              color: sourceInfo.color,
              number: sourceInfo.number,
            });
          }
        }
      }
    });
    
    return Array.from(sourceMap.values()).sort((a, b) => b.usageCount - a.usageCount);
  }, [document.blocks]);

  // Count live sources (those updated in the last hour)
  const liveSourcesCount = useMemo(() => {
    const oneHourAgo = new Date(Date.now() - 3600000);
    return sources.filter(s => s.lastSync > oneHourAgo).length;
  }, [sources]);

  const getSourceIcon = (type: Source['type']) => {
    switch (type) {
      case 'database':
        return Database;
      case 'document':
        return FileText;
      case 'api':
        return TrendingUp;
      case 'manual':
        return Users;
    }
  };

  const getTypeColor = (type: Source['type']) => {
    switch (type) {
      case 'database':
        return 'bg-slate-100 text-slate-700';
      case 'document':
        return 'bg-slate-200 text-slate-800';
      case 'api':
        return 'bg-slate-300 text-slate-900';
      case 'manual':
        return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Source overview */}
      <div className="grid grid-cols-2 gap-3">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg p-4 border border-slate-200"
        >
          <p className="text-xs text-slate-700 mb-1">Total Sources</p>
          <p className="text-3xl font-bold text-slate-900">{sources.length}</p>
        </motion.div>
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-slate-100 to-slate-200 rounded-lg p-4 border border-slate-300"
        >
          <p className="text-xs text-slate-700 mb-1">Live Connections</p>
          <p className="text-3xl font-bold text-slate-900">{liveSourcesCount}</p>
        </motion.div>
      </div>

      {/* Source list */}
      <div>
        <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
          <ExternalLink className="w-4 h-4" />
          Active Sources
        </h3>
        <ScrollArea className="h-[400px]">
          <div className="space-y-3 pr-4 pb-2">
            {sources.map((source, idx) => {
              const Icon = getSourceIcon(source.type);
              const isHighlighted = highlightedSource === source.id;
              
              return (
                <motion.div
                  key={source.name}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ 
                    x: 0, 
                    opacity: 1,
                  }}
                  transition={{ delay: idx * 0.1 }}
                  onMouseEnter={() => setHighlightedSource(source.id)}
                  onMouseLeave={() => setHighlightedSource(null)}
                  className={`bg-white rounded-lg border p-4 transition-all cursor-pointer ${
                    isHighlighted 
                      ? 'border-slate-400 shadow-lg ring-2 ring-slate-200' 
                      : 'border-slate-200 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${source.color}`}>
                      <span className="text-white font-bold text-sm">{source.number}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h4 className="font-medium text-slate-800 text-sm">{source.name}</h4>
                        {source.url && (
                          <ExternalLink className="w-3 h-3 text-slate-400 flex-shrink-0" />
                        )}
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <Badge className={`text-xs ${getTypeColor(source.type)}`}>
                          {source.type}
                        </Badge>
                        <Badge variant="outline" className="text-xs bg-slate-50">
                          {source.usageCount} refs
                        </Badge>
                        <div className="flex items-center gap-1">
                          <CheckCircle className="w-3 h-3 text-slate-600" />
                          <span className="text-xs text-slate-600">
                            {Math.round(source.confidence * 100)}% conf.
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-500">
                        Last synced: {source.lastSync.toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </ScrollArea>
      </div>

      {/* Trust indicators */}
      <div>
        <h3 className="text-sm font-semibold text-slate-700 mb-3">Trust Indicators</h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-slate-600" />
              <span className="text-sm text-slate-700">All sources verified</span>
            </div>
            <Badge className="bg-slate-600 text-white">100%</Badge>
          </div>
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-slate-600" />
              <span className="text-sm text-slate-700">Real-time data feeds</span>
            </div>
            <Badge className="bg-slate-600 text-white">3 active</Badge>
          </div>
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-slate-600" />
              <span className="text-sm text-slate-700">Auto-refresh enabled</span>
            </div>
            <Badge className="bg-slate-600 text-white">Live</Badge>
          </div>
        </div>
      </div>
    </div>
  );
}