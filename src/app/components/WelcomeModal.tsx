import { useState, useEffect } from 'react';
import { Sparkles, FileEdit, MessageSquare, GitBranch, ListChecks, X } from 'lucide-react';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { motion } from 'motion/react';

export default function WelcomeModal() {
  const [open, setOpen] = useState(true); // Force to true for testing

  useEffect(() => {
    // Show modal on first visit
    const hasSeenWelcome = localStorage.getItem('hasSeenWelcome');
    console.log('hasSeenWelcome:', hasSeenWelcome); // Debug log
    if (!hasSeenWelcome) {
      setOpen(true);
    }
  }, []);

  const handleClose = () => {
    setOpen(false);
    localStorage.setItem('hasSeenWelcome', 'true');
  };

  const features = [
    {
      icon: FileEdit,
      title: 'Hybrid Editing',
      description: 'Interactive WYSIWYG editor with inline controls and drag-and-drop blocks',
      color: 'from-slate-500 to-slate-600'
    },
    {
      icon: GitBranch,
      title: 'Document Provenance',
      description: 'Track lineage, contributors, and evolution of your artifacts',
      color: 'from-slate-500 to-slate-600'
    },
    {
      icon: ListChecks,
      title: 'Quality Metrics',
      description: 'Real-time scoring for completeness, clarity, and accuracy',
      color: 'from-slate-500 to-slate-600'
    },
    {
      icon: MessageSquare,
      title: 'AI-Powered Transformations',
      description: 'Natural language commands to reshape and enhance your content',
      color: 'from-slate-500 to-slate-600'
    },
  ];

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && handleClose()}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-500 to-slate-600 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            Introducing Living Artifacts
          </DialogTitle>
          <DialogDescription className="text-base">
            Experience a new paradigm in document creation where your content is dynamic, 
            intelligent, and adapts to context.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4 my-6">
          {features.map((feature, idx) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-slate-50 rounded-lg p-4 border border-slate-200"
            >
              <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${feature.color} flex items-center justify-center mb-3`}>
                <feature.icon className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-semibold text-slate-800 mb-1">{feature.title}</h3>
              <p className="text-sm text-slate-600">{feature.description}</p>
            </motion.div>
          ))}
        </div>

        <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
          <h4 className="font-semibold text-slate-800 mb-2">Quick Tips</h4>
          <ul className="space-y-1 text-sm text-slate-700">
            <li>• Click any block to edit directly in the editor</li>
            <li>• Use the chat interface for high-level transformations</li>
            <li>• Open side panels to explore provenance, quality, and sources</li>
            <li>• Customize your view preferences for different thinking styles</li>
          </ul>
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <Button onClick={handleClose} className="gap-2 bg-slate-700 hover:bg-slate-800">
            Get Started
            <Sparkles className="w-4 h-4" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}