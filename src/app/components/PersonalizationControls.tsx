import { Eye, Layers, Sliders, History } from 'lucide-react';
import { Button } from './ui/button';
import { useDocument } from '../contexts/DocumentContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from './ui/dropdown-menu';
import { toast } from 'sonner';

export default function PersonalizationControls() {
  const { document, updatePersonalization } = useDocument();

  const handleViewModeChange = (mode: 'visual' | 'text' | 'balanced') => {
    updatePersonalization({ viewMode: mode });
    toast.success(`View mode changed to ${mode}`);
  };

  const handleDetailLevelChange = (level: 'summary' | 'detailed') => {
    updatePersonalization({ detailLevel: level });
    toast.success(`Detail level changed to ${level}`);
  };

  const handleVersionChange = (versionId: string) => {
    const version = document.versions.find(v => v.id === versionId);
    if (version) {
      toast.success(`Switched to ${version.changes}`);
    }
  };

  // Get the current (latest) version
  const currentVersion = document.versions[document.versions.length - 1];

  return (
    <div className="flex items-center gap-2">
      {/* View Mode */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2 bg-white border-slate-300 hover:bg-slate-50 hover:border-slate-400">
            <Eye className="w-4 h-4 text-slate-600" />
            <span className="font-medium">View: <span className="text-slate-700">{document.personalizationPrefs.viewMode}</span></span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 bg-white/95 backdrop-blur-md border-slate-200 shadow-xl">
          <DropdownMenuLabel className="text-slate-900 font-semibold">Comprehension Style</DropdownMenuLabel>
          <DropdownMenuSeparator className="bg-slate-200" />
          <DropdownMenuRadioGroup 
            value={document.personalizationPrefs.viewMode}
            onValueChange={(value) => handleViewModeChange(value as any)}
          >
            <DropdownMenuRadioItem value="visual" className="hover:bg-slate-50">
              <div className="flex flex-col gap-1">
                <span className="font-medium text-slate-800">Visual</span>
                <span className="text-xs text-slate-500">Charts, metrics, and infographics</span>
              </div>
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="balanced" className="hover:bg-slate-50">
              <div className="flex flex-col gap-1">
                <span className="font-medium text-slate-800">Balanced</span>
                <span className="text-xs text-slate-500">Mix of text and visuals</span>
              </div>
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="text" className="hover:bg-slate-50">
              <div className="flex flex-col gap-1">
                <span className="font-medium text-slate-800">Text-Heavy</span>
                <span className="text-xs text-slate-500">Detailed written content</span>
              </div>
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Detail Level */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2 bg-white border-slate-300 hover:bg-slate-50 hover:border-slate-400">
            <Layers className="w-4 h-4 text-slate-600" />
            <span className="font-medium">Detail: <span className="text-slate-700">{document.personalizationPrefs.detailLevel}</span></span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 bg-white/95 backdrop-blur-md border-slate-200 shadow-xl">
          <DropdownMenuLabel className="text-slate-900 font-semibold">Information Density</DropdownMenuLabel>
          <DropdownMenuSeparator className="bg-slate-200" />
          <DropdownMenuRadioGroup 
            value={document.personalizationPrefs.detailLevel}
            onValueChange={(value) => handleDetailLevelChange(value as any)}
          >
            <DropdownMenuRadioItem value="summary" className="hover:bg-slate-50">
              <div className="flex flex-col gap-1">
                <span className="font-medium text-slate-800">Summary</span>
                <span className="text-xs text-slate-500">Key insights only</span>
              </div>
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="detailed" className="hover:bg-slate-50">
              <div className="flex flex-col gap-1">
                <span className="font-medium text-slate-800">Detailed</span>
                <span className="text-xs text-slate-500">Comprehensive information</span>
              </div>
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Version History */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2 bg-white border-slate-300 hover:bg-slate-50 hover:border-slate-400">
            <History className="w-4 h-4 text-slate-600" />
            <span className="font-medium text-slate-700">{currentVersion?.changes || 'Version History'}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-72 bg-white/95 backdrop-blur-md border-slate-200 shadow-xl">
          <DropdownMenuLabel className="text-slate-900 font-semibold">Version History</DropdownMenuLabel>
          <DropdownMenuSeparator className="bg-slate-200" />
          <div className="max-h-64 overflow-y-auto">
            {[...document.versions].reverse().map((version, index) => {
              const isLatest = index === 0;
              const isCurrent = version.id === document.currentVersion;
              return (
                <DropdownMenuItem 
                  key={version.id}
                  onClick={() => handleVersionChange(version.id)}
                  className={isLatest ? 'bg-slate-50' : 'hover:bg-slate-50'}
                >
                  <div className="flex flex-col gap-1 w-full">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm text-slate-800">
                        {version.changes}
                        {isLatest && <span className="ml-2 text-xs font-semibold text-slate-600">(Current)</span>}
                      </span>
                      <span className="text-xs text-slate-500">
                        {version.timestamp.toLocaleDateString()}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">by {version.author}</span>
                  </div>
                </DropdownMenuItem>
              );
            })}
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}