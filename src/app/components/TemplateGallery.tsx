import { FileText, BarChart, FileSpreadsheet, Presentation, CheckSquare, Lightbulb } from 'lucide-react';
import { Button } from './ui/button';
import { motion } from 'motion/react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import { useDocument } from '../contexts/DocumentContext';
import { toast } from 'sonner';

interface Template {
  id: string;
  name: string;
  description: string;
  icon: any;
  color: string;
  category: 'status' | 'analysis' | 'proposal';
}

const templates: Template[] = [
  {
    id: 'status-update',
    name: 'Status Update',
    description: 'Weekly/monthly progress reports with metrics',
    icon: CheckSquare,
    color: 'from-slate-500 to-slate-600',
    category: 'status'
  },
  {
    id: 'market-analysis',
    name: 'Market Analysis',
    description: 'Competitive landscape and market insights',
    icon: BarChart,
    color: 'from-slate-500 to-slate-600',
    category: 'analysis'
  },
  {
    id: 'project-proposal',
    name: 'Project Proposal',
    description: 'Comprehensive project plan and requirements',
    icon: FileText,
    color: 'from-slate-500 to-slate-600',
    category: 'proposal'
  },
  {
    id: 'executive-summary',
    name: 'Executive Summary',
    description: 'High-level overview for leadership',
    icon: Presentation,
    color: 'from-slate-500 to-slate-600',
    category: 'status'
  },
  {
    id: 'data-analysis',
    name: 'Data Analysis',
    description: 'Research findings and statistical insights',
    icon: FileSpreadsheet,
    color: 'from-slate-500 to-slate-600',
    category: 'analysis'
  },
  {
    id: 'innovation-brief',
    name: 'Innovation Brief',
    description: 'New ideas and concept proposals',
    icon: Lightbulb,
    color: 'from-slate-500 to-slate-600',
    category: 'proposal'
  },
];

export default function TemplateGallery() {
  const { updateTitle, addBlock } = useDocument();

  const applyTemplate = (template: Template, closeDialog: () => void) => {
    updateTitle(`New ${template.name}`);
    
    // Clear and add template-specific blocks
    // In a real implementation, this would replace all blocks
    toast.success(`Applied ${template.name} template`);
    closeDialog();
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <FileText className="w-4 h-4" />
          Templates
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Template Gallery</DialogTitle>
          <DialogDescription>
            Start with pre-built templates optimized for common knowledge work patterns
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-4 mt-4">
          {templates.map((template, idx) => (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              className="group cursor-pointer"
            >
              <div className="bg-white rounded-lg border-2 border-slate-200 p-4 hover:border-slate-400 hover:shadow-lg transition-all">
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${template.color} flex items-center justify-center mb-3`}>
                  <template.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-slate-800 mb-1">{template.name}</h3>
                <p className="text-sm text-slate-600 mb-3">{template.description}</p>
                <Button 
                  size="sm" 
                  className="w-full opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => applyTemplate(template, () => {})}
                >
                  Use Template
                </Button>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-slate-50 rounded-lg border border-slate-200">
          <p className="text-sm text-slate-700">
            <strong>Pro tip:</strong> Templates automatically adapt to your personalization preferences 
            and can pull live data from connected sources.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}