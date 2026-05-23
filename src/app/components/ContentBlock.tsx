import { useState, useRef, useEffect } from 'react';
import { ContentBlock } from '../contexts/DocumentContext';
import { useDocument } from '../contexts/DocumentContext';
import { useSource, SOURCE_MAP } from '../contexts/SourceContext';
import { useChat } from '../contexts/ChatContext';
import { TrendingUp, TrendingDown, Info, ExternalLink, Clock, Radio, StopCircle, Play, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import InteractiveChart, { ChartType } from './charts/InteractiveChart';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from './ui/tooltip';
import { Badge } from './ui/badge';
import { Button } from './ui/button';

interface ContentBlockProps {
  block: ContentBlock;
  onOpenChatPanel?: () => void;
}

// Hook to measure container width
function useContainerWidth(ref: React.RefObject<HTMLDivElement>) {
  const [width, setWidth] = useState(600);

  useEffect(() => {
    if (!ref.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setWidth(entry.contentRect.width);
      }
    });

    resizeObserver.observe(ref.current);
    return () => resizeObserver.disconnect();
  }, [ref]);

  return width;
}

export default function ContentBlockComponent({ block, onOpenChatPanel }: ContentBlockProps) {
  const { updateBlock } = useDocument();
  const { highlightedSource, setHighlightedSource, onSourceClick } = useSource();
  const { setSelectedBlock } = useChat();
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState('');
  const [isLive, setIsLive] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [isHovered, setIsHovered] = useState(false);
  const inputRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const isMountedRef = useRef(true);

  // Clean up interval and track mounted state
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  const handleEdit = () => {
    if (typeof block.content === 'string') {
      setEditValue(block.content);
    }
    setIsEditing(true);
  };

  const handleSave = () => {
    if (typeof block.content === 'string') {
      updateBlock(block.id, { 
        content: editValue,
        metadata: {
          ...block.metadata,
          lastUpdated: new Date(),
        }
      });
    }
    setIsEditing(false);
  };

  const handleLiveToggle = () => {
    setIsLive(!isLive);
    if (!isLive) {
      // Clear any existing interval
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      // Start live updates
      intervalRef.current = setInterval(() => {
        // Only update if component is still mounted
        if (isMountedRef.current) {
          setLastUpdate(new Date());
        }
        // Here you would fetch real data from your source
      }, 5000); // Update every 5 seconds (simulate 30s)
    } else {
      // Stop live updates
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
  };

  const handleChatWithBlock = () => {
    setSelectedBlock(block);
    if (onOpenChatPanel) {
      onOpenChatPanel();
    }
  };

  const renderChatButton = () => (
    <AnimatePresence>
      {isHovered && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.15 }}
          className="absolute top-3 right-3 z-20"
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="sm"
                variant="outline"
                onClick={handleChatWithBlock}
                className="h-8 px-3 gap-1.5 bg-white/95 hover:bg-slate-50 border-slate-300 text-slate-700 shadow-md hover:shadow-lg backdrop-blur-sm"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span className="text-xs font-medium">Chat</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Chat about this section</p>
            </TooltipContent>
          </Tooltip>
        </motion.div>
      )}
    </AnimatePresence>
  );

  const renderMetadata = () => {
    if (!block.metadata) return null;

    const sourceInfo = block.metadata.source ? SOURCE_MAP[block.metadata.source] : null;
    const sourceId = sourceInfo?.id;
    const isHighlighted = highlightedSource === sourceId;

    return (
      <div className="flex items-center gap-2 mt-3 text-xs">
        {block.metadata.source && sourceInfo && (
          <Tooltip>
            <TooltipTrigger asChild>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onSourceClick(block.metadata.source!);
                }}
                onMouseEnter={() => setHighlightedSource(sourceId)}
                onMouseLeave={() => setHighlightedSource(null)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full transition-all ${
                  isHighlighted 
                    ? 'ring-2 ring-slate-400 shadow-lg' 
                    : 'shadow-sm hover:shadow-md'
                } ${sourceInfo.color} text-white font-medium`}
              >
                <span className="w-4 h-4 rounded-full bg-white/30 flex items-center justify-center text-xs font-bold">
                  {sourceInfo.number}
                </span>
                <ExternalLink className="w-3 h-3" />
              </motion.button>
            </TooltipTrigger>
            <TooltipContent>
              <p className="font-medium">Source: {block.metadata.source}</p>
              <p className="text-xs text-slate-400">Click to view in Sources panel</p>
            </TooltipContent>
          </Tooltip>
        )}
      </div>
    );
  };

  return (
    <TooltipProvider>
      {(() => {
        switch (block.type) {
          case 'section':
            return (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className="bg-white backdrop-blur-sm rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-all relative"
              >
                {renderChatButton()}
                {block.title && (
                  <h2 className="text-2xl font-semibold text-slate-900 mb-4">
                    {block.title}
                  </h2>
                )}
                <p className="text-slate-700 leading-relaxed">
                  {block.content as string}
                </p>
                {renderMetadata()}
              </motion.div>
            );

          case 'metric':
            const metric = block.content as { label: string; value: string; trend: string; trendDirection: 'up' | 'down' };
            return (
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                whileHover={{ scale: 1.02 }}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className={`bg-white rounded-2xl p-6 shadow-sm border-2 transition-all relative overflow-hidden ${ 
                  isLive ? 'border-slate-400 ring-4 ring-slate-200/50' : 'border-slate-200'
                } hover:shadow-md`}
              >
                {/* Chat button */}
                {!isLive && renderChatButton()}
                
                {/* Live feed controls */}
                <div className="absolute top-3 right-3 flex items-center gap-2">
                  <AnimatePresence>
                    {isLive && (
                      <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-700 rounded-full text-xs font-semibold shadow-sm"
                      >
                        <motion.div
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ repeat: Infinity, duration: 2 }}
                        >
                          <Radio className="w-3 h-3" />
                        </motion.div>
                        <span>Updates every 30s</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        size="sm"
                        variant={isLive ? "destructive" : "outline"}
                        onClick={handleLiveToggle}
                        className={`h-8 px-3 gap-1.5 ${!isLive && 'bg-white hover:bg-slate-50 border-slate-300 text-slate-700'}`}
                      >
                        {isLive ? (
                          <>
                            <StopCircle className="w-3.5 h-3.5" />
                            <span className="text-xs">Stop Live</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            <span className="text-xs">Start Live</span>
                          </>
                        )}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{isLive ? 'Stop live data feed' : 'Start live data feed from source'}</p>
                    </TooltipContent>
                  </Tooltip>
                </div>

                {block.title && (
                  <h3 className="text-lg font-semibold text-slate-900 mb-4 pr-64">
                    {block.title}
                  </h3>
                )}
                <div className="flex items-start justify-between mt-8 relative z-10">
                  <div>
                    <p className="text-sm text-slate-600 mb-2 font-medium">{metric.label}</p>
                    <motion.p 
                      key={lastUpdate.toISOString()}
                      initial={isLive ? { scale: 1.05, color: '#10b981' } : {}}
                      animate={{ scale: 1, color: '#0f172a' }}
                      transition={{ duration: 0.3 }}
                      className="text-5xl font-bold mb-2 text-slate-900"
                    >
                      {metric.value}
                    </motion.p>
                    <div className="flex items-center gap-1">
                      {metric.trendDirection === 'up' ? (
                        <TrendingUp className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-rose-600" />
                      )}
                      <span className={`text-sm font-semibold ${
                        metric.trendDirection === 'up' ? 'text-emerald-600' : 'text-rose-600'
                      }`}>
                        {metric.trend}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );

          case 'insight':
            return (
              <motion.div
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className="bg-slate-50 rounded-xl p-5 shadow-sm border-l-4 border-slate-400 hover:shadow-md transition-all relative"
              >
                {renderChatButton()}
                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-9 h-9 rounded-full bg-slate-400 flex items-center justify-center shadow-sm">
                    <Info className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-slate-700 leading-relaxed font-medium">
                      {block.content as string}
                    </p>
                  </div>
                </div>
              </motion.div>
            );

          case 'list':
            const items = block.content as string[];
            return (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className="bg-white backdrop-blur-sm rounded-xl p-5 shadow-sm border border-slate-200 hover:shadow-md transition-all relative"
              >
                {renderChatButton()}
                <ul className="space-y-3">
                  {items.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3 group">
                      <div className="w-7 h-7 rounded-full bg-slate-500 flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm group-hover:scale-110 transition-transform">
                        <span className="text-xs font-bold text-white">{idx + 1}</span>
                      </div>
                      <span className="text-slate-700 leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            );

          case 'chart':
            const chartData = block.content as { type: ChartType; data: Array<{ label: string; value: number }> };
            
            // Sample data if not provided
            const sampleData = [
              { label: 'Jan', value: 45 },
              { label: 'Feb', value: 62 },
              { label: 'Mar', value: 58 },
              { label: 'Apr', value: 78 },
              { label: 'May', value: 85 },
              { label: 'Jun', value: 92 },
            ];

            const chartType = chartData?.type || 'line';
            const data = chartData?.data || sampleData;
            
            return (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className={`bg-white rounded-xl p-6 shadow-sm border-2 transition-all relative overflow-hidden ${ 
                  isLive ? 'border-slate-400 ring-4 ring-slate-200/50' : 'border-slate-200'
                } hover:shadow-md`}
              >
                {/* Chat button */}
                {!isLive && renderChatButton()}
                
                {/* Live feed controls */}
                <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
                  <AnimatePresence>
                    {isLive && (
                      <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-700 rounded-full text-xs font-semibold shadow-sm"
                      >
                        <motion.div
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ repeat: Infinity, duration: 2 }}
                        >
                          <Radio className="w-3 h-3" />
                        </motion.div>
                        <span>Updates every 30s from market feed</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          size="sm"
                          variant={isLive ? "destructive" : "outline"}
                          onClick={handleLiveToggle}
                          className={`h-8 px-3 gap-1.5 ${!isLive && 'bg-white hover:bg-slate-50 border-slate-300 text-slate-700'}`}
                        >
                          {isLive ? (
                            <>
                              <StopCircle className="w-3.5 h-3.5" />
                              <span className="text-xs">Stop Live</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5" />
                              <span className="text-xs">Start Live</span>
                            </>
                          )}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{isLive ? 'Stop live data feed' : 'Start live data feed from source'}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>

                {block.title && (
                  <h3 className="text-lg font-semibold text-slate-900 mb-4 pr-64">
                    {block.title}
                  </h3>
                )}
                <motion.div
                  key={lastUpdate.toISOString()}
                  initial={isLive ? { opacity: 0.7 } : {}}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5 }}
                  className="relative z-10 w-full"
                  ref={chartContainerRef}
                >
                  <InteractiveChart 
                    type={chartType}
                    data={data}
                    height={220}
                  />
                </motion.div>
                {renderMetadata()}
              </motion.div>
            );

          case 'image':
            const imageData = block.content as { url: string; alt: string };
            return (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className="bg-gradient-to-br from-white to-slate-50 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-slate-200 hover:shadow-xl transition-all overflow-hidden relative"
              >
                {renderChatButton()}
                <img 
                  src={imageData.url} 
                  alt={imageData.alt}
                  className="w-full h-auto rounded-lg shadow-md"
                />
              </motion.div>
            );

          case 'video':
            const videoData = block.content as { url: string; title: string };
            return (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className="bg-gradient-to-br from-white to-slate-50 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-slate-200 hover:shadow-xl transition-all relative"
              >
                {renderChatButton()}
                <div className="aspect-video bg-gradient-to-br from-slate-900 to-slate-800 rounded-lg flex items-center justify-center shadow-inner">
                  <p className="text-slate-300 font-medium">Video: {videoData.title}</p>
                </div>
              </motion.div>
            );

          case 'infographic':
            const infographicData = block.content as { url: string; alt: string };
            return (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-6 shadow-lg border border-amber-200/50 hover:shadow-xl transition-all relative"
              >
                {renderChatButton()}
                <img 
                  src={infographicData.url} 
                  alt={infographicData.alt}
                  className="w-full h-auto rounded-lg shadow-md"
                />
              </motion.div>
            );

          case 'dashboard':
            const dashboardData = block.content as {
              charts: Array<{
                id: string;
                title: string;
                type: ChartType;
                data: Array<{ label: string; value: number }>;
              }>;
            };

            return (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className="bg-gradient-to-br from-white via-white to-slate-50/50 backdrop-blur-sm rounded-2xl p-6 shadow-2xl border border-slate-200/50 hover:shadow-3xl transition-all relative"
              >
                {renderChatButton()}
                {block.title && (
                  <h2 className="text-2xl font-semibold bg-gradient-to-r from-slate-800 to-indigo-800 bg-clip-text text-transparent mb-6">
                    {block.title}
                  </h2>
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {dashboardData.charts.map((chart) => (
                    <DashboardChart
                      key={chart.id}
                      chart={chart}
                      blockId={block.id}
                    />
                  ))}
                </div>
                {renderMetadata()}
              </motion.div>
            );

          default:
            return null;
        }
      })()}
    </TooltipProvider>
  );
}

// Separate component for individual dashboard charts with independent live controls
function DashboardChart({ 
  chart, 
  blockId 
}: { 
  chart: { id: string; title: string; type: ChartType; data: Array<{ label: string; value: number }> };
  blockId: string;
}) {
  const [isLive, setIsLive] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [chartData, setChartData] = useState(chart.data);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    // Clean up interval on unmount
    return () => {
      isMountedRef.current = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, []);

  const handleLiveToggle = () => {
    console.log('Toggle clicked, current isLive:', isLive);
    setIsLive(!isLive);
    if (!isLive) {
      // Clear any existing interval
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      // Start live updates
      intervalRef.current = setInterval(() => {
        // Only update if component is still mounted
        if (!isMountedRef.current) return;
        // Simulate live data updates
        setChartData(prev => prev.map(item => ({
          ...item,
          value: Math.max(0, item.value + (Math.random() - 0.5) * 20)
        })));
        setLastUpdate(new Date());
      }, 5000); // Update every 5 seconds (simulate 30s)
    } else {
      // Stop live updates
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
  };

  return (
    <TooltipProvider>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`bg-white rounded-xl p-4 border-2 transition-all relative overflow-hidden shadow-sm hover:shadow-md ${ 
          isLive ? 'border-slate-400 ring-2 ring-slate-200/50' : 'border-slate-200'
        }`}
      >
        {/* Live feed controls */}
        <div className="absolute top-3 right-3 flex items-center gap-2 z-50">
          <AnimatePresence>
            {isLive && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                className="flex items-center gap-1.5 px-2 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-semibold shadow-sm"
              >
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                >
                  <Radio className="w-3 h-3" />
                </motion.div>
                <span>Live</span>
              </motion.div>
            )}
          </AnimatePresence>
          
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="sm"
                variant={isLive ? "destructive" : "outline"}
                onClick={(e) => {
                  e.stopPropagation();
                  handleLiveToggle();
                }}
                className={`h-7 px-2 gap-1 ${!isLive && 'bg-white hover:bg-slate-50 border-slate-300 text-slate-700'}`}
              >
                {isLive ? (
                  <StopCircle className="w-3 h-3" />
                ) : (
                  <Play className="w-3 h-3" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{isLive ? 'Stop live feed' : 'Start live feed'}</p>
            </TooltipContent>
          </Tooltip>
        </div>

        <h3 className="text-sm font-semibold text-slate-900 mb-3 pr-24 leading-tight relative z-10">
          {chart.title}
        </h3>

        <div className="relative z-10 w-full">
          <InteractiveChart
            type={chart.type}
            data={chartData}
            height={240}
          />
        </div>
      </motion.div>
    </TooltipProvider>
  );
}