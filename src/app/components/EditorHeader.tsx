import { GitBranch, ListChecks, Link2, BarChart3, MoreHorizontal, Sparkles, UserPlus, ArrowLeft, MessageSquare } from 'lucide-react';
import { Button } from './ui/button';
import { useDocument } from '../contexts/DocumentContext';
import { toast } from 'sonner';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';

interface EditorHeaderProps {
  onOpenPanel: (view: 'provenance' | 'quality' | 'sources' | 'analytics' | 'chat' | null) => void;
  activePanelView: string | null;
}

export default function EditorHeader({ 
  onOpenPanel,
  activePanelView 
}: EditorHeaderProps) {
  let document;
  
  try {
    const context = useDocument();
    document = context.document;
  } catch (error) {
    // Fallback during HMR or if context is not available
    document = {
      collaborators: [],
    };
  }

  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');

  const handleSendInvite = () => {
    if (!email || !name) {
      toast.error('Please fill in all fields');
      return;
    }
    
    toast.success(`Invite sent to ${name} (${email})!`);
    setOpen(false);
    setEmail('');
    setName('');
  };

  const navigate = useNavigate();

  const handleBackToChat = () => {
    console.log('Back to Chat clicked');
    navigate('/', { state: { reset: true } });
  };

  return (
    <header className="bg-white backdrop-blur-xl border-b border-slate-200 shadow-sm relative z-10">
      <div className="flex items-center justify-between px-6 py-3">
        {/* Left: Back button + Collaborators */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBackToChat}
            className="gap-2 hover:bg-slate-100 text-slate-700"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Chat</span>
          </Button>
          
          <div className="h-6 w-px bg-slate-300"></div>
          
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-slate-700">Collaborators</span>
            <div className="flex items-center gap-1">
              <div className="flex -space-x-2">
                {document.collaborators.slice(0, 4).map((name, idx) => (
                  <div
                    key={name}
                    className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-400 to-slate-600 border-2 border-white flex items-center justify-center text-white font-medium text-sm shadow-md hover:z-10 transition-all hover:scale-110 hover:shadow-xl cursor-pointer"
                    title={name}
                  >
                    {name.split(' ').map(n => n[0]).join('')}
                  </div>
                ))}
                {document.collaborators.length > 4 && (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-400 to-slate-500 border-2 border-white flex items-center justify-center text-white font-medium text-sm shadow-md">
                    +{document.collaborators.length - 4}
                  </div>
                )}
              </div>
              <button 
                onClick={() => setOpen(true)}
                className="w-8 h-8 rounded-full bg-white hover:bg-slate-50 border-2 border-slate-300 hover:border-slate-400 flex items-center justify-center text-slate-600 transition-all cursor-pointer ml-1 shadow-sm hover:shadow-md"
                title="Add collaborator"
              >
                <UserPlus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Document Insights */}
        <div className="flex items-center gap-2">
          <Button
            variant={activePanelView === 'chat' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => onOpenPanel(activePanelView === 'chat' ? null : 'chat')}
            className={`gap-2 ${activePanelView === 'chat' ? 'bg-slate-700 text-white shadow-md' : 'hover:bg-slate-100 text-slate-700'}`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Chat</span>
          </Button>

          <div className="h-6 w-px bg-slate-300"></div>

          <Button
            variant={activePanelView === 'provenance' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => onOpenPanel(activePanelView === 'provenance' ? null : 'provenance')}
            className={`gap-2 ${activePanelView === 'provenance' ? 'bg-slate-700 text-white shadow-md' : 'hover:bg-slate-100 text-slate-700'}`}
          >
            <GitBranch className="w-4 h-4" />
            <span>Provenance</span>
          </Button>

          <Button
            variant={activePanelView === 'quality' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => onOpenPanel(activePanelView === 'quality' ? null : 'quality')}
            className={`gap-2 ${activePanelView === 'quality' ? 'bg-slate-700 text-white shadow-md' : 'hover:bg-slate-100 text-slate-700'}`}
          >
            <ListChecks className="w-4 h-4" />
            <span>Quality</span>
          </Button>

          <Button
            variant={activePanelView === 'sources' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => onOpenPanel(activePanelView === 'sources' ? null : 'sources')}
            className={`gap-2 ${activePanelView === 'sources' ? 'bg-slate-700 text-white shadow-md' : 'hover:bg-slate-100 text-slate-700'}`}
          >
            <Link2 className="w-4 h-4" />
            <span>Sources</span>
          </Button>

          <Button
            variant={activePanelView === 'analytics' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => onOpenPanel(activePanelView === 'analytics' ? null : 'analytics')}
            className={`gap-2 ${activePanelView === 'analytics' ? 'bg-slate-700 text-white shadow-md' : 'hover:bg-slate-100 text-slate-700'}`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Analytics</span>
          </Button>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add Collaborator</DialogTitle>
            <DialogDescription>
              Invite someone to collaborate on this document. They'll receive an email invitation.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSendInvite();
                }}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="john.doe@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSendInvite();
                }}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleSendInvite}
            >
              Send Invite
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </header>
  );
}