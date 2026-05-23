import { useState, useEffect, lazy, Suspense } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Plus, Mic, AudioLines, ChevronDown, MoreHorizontal, FileText, TrendingUp, Users, Lightbulb, Menu, MessageSquare, Clock, Bookmark } from 'lucide-react';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';
import { DocumentProvider } from '../contexts/DocumentContext';
import { SourceProvider } from '../contexts/SourceContext';
import { ChatProvider } from '../contexts/ChatContext';

// Lazy load Editor to avoid circular dependency
const Editor = lazy(() => import('./Editor'));

export default function ChatLanding() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant', content: string }>>([]);
  const [activeTab, setActiveTab] = useState<'work' | 'web'>('work');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
  const [showArtifact, setShowArtifact] = useState(false);
  const [artifactLoaded, setArtifactLoaded] = useState(false);
  const [sidePanelView, setSidePanelView] = useState<'provenance' | 'quality' | 'sources' | 'analytics' | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Reset to initial state when location state changes
  useEffect(() => {
    if (location.state?.reset) {
      setShowArtifact(false);
      setArtifactLoaded(false);
      setMessages([]);
      setPrompt('');
      setIsGenerating(false);
      setSidePanelView(null);
      // Clear the state to prevent infinite loop
      navigate('/', { replace: true, state: {} });
    }
  }, [location.state, navigate]);

  const quickActions = [
    { label: 'Create Strategy', icon: FileText },
    { label: 'Analyze Data', icon: TrendingUp },
    { label: 'Team Review', icon: Users },
    { label: 'Brainstorm', icon: Lightbulb }
  ];

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!prompt.trim() || isGenerating) return;

    const userMessage = prompt.trim();
    setMessages([...messages, { role: 'user', content: userMessage }]);
    setPrompt('');
    setIsGenerating(true);
    
    // Show the artifact split view immediately
    setShowArtifact(true);

    // Simulate AI processing
    setTimeout(() => {
      const response = `I'll create a dynamic Living Artifact document based on your request. This document will include interactive charts, real-time metrics, source attribution, and quality scoring.`;
      
      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
      setIsGenerating(false);
    }, 1000);
  };

  const handleQuickAction = (actionLabel: string) => {
    let promptText = '';
    switch (actionLabel) {
      case 'Create Strategy':
        promptText = 'Create a comprehensive Q4 strategy document for our SaaS company with revenue goals, marketing initiatives, product roadmap, and key performance metrics';
        break;
      case 'Analyze Data':
        promptText = 'Generate a Q4 sales performance analysis with revenue trends, regional breakdown, conversion metrics, and interactive charts';
        break;
      case 'Team Review':
        promptText = 'Build a Q4 team performance review document with individual contributions, project milestones, and goals for next quarter';
        break;
      case 'Brainstorm':
        promptText = 'Create a Q4 product roadmap document showing planned features, release timeline, customer feedback, and success metrics';
        break;
    }
    setPrompt(promptText);
    // Auto-submit after showing the prompt
    setTimeout(() => handleSubmit(), 100);
  };

  return (
    <div className="min-h-screen bg-white flex">
      {/* Left Sidebar Navigation */}
      <aside className={`w-64 border-r border-slate-200 flex flex-col ${isSidebarCollapsed ? 'hidden' : ''}`}>
        {/* Sidebar Header */}
        <div className="p-4 border-b border-slate-200">
          <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors">
            <Plus className="w-4 h-4" />
            <span>New chat</span>
          </button>
        </div>

        {/* Recent Chats */}
        <div className="flex-1 overflow-y-auto p-3">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 mb-2">
            Recent
          </div>
          <div className="space-y-1">
            <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-lg transition-colors text-left">
              <MessageSquare className="w-4 h-4 flex-shrink-0 text-slate-400" />
              <span className="flex-1 truncate">Q4 Strategy Document</span>
            </button>
            <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-lg transition-colors text-left">
              <MessageSquare className="w-4 h-4 flex-shrink-0 text-slate-400" />
              <span className="flex-1 truncate">Sales Analysis Report</span>
            </button>
            <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-lg transition-colors text-left">
              <MessageSquare className="w-4 h-4 flex-shrink-0 text-slate-400" />
              <span className="flex-1 truncate">Team Performance Review</span>
            </button>
            <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-lg transition-colors text-left">
              <MessageSquare className="w-4 h-4 flex-shrink-0 text-slate-400" />
              <span className="flex-1 truncate">Product Roadmap Planning</span>
            </button>
          </div>
        </div>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-slate-200">
          <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-lg transition-colors">
            <Clock className="w-4 h-4 text-slate-400" />
            <span>History</span>
          </button>
          <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-lg transition-colors">
            <Bookmark className="w-4 h-4 text-slate-400" />
            <span>Saved</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Navigation Bar */}
        <header className="px-6 py-3 flex items-center justify-between border-b border-slate-200">
          <div className="flex-1 flex items-center gap-2">
            {/* Menu toggle button */}
            <button 
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
          
          {/* Hide Work/Web tabs when artifact is showing */}
          {!showArtifact && (
            <div className="flex items-center gap-2">
              {/* Tabs */}
              <button
                onClick={() => setActiveTab('work')}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
                  activeTab === 'work' 
                    ? 'text-indigo-600 bg-indigo-50' 
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Work
              </button>
              <button
                onClick={() => setActiveTab('web')}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
                  activeTab === 'web' 
                    ? 'text-indigo-600 bg-indigo-50' 
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Web
              </button>
            </div>
          )}

          <div className="flex-1 flex items-center justify-end gap-2">
            <button className="px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-md flex items-center gap-1">
              Auto
              <ChevronDown className="w-4 h-4" />
            </button>
            <button className="w-8 h-8 flex items-center justify-center text-white bg-indigo-600 hover:bg-indigo-700 rounded-md">
              <Sparkles className="w-4 h-4" />
            </button>
            <button className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-md">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </button>
            <button className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-md">
              <MoreHorizontal className="w-4 h-4" />
            </button>
            {/* Removed test button - no longer needed */}
          </div>
        </header>

        {/* Main Content Area - Split or Centered */}
        {!showArtifact ? (
          // Centered Chat View (Before submitting)
          <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
            <div className="max-w-3xl w-full">
              <AnimatePresence mode="wait">
                <motion.div
                  key="welcome"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center mb-12"
                >
                  {/* Welcome Heading */}
                  <motion.h1 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-[32px] font-normal text-slate-900 mb-12 leading-tight"
                  >
                    Hi! How can I help you today?
                  </motion.h1>
                </motion.div>
              </AnimatePresence>

              {/* Input Box */}
              <motion.form 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                onSubmit={handleSubmit}
                className="relative mb-4"
              >
                <div className="relative bg-white rounded-[28px] border border-slate-300 shadow-sm hover:shadow-md focus-within:shadow-lg focus-within:border-slate-400 transition-all overflow-hidden">
                  <div className="flex items-center px-4 py-3 gap-3">
                    {/* Plus icon */}
                    <button
                      type="button"
                      className="flex-shrink-0 w-6 h-6 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>

                    {/* Input field */}
                    <input
                      type="text"
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="Message Copilot"
                      className="flex-1 text-[15px] text-slate-900 placeholder:text-slate-500 bg-transparent border-none outline-none"
                      disabled={isGenerating}
                    />

                    {/* Tools button */}
                    <button
                      type="button"
                      className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                      <span>Tools</span>
                    </button>

                    {/* Voice icons */}
                    <button
                      type="button"
                      className="flex-shrink-0 w-6 h-6 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                    {prompt.trim() ? (
                      <button
                        type="submit"
                        className="flex-shrink-0 w-7 h-7 flex items-center justify-center text-white bg-indigo-600 hover:bg-indigo-700 rounded-full transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="flex-shrink-0 w-6 h-6 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
                      >
                        <AudioLines className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </motion.form>

              {/* Quick Action Buttons */}
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex flex-wrap items-center gap-2 justify-center relative"
              >
                {quickActions.map((action, index) => (
                  <div key={index} className="relative">
                    <button
                      onClick={() => handleQuickAction(action.label)}
                      className="px-4 py-2 text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-full transition-colors flex items-center gap-2"
                    >
                      <action.icon className="w-4 h-4" />
                      {action.label}
                    </button>
                    
                    {/* Big animated arrow pointing to "Create Strategy" */}
                    {index === 0 && (
                      <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 flex flex-col items-center">
                        <svg 
                          width="40" 
                          height="40" 
                          viewBox="0 0 24 24" 
                          fill="none" 
                          className="text-indigo-600"
                        >
                          <path 
                            d="M12 20V4m0 0l-6 6m6-6l6 6" 
                            stroke="currentColor" 
                            strokeWidth="3" 
                            strokeLinecap="round" 
                            strokeLinejoin="round"
                          />
                        </svg>
                        <div className="text-sm font-medium text-slate-700 whitespace-nowrap mt-1">
                          Click this
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                <button className="px-4 py-2 text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-full transition-colors">
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </motion.div>
            </div>
          </div>
        ) : (
          // Split View (Chat on left, Artifact on right)
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="flex-1 flex overflow-hidden"
          >
            {/* Left: Chat Panel (30%) */}
            <motion.div 
              initial={{ width: '100%', opacity: 1 }}
              animate={{ width: '30%', opacity: 1 }}
              transition={{ 
                duration: 1.2, 
                ease: [0.25, 0.1, 0.25, 1], // Smoother, slower cubic-bezier easing
                delay: 0.3 
              }}
              className="flex flex-col border-r border-slate-200 bg-white overflow-hidden"
            >
              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {messages.map((message, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {message.role === 'assistant' && (
                      <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <Sparkles className="w-4 h-4 text-white" />
                      </div>
                    )}
                    <div className={`rounded-2xl px-4 py-3 ${
                      message.role === 'user' 
                        ? 'bg-slate-100 text-slate-900' 
                        : 'bg-white border border-slate-200 text-slate-900'
                    }`}>
                      <p className="text-sm leading-relaxed">{message.content}</p>
                    </div>
                  </motion.div>
                ))}
                
                {isGenerating && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-3"
                  >
                    <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <Sparkles className="w-4 h-4 text-white animate-pulse" />
                    </div>
                    <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex gap-1">
                          <motion.div
                            animate={{ opacity: [0.3, 1, 0.3] }}
                            transition={{ repeat: Infinity, duration: 1.5, delay: 0 }}
                            className="w-1.5 h-1.5 bg-slate-400 rounded-full"
                          />
                          <motion.div
                            animate={{ opacity: [0.3, 1, 0.3] }}
                            transition={{ repeat: Infinity, duration: 1.5, delay: 0.2 }}
                            className="w-1.5 h-1.5 bg-slate-400 rounded-full"
                          />
                          <motion.div
                            animate={{ opacity: [0.3, 1, 0.3] }}
                            transition={{ repeat: Infinity, duration: 1.5, delay: 0.4 }}
                            className="w-1.5 h-1.5 bg-slate-400 rounded-full"
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Chat Input (Bottom) */}
              <div className="p-4 border-t border-slate-200">
                <form onSubmit={handleSubmit} className="relative">
                  <div className="relative bg-white rounded-[28px] border border-slate-300 shadow-sm hover:shadow-md focus-within:shadow-lg focus-within:border-slate-400 transition-all overflow-hidden">
                    <div className="flex items-center px-4 py-3 gap-3">
                      <button
                        type="button"
                        className="flex-shrink-0 w-6 h-6 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>

                      <input
                        type="text"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="Message Copilot"
                        className="flex-1 text-[15px] text-slate-900 placeholder:text-slate-500 bg-transparent border-none outline-none"
                        disabled={isGenerating}
                      />

                      <button
                        type="button"
                        className="flex-shrink-0 w-6 h-6 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
                      >
                        <Mic className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </motion.div>

            {/* Right: Artifact Preview (70%) */}
            <motion.div 
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: '70%', opacity: 1 }}
              transition={{ 
                duration: 1.2, 
                ease: [0.25, 0.1, 0.25, 1], // Match the chat panel easing
                delay: 0.3 
              }}
              onAnimationComplete={() => {
                // Load the editor after animation completes
                setTimeout(() => setArtifactLoaded(true), 500);
              }}
              className="flex flex-col bg-slate-50 overflow-hidden"
            >
              {!artifactLoaded ? (
                // Loading State
                <div className="flex-1 overflow-y-auto p-8">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="max-w-4xl mx-auto"
                  >
                    {/* Artifact Header */}
                    <div className="mb-8">
                      <h1 className="text-3xl font-bold text-slate-800 mb-2">
                        Q4 Strategy Document
                      </h1>
                      <p className="text-slate-600">Creating your living artifact...</p>
                    </div>

                    {/* Artifact Content Preview */}
                    <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-8 space-y-6">
                      <div className="space-y-4">
                        <div className="h-4 bg-slate-200 rounded animate-pulse w-3/4"></div>
                        <div className="h-4 bg-slate-200 rounded animate-pulse w-full"></div>
                        <div className="h-4 bg-slate-200 rounded animate-pulse w-5/6"></div>
                      </div>

                      <div className="mt-8 space-y-4">
                        <div className="h-32 bg-slate-100 rounded-lg animate-pulse"></div>
                      </div>

                      <div className="space-y-4">
                        <div className="h-4 bg-slate-200 rounded animate-pulse w-full"></div>
                        <div className="h-4 bg-slate-200 rounded animate-pulse w-4/5"></div>
                        <div className="h-4 bg-slate-200 rounded animate-pulse w-full"></div>
                        <div className="h-4 bg-slate-200 rounded animate-pulse w-3/4"></div>
                      </div>
                    </div>
                  </motion.div>
                </div>
              ) : (
                // Actual Editor Component
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5 }}
                  className="w-full h-full flex flex-col overflow-hidden"
                >
                  <DocumentProvider>
                    <SourceProvider onSourceClick={() => setSidePanelView('sources')}>
                      <ChatProvider>
                        <Suspense fallback={<div>Loading...</div>}>
                          <Editor sidePanelView={sidePanelView} onPanelChange={setSidePanelView} />
                        </Suspense>
                      </ChatProvider>
                    </SourceProvider>
                  </DocumentProvider>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}

        {/* Bottom branding */}
        {!showArtifact && (
          <div className="pb-6 text-center">
            <p className="text-xs text-slate-500">
              Powered by Living Artifacts
            </p>
          </div>
        )}
      </div>
    </div>
  );
}