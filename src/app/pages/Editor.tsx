import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import EditorHeader from '../components/EditorHeader';
import DocumentCanvas from '../components/DocumentCanvas';
import SidePanel from '../components/SidePanel';
import KeyboardShortcuts from '../components/KeyboardShortcuts';
import LiveUpdateIndicator from '../components/LiveUpdateIndicator';
import GuidedTour from '../components/GuidedTour';
import { useChat } from '../contexts/ChatContext';

interface EditorProps {
  sidePanelView: 'provenance' | 'quality' | 'sources' | 'analytics' | 'chat' | null;
  onPanelChange: (view: 'provenance' | 'quality' | 'sources' | 'analytics' | 'chat' | null) => void;
}

export default function Editor({ sidePanelView, onPanelChange }: EditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { setSelectedBlock } = useChat();
  // Calculate panel width based on container
  const [panelWidth, setPanelWidth] = useState(450);
  const [isDragging, setIsDragging] = useState(false);
  
  // Update panel width based on container size
  useEffect(() => {
    let mounted = true;
    
    const updatePanelWidth = () => {
      if (containerRef.current && mounted) {
        const containerWidth = containerRef.current.offsetWidth;
        setPanelWidth(Math.min(450, Math.floor(containerWidth * 0.4))); // Max 450px or 40% of container
      }
    };
    
    updatePanelWidth();
    window.addEventListener('resize', updatePanelWidth);
    
    return () => {
      mounted = false;
      window.removeEventListener('resize', updatePanelWidth);
    };
  }, []);
  
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  // Effect to handle dragging
  useEffect(() => {
    if (!isDragging || !containerRef.current) return;

    let mounted = true;
    const container = containerRef.current;
    const containerRect = container.getBoundingClientRect();

    const handleMouseMove = (e: MouseEvent) => {
      if (!mounted) return;
      const newWidth = containerRect.right - e.clientX;
      // Constrain width between 350px and 60% of container
      const maxWidth = Math.floor(containerRect.width * 0.6);
      const constrainedWidth = Math.min(Math.max(newWidth, 350), maxWidth);
      setPanelWidth(constrainedWidth);
    };

    const handleMouseUp = () => {
      if (!mounted) return;
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    return () => {
      mounted = false;
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isDragging]);

  return (
    <>
      <KeyboardShortcuts />
      <LiveUpdateIndicator />
      <GuidedTour />
      
      <div className="h-full w-full flex flex-col bg-white relative overflow-hidden" ref={containerRef}>
        <EditorHeader 
          onOpenPanel={onPanelChange}
          activePanelView={sidePanelView}
        />
        
        <div className="flex-1 relative overflow-hidden min-h-0">
          {/* Main editing area - full width */}
          <div className="absolute inset-0 flex flex-col overflow-hidden">
            <DocumentCanvas 
              onOpenPanel={onPanelChange}
              activePanelView={sidePanelView}
              onBlockSelect={(block) => {
                // When a block is selected, you could add functionality here
                console.log('Block selected:', block);
              }}
              selectedBlockId={sidePanelView ? null : undefined}
            />
          </div>

          {/* Right Side Panel - Overlay */}
          <AnimatePresence>
            {sidePanelView && (
              <>
                {/* Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="absolute inset-0 bg-slate-900/10 z-40"
                  onClick={() => {
                    onPanelChange(null);
                    // Clear selected block when closing chat panel
                    if (sidePanelView === 'chat') {
                      setSelectedBlock(null);
                    }
                  }}
                />
                
                {/* Draggable divider */}
                <motion.div
                  initial={{ x: panelWidth }}
                  animate={{ x: 0 }}
                  exit={{ x: panelWidth }}
                  transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                  onMouseDown={handleMouseDown}
                  className="absolute top-0 bottom-0 w-1 bg-slate-200 hover:bg-slate-400 cursor-col-resize transition-colors z-50 group"
                  style={{ right: panelWidth }}
                >
                  <div className="absolute inset-y-0 -left-2 -right-2" />
                </motion.div>
                
                <motion.div
                  initial={{ x: panelWidth }}
                  animate={{ x: 0 }}
                  exit={{ x: panelWidth }}
                  transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                  className="absolute top-0 right-0 bottom-0 z-50"
                  style={{ width: panelWidth }}
                >
                  <SidePanel 
                    view={sidePanelView} 
                    onClose={() => {
                      onPanelChange(null);
                      // Clear selected block when closing chat panel
                      if (sidePanelView === 'chat') {
                        setSelectedBlock(null);
                      }
                    }}
                    width={panelWidth}
                  />
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}