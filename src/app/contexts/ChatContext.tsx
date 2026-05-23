import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { ContentBlock } from './DocumentContext';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface SelectedBlockContext {
  block: ContentBlock;
  timestamp: Date;
}

interface ChatContextType {
  messages: ChatMessage[];
  selectedBlock: SelectedBlockContext | null;
  addMessage: (message: Omit<ChatMessage, 'id'>) => void;
  setSelectedBlock: (block: ContentBlock | null) => void;
  clearChat: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export function ChatProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [selectedBlock, setSelectedBlockState] = useState<SelectedBlockContext | null>(null);

  const addMessage = useCallback((message: Omit<ChatMessage, 'id'>) => {
    const newMessage: ChatMessage = {
      ...message,
      id: `msg-${Date.now()}-${Math.random()}`,
    };
    setMessages(prev => [...prev, newMessage]);
  }, []);

  const setSelectedBlock = useCallback((block: ContentBlock | null) => {
    if (block) {
      setSelectedBlockState({
        block,
        timestamp: new Date(),
      });
    } else {
      setSelectedBlockState(null);
    }
  }, []);

  const clearChat = useCallback(() => {
    setMessages([]);
    setSelectedBlockState(null);
  }, []);

  return (
    <ChatContext.Provider
      value={{
        messages,
        selectedBlock,
        addMessage,
        setSelectedBlock,
        clearChat,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
}
