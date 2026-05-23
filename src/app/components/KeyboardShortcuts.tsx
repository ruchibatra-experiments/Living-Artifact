import { useEffect, useState } from 'react';
import { Command, Keyboard } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Badge } from './ui/badge';

interface Shortcut {
  keys: string[];
  description: string;
  category: 'Navigation' | 'Editing' | 'Views';
}

const shortcuts: Shortcut[] = [
  { keys: ['Cmd', 'K'], description: 'Open command palette', category: 'Navigation' },
  { keys: ['Cmd', 'E'], description: 'Toggle Editor/Chat mode', category: 'Navigation' },
  { keys: ['Cmd', 'P'], description: 'Open provenance panel', category: 'Views' },
  { keys: ['Cmd', 'Q'], description: 'Open quality panel', category: 'Views' },
  { keys: ['Cmd', 'S'], description: 'Open sources panel', category: 'Views' },
  { keys: ['Cmd', 'N'], description: 'Add new block', category: 'Editing' },
  { keys: ['Cmd', 'D'], description: 'Duplicate selected block', category: 'Editing' },
  { keys: ['Delete'], description: 'Delete selected block', category: 'Editing' },
  { keys: ['?'], description: 'Show keyboard shortcuts', category: 'Navigation' },
];

export default function KeyboardShortcuts() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Show shortcuts on '?' key
      if (e.key === '?' && !e.metaKey && !e.ctrlKey) {
        const target = e.target as HTMLElement;
        if (target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA' && !target.isContentEditable) {
          e.preventDefault();
          setOpen(true);
        }
      }

      // Close on Escape
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  const groupedShortcuts = shortcuts.reduce((acc, shortcut) => {
    if (!acc[shortcut.category]) {
      acc[shortcut.category] = [];
    }
    acc[shortcut.category].push(shortcut);
    return acc;
  }, {} as Record<string, Shortcut[]>);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="w-5 h-5" />
            Keyboard Shortcuts
          </DialogTitle>
          <DialogDescription>
            Speed up your workflow with these keyboard shortcuts
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {Object.entries(groupedShortcuts).map(([category, categoryShortcuts]) => (
            <div key={category}>
              <h3 className="text-sm font-semibold text-slate-700 mb-3">{category}</h3>
              <div className="space-y-2">
                {categoryShortcuts.map((shortcut, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2 rounded hover:bg-slate-50 transition-colors"
                  >
                    <span className="text-sm text-slate-700">{shortcut.description}</span>
                    <div className="flex gap-1">
                      {shortcut.keys.map((key, kidx) => (
                        <div key={kidx} className="flex items-center gap-1">
                          <Badge variant="outline" className="font-mono text-xs px-2 py-1">
                            {key}
                          </Badge>
                          {kidx < shortcut.keys.length - 1 && (
                            <span className="text-slate-400 text-xs">+</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 p-3 bg-slate-50 rounded-lg flex items-center gap-2 text-sm text-slate-600">
          <Command className="w-4 h-4" />
          <span>Press <kbd className="px-2 py-1 bg-white border border-slate-300 rounded text-xs font-mono">?</kbd> anytime to view shortcuts</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
