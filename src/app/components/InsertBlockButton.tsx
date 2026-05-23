import { Plus, Type, BarChart3, Image, Video, Lightbulb, List, TrendingUp, Presentation } from 'lucide-react';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

interface InsertBlockButtonProps {
  onInsert: (type: 'section' | 'metric' | 'chart' | 'insight' | 'list' | 'image' | 'video' | 'infographic') => void;
}

export default function InsertBlockButton({ onInsert }: InsertBlockButtonProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative h-8 flex items-center justify-center group/insert"
    >
      {/* Hover line */}
      <div className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-slate-300 to-transparent opacity-0 group-hover/insert:opacity-100 transition-opacity" />
      
      {/* Insert button */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="relative z-10 w-8 h-8 p-0 rounded-full bg-white border-2 border-slate-300 hover:border-slate-400 hover:shadow-lg shadow-md opacity-0 group-hover/insert:opacity-100 transition-all hover:scale-110"
            onClick={(e) => e.stopPropagation()}
          >
            <Plus className="w-4 h-4 text-slate-600" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center" className="w-56 bg-white/95 backdrop-blur-md border-slate-200 shadow-2xl">
          <DropdownMenuItem onClick={() => onInsert('section')} className="gap-3 hover:bg-slate-50">
            <div className="w-8 h-8 rounded-lg bg-slate-400 flex items-center justify-center shadow-sm">
              <Type className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="font-medium text-slate-800">Text</div>
              <div className="text-xs text-slate-500">Add paragraph or section</div>
            </div>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onInsert('chart')} className="gap-3 hover:bg-slate-50">
            <div className="w-8 h-8 rounded-lg bg-slate-500 flex items-center justify-center shadow-sm">
              <BarChart3 className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="font-medium text-slate-800">Chart</div>
              <div className="text-xs text-slate-500">Visualize data</div>
            </div>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onInsert('image')} className="gap-3 hover:bg-slate-50">
            <div className="w-8 h-8 rounded-lg bg-slate-500 flex items-center justify-center shadow-sm">
              <Image className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="font-medium text-slate-800">Image</div>
              <div className="text-xs text-slate-500">Add an image</div>
            </div>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onInsert('video')} className="gap-3 hover:bg-slate-50">
            <div className="w-8 h-8 rounded-lg bg-slate-500 flex items-center justify-center shadow-sm">
              <Video className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="font-medium text-slate-800">Video</div>
              <div className="text-xs text-slate-500">Embed video content</div>
            </div>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onInsert('infographic')} className="gap-3 hover:bg-slate-50">
            <div className="w-8 h-8 rounded-lg bg-slate-500 flex items-center justify-center shadow-sm">
              <Presentation className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="font-medium text-slate-800">Infographic</div>
              <div className="text-xs text-slate-500">Visual information</div>
            </div>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onInsert('metric')} className="gap-3 hover:bg-slate-50">
            <div className="w-8 h-8 rounded-lg bg-slate-500 flex items-center justify-center shadow-sm">
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="font-medium text-slate-800">Metric</div>
              <div className="text-xs text-slate-500">Key performance indicator</div>
            </div>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onInsert('insight')} className="gap-3 hover:bg-slate-50">
            <div className="w-8 h-8 rounded-lg bg-slate-500 flex items-center justify-center shadow-sm">
              <Lightbulb className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="font-medium text-slate-800">Insight</div>
              <div className="text-xs text-slate-500">Highlight key finding</div>
            </div>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onInsert('list')} className="gap-3 hover:bg-slate-50">
            <div className="w-8 h-8 rounded-lg bg-slate-500 flex items-center justify-center shadow-sm">
              <List className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="font-medium text-slate-800">List</div>
              <div className="text-xs text-slate-500">Bullet points or steps</div>
            </div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </motion.div>
  );
}