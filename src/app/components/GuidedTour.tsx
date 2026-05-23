import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';

interface TourStep {
  target: string; // CSS selector or element ID
  title: string;
  description: string;
  position: 'top' | 'bottom' | 'left' | 'right' | 'center';
  highlightOffset?: number;
}

const tourSteps: TourStep[] = [
  {
    target: '[data-tour="document-title"]',
    title: 'Document Title',
    description: 'Your document title with version control. Click to rename or access version history.',
    position: 'bottom',
  },
  {
    target: '[data-tour="header-actions"]',
    title: 'Panel Controls',
    description: 'Quick access to Document Provenance, Quality Metrics, Source Attribution, and Analytics panels.',
    position: 'bottom',
  },
  {
    target: '[data-tour="share-collaborate"]',
    title: 'Share & Collaborate',
    description: 'Invite team members to collaborate in real-time on your living artifacts.',
    position: 'bottom',
  },
  {
    target: '[data-tour="view-mode"]',
    title: 'View Mode Selector',
    description: 'Switch between different personalization modes: Structured, Visual, Narrative, or Technical.',
    position: 'bottom',
  },
  {
    target: '[data-tour="ask-copilot"]',
    title: 'AI Copilot',
    description: 'Open the AI chat interface to make high-level transformations using natural language.',
    position: 'bottom',
  },
  {
    target: '[data-tour="content-block-text"]',
    title: 'Text Content Block',
    description: 'Click any text block to edit inline. Hover over the left side to reveal drag, reorder, and transform controls.',
    position: 'bottom',
  },
  {
    target: '[data-tour="content-block-chart"]',
    title: 'Chart Content Block',
    description: 'Interactive chart blocks update in real-time. Use the hover controls to duplicate, transform, or delete.',
    position: 'bottom',
  },
];

export default function GuidedTour() {
  const [isActive, setIsActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [highlightRect, setHighlightRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    const hasSeenTour = localStorage.getItem('hasSeenTour');
    const hasSeenWelcome = localStorage.getItem('hasSeenWelcome');
    
    // Show tour after welcome modal is dismissed
    if (!hasSeenTour && hasSeenWelcome) {
      // Small delay to let the page render
      const timer = setTimeout(() => {
        setIsActive(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    if (!isActive) return;

    const updateHighlight = () => {
      const step = tourSteps[currentStep];
      const element = document.querySelector(step.target);
      
      console.log(`Step ${currentStep}: Looking for ${step.target}`, element);
      
      if (element) {
        // Scroll element into view if needed
        element.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'center',
          inline: 'center'
        });
        
        // Small delay to let scroll finish before getting rect
        setTimeout(() => {
          const rect = element.getBoundingClientRect();
          setHighlightRect(rect);
        }, 300);
      } else {
        // Element not found, but still show tooltip in center
        console.warn(`Tour element not found: ${step.target}`);
        setHighlightRect(null);
      }
    };

    updateHighlight();
    
    // Re-check after a delay in case element loads late
    const recheckTimer = setTimeout(updateHighlight, 500);
    
    window.addEventListener('resize', updateHighlight);
    window.addEventListener('scroll', updateHighlight, true); // Use capture for all scroll events

    return () => {
      clearTimeout(recheckTimer);
      window.removeEventListener('resize', updateHighlight);
      window.removeEventListener('scroll', updateHighlight, true);
    };
  }, [currentStep, isActive]);

  const handleNext = () => {
    if (currentStep < tourSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleClose = () => {
    setIsActive(false);
    localStorage.setItem('hasSeenTour', 'true');
  };

  const handleSkip = () => {
    handleClose();
  };

  if (!isActive) return null;

  const step = tourSteps[currentStep];
  const progress = ((currentStep + 1) / tourSteps.length) * 100;

  return (
    <AnimatePresence>
      {isActive && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-[9998]"
            style={{ pointerEvents: 'none' }}
          />

          {/* Highlight cutout */}
          {highlightRect && (
            <motion.div
              key={`highlight-${currentStep}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="fixed z-[9999] pointer-events-none"
              style={{
                left: highlightRect.left - 8,
                top: highlightRect.top - 8,
                width: highlightRect.width + 16,
                height: highlightRect.height + 16,
                boxShadow: '0 0 0 4px rgba(255, 255, 255, 0.9), 0 0 20px 8px rgba(255, 255, 255, 0.5), 0 0 0 9999px rgba(0, 0, 0, 0.4)',
                borderRadius: '8px',
              }}
            />
          )}

          {/* Tooltip */}
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed z-[10000] bg-white rounded-lg shadow-2xl border-2 border-slate-300 max-w-sm"
            style={getTooltipPosition(highlightRect, step.position)}
          >
            {/* Close button */}
            <button
              onClick={handleClose}
              className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="p-6">
              {/* Step indicator */}
              <div className="flex items-center gap-2 mb-3">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Step {currentStep + 1} of {tourSteps.length}
                </div>
              </div>

              {/* Title and description */}
              <h3 className="text-lg font-semibold text-slate-800 mb-2">
                {step.title}
              </h3>
              <p className="text-sm text-slate-600 mb-6">
                {step.description}
              </p>

              {/* Progress bar */}
              <div className="w-full h-1.5 bg-slate-200 rounded-full mb-4 overflow-hidden">
                <motion.div
                  className="h-full bg-slate-600 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>

              {/* Navigation */}
              <div className="flex items-center justify-between">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSkip}
                  className="text-slate-600"
                >
                  Skip Tour
                </Button>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePrev}
                    disabled={currentStep === 0}
                    className="gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Back
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleNext}
                    className="gap-1 bg-slate-700 hover:bg-slate-800"
                  >
                    {currentStep === tourSteps.length - 1 ? 'Finish' : 'Next'}
                    {currentStep < tourSteps.length - 1 && (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function getTooltipPosition(
  rect: DOMRect | null,
  position: 'top' | 'bottom' | 'left' | 'right' | 'center'
): React.CSSProperties {
  if (!rect || position === 'center') {
    return {
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
    };
  }

  const offset = 20;
  const padding = 20; // Padding from viewport edges
  const tooltipWidth = 384; // max-w-sm = 384px
  const tooltipHeight = 300; // Estimated height

  let style: React.CSSProperties = {};

  switch (position) {
    case 'bottom':
      const bottomTop = rect.bottom + offset;
      const bottomLeft = rect.left + rect.width / 2;
      
      // Check if tooltip would go off bottom of screen
      if (bottomTop + tooltipHeight > window.innerHeight - padding) {
        // Position above instead
        style = {
          bottom: window.innerHeight - rect.top + offset,
          left: Math.max(padding, Math.min(bottomLeft, window.innerWidth - tooltipWidth - padding)),
          transform: 'translateX(-50%)',
        };
      } else {
        style = {
          top: bottomTop,
          left: Math.max(padding, Math.min(bottomLeft, window.innerWidth - tooltipWidth - padding)),
          transform: 'translateX(-50%)',
        };
      }
      break;
      
    case 'top':
      const topBottom = window.innerHeight - rect.top + offset;
      const topLeft = rect.left + rect.width / 2;
      
      style = {
        bottom: topBottom,
        left: Math.max(padding, Math.min(topLeft, window.innerWidth - tooltipWidth - padding)),
        transform: 'translateX(-50%)',
      };
      break;
      
    case 'right':
      const rightLeft = rect.right + offset;
      const rightTop = rect.top + rect.height / 2;
      
      // Check if tooltip would go off right of screen
      if (rightLeft + tooltipWidth > window.innerWidth - padding) {
        // Position on left instead
        style = {
          top: Math.max(padding, Math.min(rightTop, window.innerHeight - tooltipHeight - padding)),
          right: window.innerWidth - rect.left + offset,
          transform: 'translateY(-50%)',
        };
      } else {
        style = {
          top: Math.max(padding, Math.min(rightTop, window.innerHeight - tooltipHeight - padding)),
          left: rightLeft,
          transform: 'translateY(-50%)',
        };
      }
      break;
      
    case 'left':
      const leftRight = window.innerWidth - rect.left + offset;
      const leftTop = rect.top + rect.height / 2;
      
      style = {
        top: Math.max(padding, Math.min(leftTop, window.innerHeight - tooltipHeight - padding)),
        right: leftRight,
        transform: 'translateY(-50%)',
      };
      break;
      
    default:
      style = {
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
      };
  }

  return style;
}