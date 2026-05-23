import { createContext, useContext, useState, useCallback, ReactNode } from 'react';

export interface ContentBlock {
  id: string;
  type: 'section' | 'metric' | 'chart' | 'insight' | 'image' | 'video' | 'infographic' | 'list' | 'dashboard';
  title?: string;
  content: any;
  elements?: Array<{
    type: 'heading' | 'paragraph' | 'list';
    content: string | string[];
  }>;
  metadata?: {
    source?: string;
    lastUpdated?: Date;
    contributors?: string[];
    confidence?: number;
  };
  style?: Record<string, any>;
}

export interface DocumentVersion {
  id: string;
  timestamp: Date;
  author: string;
  changes: string;
}

export interface DocumentData {
  id: string;
  title: string;
  blocks: ContentBlock[];
  versions: DocumentVersion[];
  collaborators: string[];
  tags: string[];
  qualityScore: {
    completeness: number;
    clarity: number;
    accuracy: number;
  };
  personalizationPrefs: {
    viewMode: 'visual' | 'text' | 'balanced';
    detailLevel: 'summary' | 'detailed';
  };
}

interface DocumentContextType {
  document: DocumentData;
  updateBlock: (blockId: string, updates: Partial<ContentBlock>) => void;
  addBlock: (block: Omit<ContentBlock, 'id'>) => void;
  insertBlock: (block: Omit<ContentBlock, 'id'>, afterIndex: number) => void;
  deleteBlock: (blockId: string) => void;
  updateTitle: (title: string) => void;
  updateQualityScore: (score: Partial<DocumentData['qualityScore']>) => void;
  updatePersonalization: (prefs: Partial<DocumentData['personalizationPrefs']>) => void;
  addVersion: (version: Omit<DocumentVersion, 'id'>) => void;
  reorderBlocks: (dragIndex: number, hoverIndex: number) => void;
}

const DocumentContext = createContext<DocumentContextType | undefined>(undefined);

const initialDocument: DocumentData = {
  id: 'doc-1',
  title: 'Q4 Product Strategy Roadmap',
  blocks: [
    {
      id: 'block-1',
      type: 'section',
      title: 'Executive Summary',
      content: 'Our Q4 2025 product strategy focuses on three key pillars: enhancing user engagement through personalized experiences, scaling our AI-driven insights platform, and expanding collaboration capabilities. Based on extensive user research and market analysis, we\'ve identified critical opportunities to increase customer lifetime value by 40% and reduce time-to-insight by 60%. This roadmap outlines our path to becoming the industry-leading knowledge management platform.',
      metadata: {
        source: 'Product Strategy Doc v3.2',
        lastUpdated: new Date(),
      }
    },
    {
      id: 'block-21',
      type: 'dashboard',
      title: 'Real-Time Analytics Dashboard',
      content: {
        charts: [
          {
            id: 'dash-chart-1',
            title: 'Active Users (Live)',
            type: 'line',
            data: [
              { label: '00:00', value: 342 },
              { label: '04:00', value: 278 },
              { label: '08:00', value: 895 },
              { label: '12:00', value: 1240 },
              { label: '16:00', value: 1580 },
              { label: '20:00', value: 980 },
            ]
          },
          {
            id: 'dash-chart-2',
            title: 'Revenue by Region',
            type: 'bar',
            data: [
              { label: 'North America', value: 450 },
              { label: 'Europe', value: 320 },
              { label: 'Asia Pacific', value: 280 },
              { label: 'Latin America', value: 150 },
              { label: 'Middle East', value: 95 },
            ]
          },
          {
            id: 'dash-chart-3',
            title: 'Customer Satisfaction',
            type: 'area',
            data: [
              { label: 'Jan', value: 82 },
              { label: 'Feb', value: 85 },
              { label: 'Mar', value: 83 },
              { label: 'Apr', value: 88 },
              { label: 'May', value: 91 },
              { label: 'Jun', value: 93 },
            ]
          },
          {
            id: 'dash-chart-4',
            title: 'Feature Adoption Rate',
            type: 'bar',
            data: [
              { label: 'Week 1', value: 25 },
              { label: 'Week 2', value: 42 },
              { label: 'Week 3', value: 58 },
              { label: 'Week 4', value: 73 },
              { label: 'Week 5', value: 85 },
              { label: 'Week 6', value: 91 },
            ]
          }
        ]
      },
      metadata: {
        source: 'Analytics Dashboard',
        lastUpdated: new Date(),
        confidence: 0.96,
      }
    },
    {
      id: 'block-22',
      type: 'chart',
      title: 'User Satisfaction by Feature',
      content: {
        type: 'bar',
        data: [
          { label: 'Personalization', value: 85 },
          { label: 'Collaboration', value: 72 },
          { label: 'AI Insights', value: 93 },
          { label: 'Templates', value: 68 },
          { label: 'Analytics', value: 79 },
        ]
      },
      metadata: {
        source: 'User Satisfaction Survey',
        lastUpdated: new Date(),
      }
    },
    {
      id: 'block-23',
      type: 'chart',
      title: 'Monthly Active Users Growth',
      content: {
        type: 'area',
        data: [
          { label: 'Jan', value: 45 },
          { label: 'Feb', value: 52 },
          { label: 'Mar', value: 58 },
          { label: 'Apr', value: 65 },
          { label: 'May', value: 78 },
          { label: 'Jun', value: 85 },
        ]
      },
      metadata: {
        source: 'Growth Metrics Dashboard',
        lastUpdated: new Date(),
      }
    },
    {
      id: 'block-3',
      type: 'section',
      title: 'Current State & Market Analysis',
      content: 'Our platform currently serves 47,000+ knowledge workers across 1,200+ organizations. User engagement has grown steadily, with monthly active users up 28% quarter-over-quarter. However, qualitative research reveals friction points in the onboarding experience and opportunities to better surface relevant insights. Competitors are investing heavily in AI capabilities, making Q4 a critical window for differentiation.',
      metadata: {
        source: 'Market Research Report',
        lastUpdated: new Date(),
        confidence: 0.92,
      }
    },
    {
      id: 'block-5',
      type: 'metric',
      content: {
        label: 'Monthly Active Users',
        value: '47,000',
        trend: '+28%',
        trendDirection: 'up'
      },
      metadata: {
        source: 'Analytics Dashboard',
        lastUpdated: new Date(),
        confidence: 0.98,
      }
    },
    {
      id: 'block-6',
      type: 'metric',
      content: {
        label: 'User Engagement Score',
        value: '87%',
        trend: '+12%',
        trendDirection: 'up'
      },
      metadata: {
        source: 'Analytics Dashboard',
        lastUpdated: new Date(),
        confidence: 0.95,
      }
    },
    {
      id: 'block-7',
      type: 'metric',
      content: {
        label: 'Customer Satisfaction',
        value: '4.6/5',
        trend: '+0.3',
        trendDirection: 'up'
      },
      metadata: {
        source: 'User Satisfaction Survey',
        lastUpdated: new Date(),
        confidence: 0.89,
      }
    },
    {
      id: 'block-8',
      type: 'section',
      title: 'Strategic Priorities',
      content: 'Our Q4 initiatives are organized around three strategic themes that directly address user needs and market opportunities. Each priority has been validated through user interviews, A/B testing, and competitive analysis.',
      metadata: {
        lastUpdated: new Date(),
      }
    },
    {
      id: 'block-10',
      type: 'insight',
      content: 'Early beta testing shows 3x improvement in task completion rates when users interact with AI-powered suggestions. Users report feeling "more confident" in their decisions when shown transparent source attribution and quality scores.',
      metadata: {
        source: 'User Research Team - Beta Study',
        lastUpdated: new Date(),
        confidence: 0.88,
      }
    },
    {
      id: 'block-11',
      type: 'section',
      title: 'Priority 1: Personalization Engine',
      content: 'Launch an intelligent personalization system that adapts content presentation based on user role, preferences, and context. The engine will learn from user interactions to automatically adjust view modes, surface relevant templates, and prioritize actionable insights. Expected impact: 35% reduction in time-to-value for new users and 25% increase in feature adoption.',
      metadata: {
        source: 'Product Requirements Doc',
        lastUpdated: new Date(),
      }
    },
    {
      id: 'block-13',
      type: 'list',
      content: [
        'Implement machine learning model for user preference prediction',
        'Build adaptive UI system with visual/text/balanced modes',
        'Create personalized template recommendations',
        'Deploy A/B tests across 20% of user base',
        'Integrate feedback loop for continuous improvement'
      ],
      metadata: {
        lastUpdated: new Date(),
      }
    },
    {
      id: 'block-14',
      type: 'section',
      title: 'Priority 2: Real-Time Collaboration',
      content: 'Enable seamless real-time collaboration with live cursors, presence indicators, and synchronized editing. This addresses our #1 enterprise customer request and positions us to compete directly with collaboration-first tools. Infrastructure built on WebSockets with operational transform for conflict resolution.',
      metadata: {
        source: 'Engineering Design Doc',
        lastUpdated: new Date(),
      }
    },
    {
      id: 'block-16',
      type: 'list',
      content: [
        'Deploy WebSocket infrastructure for real-time sync',
        'Implement operational transform algorithm',
        'Build presence and cursor tracking system',
        'Add inline commenting and suggestions',
        'Create activity feed and change notifications'
      ],
      metadata: {
        lastUpdated: new Date(),
      }
    },
    {
      id: 'block-17',
      type: 'section',
      title: 'Priority 3: AI-Powered Insights',
      content: 'Expand our AI capabilities to automatically generate insights, suggest content improvements, and identify knowledge gaps. The hybrid chat + WYSIWYG interface allows users to iteratively refine documents through natural language, while maintaining full control over the final output. All AI suggestions include transparent source attribution and confidence scores.',
      metadata: {
        source: 'AI Strategy Brief',
        lastUpdated: new Date(),
      }
    },
    {
      id: 'block-19',
      type: 'insight',
      content: 'Internal dogfooding revealed that users who engage with AI suggestions create documents 2.5x faster while maintaining higher quality scores. The key success factor is transparency—users trust suggestions more when they can see the reasoning and sources.',
      metadata: {
        source: 'Internal Beta Program',
        lastUpdated: new Date(),
        confidence: 0.91,
      }
    },
    {
      id: 'block-20',
      type: 'section',
      title: 'Key Performance Indicators',
      content: 'Success will be measured across engagement, quality, and business metrics. We\'ve established ambitious but achievable targets based on historical performance and beta testing results.',
      metadata: {
        lastUpdated: new Date(),
      }
    },
    {
      id: 'block-24',
      type: 'section',
      title: 'Timeline & Milestones',
      content: 'The Q4 roadmap is structured in two-week sprints with clear milestones and decision points. We\'ll maintain flexibility to adjust priorities based on user feedback and market conditions.',
      metadata: {
        lastUpdated: new Date(),
      }
    },
    {
      id: 'block-26',
      type: 'list',
      content: [
        'October: Ship personalization engine beta to 1,000 users',
        'November: Launch real-time collaboration for enterprise tier',
        'November: Deploy AI insights to 50% of user base',
        'December: General availability for all features',
        'December: Complete performance optimization and scaling prep'
      ],
      metadata: {
        lastUpdated: new Date(),
      }
    },
    {
      id: 'block-27',
      type: 'section',
      title: 'Risk Mitigation',
      content: 'We\'ve identified three primary risks: technical complexity of real-time sync, potential AI hallucination affecting trust, and competitive pressure from well-funded startups. Mitigation strategies include dedicated technical spike weeks, comprehensive AI safety testing with human-in-the-loop validation, and accelerated go-to-market for differentiated features.',
      metadata: {
        source: 'Risk Assessment Doc',
        lastUpdated: new Date(),
      }
    },
    {
      id: 'block-29',
      type: 'section',
      title: 'Resource Requirements',
      content: 'Successful execution requires 12 engineering FTEs (4 frontend, 5 backend, 2 ML, 1 infrastructure), 2 product designers, 1 user researcher, and 1 technical writer. Additional compute resources for AI model training estimated at $45K monthly.',
      metadata: {
        lastUpdated: new Date(),
      }
    }
  ],
  versions: [
    {
      id: 'v-1',
      timestamp: new Date('2025-12-15'),
      author: 'Sarah Chen',
      changes: 'Dec 2025 Update'
    },
    {
      id: 'v-2',
      timestamp: new Date('2026-01-15'),
      author: 'Mike Rodriguez',
      changes: 'Jan 2026 Update'
    },
    {
      id: 'v-3',
      timestamp: new Date('2026-02-09'),
      author: 'Sarah Chen',
      changes: 'Feb 2026 Update'
    }
  ],
  collaborators: ['Sarah Chen', 'Mike Rodriguez', 'Lisa Park', 'James Wilson'],
  tags: ['strategy', 'product', 'Q4-2025'],
  qualityScore: {
    completeness: 0.82,
    clarity: 0.91,
    accuracy: 0.88,
  },
  personalizationPrefs: {
    viewMode: 'balanced',
    detailLevel: 'detailed',
  }
};

export function DocumentProvider({ children }: { children: ReactNode }) {
  const [document, setDocument] = useState<DocumentData>(initialDocument);

  const updateBlock = useCallback((blockId: string, updates: Partial<ContentBlock>) => {
    setDocument(prev => ({
      ...prev,
      blocks: prev.blocks.map(block =>
        block.id === blockId ? { ...block, ...updates } : block
      )
    }));
  }, []);

  const addBlock = useCallback((block: Omit<ContentBlock, 'id'>) => {
    const newBlock: ContentBlock = {
      ...block,
      id: `block-${Date.now()}`,
    };
    setDocument(prev => ({
      ...prev,
      blocks: [...prev.blocks, newBlock]
    }));
  }, []);

  const insertBlock = useCallback((block: Omit<ContentBlock, 'id'>, afterIndex: number) => {
    const newBlock: ContentBlock = {
      ...block,
      id: `block-${Date.now()}`,
    };
    setDocument(prev => {
      const newBlocks = [...prev.blocks];
      newBlocks.splice(afterIndex + 1, 0, newBlock);
      return {
        ...prev,
        blocks: newBlocks
      };
    });
  }, []);

  const deleteBlock = useCallback((blockId: string) => {
    setDocument(prev => ({
      ...prev,
      blocks: prev.blocks.filter(block => block.id !== blockId)
    }));
  }, []);

  const updateTitle = useCallback((title: string) => {
    setDocument(prev => ({ ...prev, title }));
  }, []);

  const updateQualityScore = useCallback((score: Partial<DocumentData['qualityScore']>) => {
    setDocument(prev => ({
      ...prev,
      qualityScore: { ...prev.qualityScore, ...score }
    }));
  }, []);

  const updatePersonalization = useCallback((prefs: Partial<DocumentData['personalizationPrefs']>) => {
    setDocument(prev => ({
      ...prev,
      personalizationPrefs: { ...prev.personalizationPrefs, ...prefs }
    }));
  }, []);

  const addVersion = useCallback((version: Omit<DocumentVersion, 'id'>) => {
    const newVersion: DocumentVersion = {
      ...version,
      id: `v-${Date.now()}`,
    };
    setDocument(prev => ({
      ...prev,
      versions: [...prev.versions, newVersion]
    }));
  }, []);

  const reorderBlocks = useCallback((dragIndex: number, hoverIndex: number) => {
    setDocument(prev => {
      const newBlocks = [...prev.blocks];
      const [draggedBlock] = newBlocks.splice(dragIndex, 1);
      newBlocks.splice(hoverIndex, 0, draggedBlock);
      return {
        ...prev,
        blocks: newBlocks
      };
    });
  }, []);

  return (
    <DocumentContext.Provider
      value={{
        document,
        updateBlock,
        addBlock,
        insertBlock,
        deleteBlock,
        updateTitle,
        updateQualityScore,
        updatePersonalization,
        addVersion,
        reorderBlocks,
      }}
    >
      {children}
    </DocumentContext.Provider>
  );
}

export function useDocument() {
  const context = useContext(DocumentContext);
  if (context === undefined) {
    // During hot module reload, context might temporarily be undefined
    // Return a safe default to prevent crashes
    if (process.env.NODE_ENV === 'development') {
      console.warn('useDocument called outside DocumentProvider - this may be due to HMR');
    }
    throw new Error('useDocument must be used within a DocumentProvider');
  }
  return context;
}