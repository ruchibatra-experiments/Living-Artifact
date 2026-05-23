import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, User, X } from 'lucide-react';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { motion, AnimatePresence } from 'motion/react';
import { useDocument } from '../contexts/DocumentContext';
import { useChat } from '../contexts/ChatContext';
import { toast } from 'sonner';

interface ChatInterfaceProps {
  onSwitchToEditor: () => void;
}

export default function ChatInterface({ onSwitchToEditor }: ChatInterfaceProps) {
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isMountedRef = useRef(true);
  const { addBlock, updatePersonalization, addVersion } = useDocument();
  const { messages, selectedBlock, addMessage, setSelectedBlock } = useChat();

  // Track mounted state and cleanup on unmount
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, []);

  const scrollToBottom = () => {
    if (messagesEndRef.current && isMountedRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getBlockPreview = (block: any): string => {
    if (typeof block.content === 'string') {
      return block.content.substring(0, 150) + (block.content.length > 150 ? '...' : '');
    }
    if (block.type === 'metric') {
      return `${block.content.label}: ${block.content.value}`;
    }
    if (block.type === 'list') {
      return block.content.slice(0, 3).join(', ') + (block.content.length > 3 ? '...' : '');
    }
    return `${block.type} block`;
  };

  const handleSend = async () => {
    if (!input.trim() || isProcessing) return;

    const userInput = input; // Capture input before clearing

    addMessage({
      role: 'user',
      content: userInput,
      timestamp: new Date(),
    });

    setInput('');
    setIsProcessing(true);

    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    // Simulate AI processing
    timeoutRef.current = setTimeout(() => {
      // Check if component is still mounted before updating state
      if (!isMountedRef.current) return;

      let responseContent = "I've processed your request. ";
      
      const lowerInput = userInput.toLowerCase();
      
      // If there's a selected block, provide context-specific responses
      if (selectedBlock) {
        if (lowerInput.includes('explain') || lowerInput.includes('what')) {
          responseContent = `This ${selectedBlock.block.type} block ${selectedBlock.block.title ? `titled "${selectedBlock.block.title}"` : ''} provides key information. I can help you understand it better, expand on it, or modify it based on your needs.`;
        } else if (lowerInput.includes('expand') || lowerInput.includes('more detail')) {
          responseContent = `I can expand this section with more detailed information, additional examples, or supporting data. What specific aspects would you like me to elaborate on?`;
        } else if (lowerInput.includes('summarize') || lowerInput.includes('shorter')) {
          responseContent = `I can create a more concise version of this section. Should I focus on the key points only?`;
        } else if (lowerInput.includes('improve') || lowerInput.includes('better')) {
          responseContent = `I can enhance this section by improving clarity, adding relevant data, or restructuring the content for better flow.`;
        } else {
          responseContent = `I can help you with this ${selectedBlock.block.type} section. You can ask me to explain, expand, summarize, or improve it.`;
        }
      } else {
        // General document-level responses
        const responses: Record<string, string> = {
          'make this more technical': "I've enhanced the document with more technical terminology and added specific implementation details.",
          'add market analysis': "I've added a comprehensive market analysis section including competitor landscape and market trends.",
          'more visual': "I've restructured the content to be more visual-centric with charts and metrics cards.",
          'summarize': "I've created an executive summary that captures the key insights in 3 bullet points.",
        };

        // Pattern matching for common requests
        if (lowerInput.includes('technical')) {
          responseContent = responses['make this more technical'];
          updatePersonalization({ detailLevel: 'detailed' });
        } else if (lowerInput.includes('market') || lowerInput.includes('analysis')) {
          responseContent = responses['add market analysis'];
        } else if (lowerInput.includes('visual')) {
          responseContent = responses['more visual'];
          updatePersonalization({ viewMode: 'visual' });
        } else if (lowerInput.includes('summarize') || lowerInput.includes('summary')) {
          responseContent = responses['summarize'];
        } else {
          responseContent += "You can view the changes in the document canvas.";
        }
      }

      addMessage({
        role: 'assistant',
        content: responseContent,
        timestamp: new Date(),
      });

      setIsProcessing(false);

      // Add version
      addVersion({
        timestamp: new Date(),
        author: 'AI Assistant',
        changes: userInput,
      });

      toast.success('Document updated');
      
      // Clear the timeout ref
      timeoutRef.current = null;
    }, 1500);
  };

  return (
    <div className="h-full flex flex-col bg-white overflow-hidden">
      {/* Chat Header */}
      <div className="px-6 py-4 border-b border-slate-200 bg-white backdrop-blur-md flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-500 to-slate-700 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h2 className="font-semibold text-slate-900">
              {selectedBlock ? 'Section Chat' : 'Document Chat'}
            </h2>
            <p className="text-xs text-slate-500">
              {selectedBlock ? 'Ask about this section' : 'Ask about your document'}
            </p>
          </div>
        </div>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onSwitchToEditor}
          className="hover:bg-slate-100"
        >
          <X className="w-4 h-4 text-slate-600" />
        </Button>
      </div>

      {/* Selected block indicator */}
      <AnimatePresence>
        {selectedBlock && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-b border-slate-200 bg-slate-50 overflow-hidden"
          >
            <div className="px-4 py-3">
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline" className="bg-slate-100 text-slate-700 border-slate-300">
                      {selectedBlock.block.type}
                    </Badge>
                    {selectedBlock.block.title && (
                      <span className="text-sm font-medium text-slate-900 truncate">
                        {selectedBlock.block.title}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-2">
                    {getBlockPreview(selectedBlock.block)}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedBlock(null)}
                  className="h-6 w-6 p-0 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 min-h-0">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-6">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-slate-500 to-slate-700 flex items-center justify-center mb-4">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <h3 className="font-semibold text-slate-800 mb-2">
              {selectedBlock ? 'Chat about this section' : 'Document Chat'}
            </h3>
            <p className="text-sm text-slate-500 mb-6">
              {selectedBlock 
                ? 'Ask questions or request changes to this specific section.'
                : 'Transform and enhance your document with AI assistance. Try asking:'}
            </p>
            <div className="space-y-2 w-full">
              {(selectedBlock ? [
                'Explain this in simpler terms',
                'Add more details',
                'Summarize this section',
                'Suggest improvements',
              ] : [
                'Make this more technical',
                'Add an executive summary',
                'Make it more visual',
                'Add supporting data',
              ]).map(suggestion => (
                <button
                  key={suggestion}
                  onClick={() => setInput(suggestion)}
                  className="w-full text-left px-4 py-2 text-sm bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors text-slate-700"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence initial={false}>
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className={`flex gap-2 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {message.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-500 to-slate-700 flex items-center justify-center flex-shrink-0">
                      <Sparkles className="w-4 h-4 text-white" />
                    </div>
                  )}
                  
                  <div
                    className={`rounded-2xl px-3 py-2 ${
                      message.role === 'user'
                        ? 'bg-gradient-to-br from-slate-500 to-slate-700 text-white max-w-[85%]'
                        : 'bg-slate-50 border border-slate-200 text-slate-800 max-w-[85%]'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    <span className={`text-xs mt-1 block ${
                      message.role === 'user' ? 'text-slate-100' : 'text-slate-500'
                    }`}>
                      {message.timestamp.toLocaleTimeString()}
                    </span>
                  </div>

                  {message.role === 'user' && (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-600 to-slate-800 flex items-center justify-center flex-shrink-0">
                      <User className="w-4 h-4 text-white" />
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            {isProcessing && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-2"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-500 to-slate-700 flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-4 h-4 text-white animate-pulse" />
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </motion.div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input area */}
      <div className="border-t border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={selectedBlock 
              ? "Ask about this section..." 
              : "Ask about your document..."}
            className="resize-none text-sm"
            rows={3}
          />
          <div className="flex justify-between items-center">
            <p className="text-xs text-slate-500">
              Press Enter to send
            </p>
            <Button
              onClick={handleSend}
              disabled={!input.trim() || isProcessing}
              size="sm"
              className="gap-2 bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800"
            >
              <Send className="w-4 h-4" />
              Send
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
