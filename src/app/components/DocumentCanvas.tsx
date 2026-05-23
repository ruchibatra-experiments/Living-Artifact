import { useState, useRef } from 'react';
import { Plus, GripVertical, Trash2, Copy, MoreVertical, Sparkles, MoreHorizontal, MessageSquare, FileText, Presentation, FileImage, FileType, Sliders, List, BarChart3, Image, Video, Lightbulb, AlignLeft, LayoutGrid, Columns, LayoutList, LayoutDashboard } from 'lucide-react';
import { Button } from './ui/button';
import { useDocument } from '../contexts/DocumentContext';
import ContentBlockComponent from './ContentBlock';
import PersonalizationControls from './PersonalizationControls';
import InsertBlockButton from './InsertBlockButton';
import { motion } from 'motion/react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from './ui/dropdown-menu';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import type { Identifier } from 'dnd-core';
import { toast } from 'sonner';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from './ui/tooltip';

// Define layout type
type LayoutMode = 'traditional' | 'kanban' | 'masonry';

interface DocumentCanvasProps {
  onSwitchToChat?: () => void;
  onOpenPanel?: (view: 'provenance' | 'quality' | 'sources' | 'analytics' | 'chat' | null) => void;
  activePanelView?: string | null;
  onBlockSelect?: (block: any) => void;
  selectedBlockId?: string | null;
}

interface DraggableBlockProps {
  block: any;
  index: number;
  moveBlock: (dragIndex: number, hoverIndex: number) => void;
  selectedBlockId: string | null;
  setSelectedBlockId: (id: string | null) => void;
  onInsertAfter: (index: number) => void;
  onDelete: (blockId: string) => void;
  dataTour?: string;
  onBlockClick?: (block: any) => void;
  onOpenChatPanel?: () => void;
}

const BLOCK_TYPE = 'CONTENT_BLOCK';

function DraggableBlock({ block, index, moveBlock, selectedBlockId, setSelectedBlockId, onInsertAfter, onDelete, dataTour, onBlockClick, onOpenChatPanel }: DraggableBlockProps) {
  const ref = useRef<HTMLDivElement>(null);

  const [{ handlerId }, drop] = useDrop<
    { index: number; id: string },
    void,
    { handlerId: Identifier | null }
  >({
    accept: BLOCK_TYPE,
    collect(monitor) {
      return {
        handlerId: monitor.getHandlerId(),
      };
    },
    hover(item, monitor) {
      if (!ref.current) {
        return;
      }
      const dragIndex = item.index;
      const hoverIndex = index;

      if (dragIndex === hoverIndex) {
        return;
      }

      const hoverBoundingRect = ref.current?.getBoundingClientRect();
      const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
      const clientOffset = monitor.getClientOffset();
      const hoverClientY = clientOffset!.y - hoverBoundingRect.top;

      if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
        return;
      }

      if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
        return;
      }

      moveBlock(dragIndex, hoverIndex);
      item.index = hoverIndex;
    },
  });

  const [{ isDragging }, drag, preview] = useDrag({
    type: BLOCK_TYPE,
    item: () => {
      return { id: block.id, index };
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  preview(drop(ref));

  return (
    <motion.div
      ref={ref}
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`group relative ${selectedBlockId === block.id ? 'ring-2 ring-slate-400 rounded-lg' : ''}`}
      onClick={() => {
        setSelectedBlockId(block.id);
        if (onBlockClick) onBlockClick(block);
      }}
      data-handler-id={handlerId}
      style={{ opacity: isDragging ? 0.5 : 1 }}
    >
      {/* Block controls */}
      <div className="absolute -left-12 top-0 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1">
        <button 
          ref={drag}
          className="w-8 h-8 rounded bg-white border border-slate-200 shadow-sm hover:bg-slate-50 flex items-center justify-center cursor-grab active:cursor-grabbing"
        >
          <GripVertical className="w-4 h-4 text-slate-400" />
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="w-8 h-8 p-0 rounded bg-white border border-slate-200 shadow-sm hover:bg-slate-50"
            >
              <MoreVertical className="w-4 h-4 text-slate-400" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>
              <Copy className="w-4 h-4 mr-2" />
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <FileText className="w-4 h-4 mr-2" />
                Transform Into
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); toast.success('Transforming to Section...'); }}>
                  <AlignLeft className="w-4 h-4 mr-2" />
                  Section
                </DropdownMenuItem>
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); toast.success('Transforming to Metric Card...'); }}>
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Metric Card
                </DropdownMenuItem>
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); toast.success('Transforming to Chart...'); }}>
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Chart
                </DropdownMenuItem>
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); toast.success('Transforming to Insight...'); }}>
                  <Lightbulb className="w-4 h-4 mr-2" />
                  Insight
                </DropdownMenuItem>
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); toast.success('Transforming to List...'); }}>
                  <List className="w-4 h-4 mr-2" />
                  List
                </DropdownMenuItem>
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); toast.success('Transforming to Image...'); }}>
                  <Image className="w-4 h-4 mr-2" />
                  Image
                </DropdownMenuItem>
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); toast.success('Transforming to Video...'); }}>
                  <Video className="w-4 h-4 mr-2" />
                  Video
                </DropdownMenuItem>
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); toast.success('Transforming to Infographic...'); }}>
                  <FileImage className="w-4 h-4 mr-2" />
                  Infographic
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-red-600" onClick={(e) => { e.stopPropagation(); onDelete(block.id); }}>
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <ContentBlockComponent block={block} onOpenChatPanel={onOpenChatPanel} />
    </motion.div>
  );
}

export default function DocumentCanvas({ onSwitchToChat, onOpenPanel, activePanelView, onBlockSelect, selectedBlockId: externalSelectedBlockId }: DocumentCanvasProps) {
  const { document, addBlock, updateTitle, reorderBlocks, insertBlock, deleteBlock, updatePersonalization } = useDocument();
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('traditional');
  const [internalSelectedBlockId, setInternalSelectedBlockId] = useState<string | null>(null);
  
  // Use external selectedBlockId if provided, otherwise use internal state
  const selectedBlockId = externalSelectedBlockId !== undefined ? externalSelectedBlockId : internalSelectedBlockId;
  const setSelectedBlockId = (id: string | null) => {
    setInternalSelectedBlockId(id);
  };

  const handleAddBlock = (type: 'section' | 'metric' | 'chart' | 'insight' | 'list' | 'image' | 'video' | 'infographic', afterIndex?: number) => {
    const newBlockContent: Record<string, any> = {
      section: { title: 'New Section', content: 'Start writing...' },
      metric: { label: 'New Metric', value: '0', trend: '+0%', trendDirection: 'up' },
      chart: { 
        type: 'line', 
        data: [
          { label: 'Jan', value: 45 },
          { label: 'Feb', value: 62 },
          { label: 'Mar', value: 58 },
          { label: 'Apr', value: 78 },
          { label: 'May', value: 85 },
          { label: 'Jun', value: 92 },
        ]
      },
      insight: 'Key insight or finding...',
      list: ['Item 1', 'Item 2', 'Item 3'],
      image: { url: 'https://via.placeholder.com/300', alt: 'Placeholder Image' },
      video: { url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', title: 'Placeholder Video' },
      infographic: { url: 'https://via.placeholder.com/300', alt: 'Placeholder Infographic' },
    };

    const blockData = type === 'section' 
      ? {
          type,
          title: 'New Section',
          content: 'Start writing...',
          metadata: { lastUpdated: new Date() }
        }
      : type === 'chart'
      ? {
          type,
          title: 'New Chart',
          content: newBlockContent[type],
          metadata: { lastUpdated: new Date() }
        }
      : {
          type,
          content: newBlockContent[type],
          metadata: { lastUpdated: new Date() }
        };

    if (afterIndex !== undefined) {
      insertBlock(blockData, afterIndex);
    } else {
      addBlock(blockData);
    }
  };

  const moveBlock = (dragIndex: number, hoverIndex: number) => {
    reorderBlocks(dragIndex, hoverIndex);
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="flex flex-col min-h-full">
        {/* Toolbar */}
        <div className="px-6 py-3 border-b border-slate-200 bg-white/80 backdrop-blur-md flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2" data-tour="view-mode">
            <PersonalizationControls />

            {/* Layout Mode Switcher */}
            <TooltipProvider>
              <div className="flex items-center bg-white rounded-lg border border-slate-200 p-1 shadow-sm">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant={layoutMode === 'traditional' ? 'secondary' : 'ghost'}
                      size="sm"
                      className="h-8 px-2"
                      onClick={() => {
                        setLayoutMode('traditional');
                        toast.success('Switched to Traditional layout');
                      }}
                    >
                      <LayoutList className="w-4 h-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Traditional Layout</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant={layoutMode === 'kanban' ? 'secondary' : 'ghost'}
                      size="sm"
                      className="h-8 px-2"
                      onClick={() => {
                        setLayoutMode('kanban');
                        toast.success('Switched to Kanban layout');
                      }}
                    >
                      <Columns className="w-4 h-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Kanban Layout</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant={layoutMode === 'masonry' ? 'secondary' : 'ghost'}
                      size="sm"
                      className="h-8 px-2"
                      onClick={() => {
                        setLayoutMode('masonry');
                        toast.success('Switched to Masonry layout');
                      }}
                    >
                      <LayoutDashboard className="w-4 h-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Masonry Layout</TooltipContent>
                </Tooltip>
              </div>
            </TooltipProvider>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <FileText className="w-4 h-4" />
                  Transform into
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuLabel>Export Format</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => toast.success('Transforming to PowerPoint...')}>
                  <Presentation className="w-4 h-4 mr-2" />
                  <div className="flex flex-col">
                    <span className="font-medium">PowerPoint</span>
                    <span className="text-xs text-slate-500">Export as presentation</span>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => toast.success('Transforming to Word document...')}>
                  <FileType className="w-4 h-4 mr-2" />
                  <div className="flex flex-col">
                    <span className="font-medium">Word Document</span>
                    <span className="text-xs text-slate-500">Export as .docx</span>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => toast.success('Transforming to One Pager...')}>
                  <FileText className="w-4 h-4 mr-2" />
                  <div className="flex flex-col">
                    <span className="font-medium">One Pager</span>
                    <span className="text-xs text-slate-500">Condensed summary</span>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => toast.success('Transforming to Infographic...')}>
                  <FileImage className="w-4 h-4 mr-2" />
                  <div className="flex flex-col">
                    <span className="font-medium">Infographic</span>
                    <span className="text-xs text-slate-500">Visual data story</span>
                  </div>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Quick Settings */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <Sliders className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Quick Presets</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => {
                    updatePersonalization({ viewMode: 'visual', detailLevel: 'summary' });
                    toast.success('Applied Executive View preset');
                  }}
                >
                  <div className="flex flex-col gap-1">
                    <span className="font-medium">Executive View</span>
                    <span className="text-xs text-slate-500">Visual + Summary</span>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => {
                    updatePersonalization({ viewMode: 'text', detailLevel: 'detailed' });
                    toast.success('Applied Analyst View preset');
                  }}
                >
                  <div className="flex flex-col gap-1">
                    <span className="font-medium">Analyst View</span>
                    <span className="text-xs text-slate-500">Text + Detailed</span>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => {
                    updatePersonalization({ viewMode: 'balanced', detailLevel: 'detailed' });
                    toast.success('Applied Standard View preset');
                  }}
                >
                  <div className="flex flex-col gap-1">
                    <span className="font-medium">Standard View</span>
                    <span className="text-xs text-slate-500">Balanced + Detailed</span>
                  </div>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {onOpenPanel && (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>

        {/* Document canvas */}
        <div className="flex-1 overflow-y-auto">
          <div className={layoutMode === 'kanban' ? 'w-full px-6 py-8' : 'max-w-5xl mx-auto px-16 py-8'}>
            {/* Document title */}
            <div className="mb-8" data-tour="document-title">
              {isEditingTitle ? (
                <input
                  type="text"
                  value={document.title}
                  onChange={(e) => updateTitle(e.target.value)}
                  onBlur={() => setIsEditingTitle(false)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') setIsEditingTitle(false);
                  }}
                  autoFocus
                  className="w-full text-4xl font-bold bg-transparent border-none outline-none focus:ring-0"
                />
              ) : (
                <h1
                  className="text-4xl font-bold cursor-pointer hover:text-slate-600 transition-colors"
                  onClick={() => setIsEditingTitle(true)}
                >
                  {document.title}
                </h1>
              )}
              <p className="text-slate-500 mt-2">
                Feb 2026 update
              </p>
            </div>

            {/* Content blocks */}
            <div className={
              layoutMode === 'kanban' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6' :
              layoutMode === 'masonry' ? 'columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6' :
              'space-y-0' // traditional
            } data-tour="document-canvas">
              {layoutMode === 'kanban' ? (
                // Kanban layout - group by type
                <>
                  {['section', 'metric', 'chart', 'insight'].map(blockType => {
                    const blocksOfType = document.blocks.filter(b => b.type === blockType);
                    if (blocksOfType.length === 0) return null;
                    
                    return (
                      <div key={blockType} className="flex flex-col min-w-0">
                        <div className="bg-slate-50 rounded-xl p-4 shadow-sm border border-slate-200 mb-4">
                          <h3 className="font-semibold text-slate-700 capitalize mb-2">{blockType}s</h3>
                          <p className="text-xs text-slate-500">{blocksOfType.length} items</p>
                        </div>
                        <div className="space-y-4">
                          {blocksOfType.map((block, idx) => (
                            <DraggableBlock
                              key={block.id}
                              block={block}
                              index={document.blocks.indexOf(block)}
                              moveBlock={moveBlock}
                              selectedBlockId={selectedBlockId}
                              setSelectedBlockId={() => {}}
                              onInsertAfter={() => insertBlock(document.blocks.indexOf(block) + 1)}
                              onDelete={() => deleteBlock(block.id)}
                              onBlockClick={onBlockSelect}
                              onOpenChatPanel={() => onOpenPanel && onOpenPanel('chat')}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </>
              ) : layoutMode === 'masonry' ? (
                // Masonry layout - render all blocks
                document.blocks.map((block, index) => (
                  <div key={block.id} className={layoutMode === 'masonry' ? 'break-inside-avoid mb-6' : ''}>
                    <DraggableBlock
                      block={block}
                      index={index}
                      moveBlock={moveBlock}
                      selectedBlockId={selectedBlockId}
                      setSelectedBlockId={() => {}}
                      onInsertAfter={() => insertBlock(index + 1)}
                      onDelete={() => deleteBlock(block.id)}
                      onBlockClick={onBlockSelect}
                      onOpenChatPanel={() => onOpenPanel && onOpenPanel('chat')}
                    />
                  </div>
                ))
              ) : (
                // Traditional layout - existing logic
                document.blocks.map((block, index) => {
                  // Check if this is part of a metric group
                  const isMetric = block.type === 'metric';
                  const isFirstInMetricGroup = isMetric && (index === 0 || document.blocks[index - 1].type !== 'metric');
                  const isLastInMetricGroup = isMetric && (index === document.blocks.length - 1 || document.blocks[index + 1].type !== 'metric');
                  
                  // For metrics, only render the group start
                  if (isMetric && !isFirstInMetricGroup) {
                    return null;
                  }
                  
                  // Add data-tour attributes to first text block and first chart
                  const dataTourAttr = 
                    block.id === 'block-1' ? 'content-block-text' : 
                    block.id === 'block-22' ? 'content-block-chart' : 
                    undefined;
                  
                  // Collect all consecutive metrics
                  const metricGroup: any[] = [];
                  if (isMetric) {
                    let i = index;
                    while (i < document.blocks.length && document.blocks[i].type === 'metric') {
                      metricGroup.push({ block: document.blocks[i], index: i });
                      i++;
                    }
                  }
                  
                  return (
                    <div key={block.id} data-tour={dataTourAttr}>
                      {index > 0 && (
                        <InsertBlockButton onInsert={(type) => handleAddBlock(type, index - 1)} />
                      )}
                      
                      {isMetric && metricGroup.length > 0 ? (
                        // Render metrics horizontally
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                          {metricGroup.map(({ block: metricBlock, index: metricIndex }) => (
                            <DraggableBlock
                              key={metricBlock.id}
                              block={metricBlock}
                              index={metricIndex}
                              moveBlock={moveBlock}
                              selectedBlockId={selectedBlockId}
                              setSelectedBlockId={() => {}}
                              onInsertAfter={() => insertBlock(metricIndex + 1)}
                              onDelete={() => deleteBlock(metricBlock.id)}
                              onBlockClick={onBlockSelect}
                              onOpenChatPanel={() => onOpenPanel && onOpenPanel('chat')}
                            />
                          ))}
                        </div>
                      ) : (
                        // Render other blocks normally
                        <DraggableBlock
                          block={block}
                          index={index}
                          moveBlock={moveBlock}
                          selectedBlockId={selectedBlockId}
                          setSelectedBlockId={() => {}}
                          onInsertAfter={() => insertBlock(index + 1)}
                          onDelete={() => deleteBlock(block.id)}
                          dataTour={dataTourAttr}
                          onBlockClick={onBlockSelect}
                          onOpenChatPanel={() => onOpenPanel && onOpenPanel('chat')}
                        />
                      )}
                    </div>
                  );
                })
              )}
              {document.blocks.length > 0 && (
                <InsertBlockButton onInsert={(type) => handleAddBlock(type, document.blocks.length - 1)} />
              )}
            </div>

            {/* Empty state */}
            {document.blocks.length === 0 && (
              <div className="text-center py-12">
                <p className="text-slate-400 mb-4">Your document is empty. Start adding blocks to begin.</p>
                <Button onClick={() => handleAddBlock('section')} className="gap-2">
                  <Plus className="w-4 h-4" />
                  Add your first block
                </Button>
              </div>
            )}

            {/* Add Block button at bottom */}
            {document.blocks.length > 0 && (
              <div className="mt-8 pb-8">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="lg" className="gap-2 w-full">
                      <Plus className="w-5 h-5" />
                      Add Block
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="center" className="w-56">
                    <DropdownMenuItem onClick={() => handleAddBlock('section')}>
                      Section
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleAddBlock('metric')}>
                      Metric Card
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleAddBlock('insight')}>
                      Insight
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleAddBlock('list')}>
                      List
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleAddBlock('chart')}>
                      Chart
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleAddBlock('image')}>
                      Image
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleAddBlock('video')}>
                      Video
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleAddBlock('infographic')}>
                      Infographic
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
          </div>
        </div>
      </div>
    </DndProvider>
  );
}