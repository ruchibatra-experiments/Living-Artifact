# Living Artifacts Platform

A revolutionary document creation platform that transforms how knowledge workers create and interact with dynamic documents that evolve, adapt, and personalize themselves based on context and usage.

## 🌟 Key Features

### Core Capabilities
- **Hybrid Interface**: Seamless chat + WYSIWYG editing with smooth transitions
- **Dynamic Content Blocks**: 8 block types (Section, Metric, Chart, Insight, List, Image, Video, Infographic)
- **Layout Modes**: Traditional, Kanban, and Masonry views
- **Real-Time Updates**: Live data refresh with visual indicators
- **Personalization Engine**: Multiple view modes and detail levels

### Advanced Features
- **Document Provenance**: Visual lineage tracking with D3 Sankey diagrams
- **Quality Metrics**: Real-time scoring for completeness, clarity, and accuracy
- **Source Attribution**: Color-coded badges with visual connection system
- **Analytics Dashboard**: Comprehensive document engagement metrics
- **Collaborative Editing**: Real-time collaboration with team members

### User Experience
- **Template Gallery**: 6 pre-built templates for common use cases
- **Keyboard Shortcuts**: Power-user efficiency
- **Guided Tour**: Interactive onboarding for new users
- **Transform Export**: PowerPoint, Word, One-Pager, Infographic formats

## 🛠 Tech Stack

- **Frontend**: React 18.3 + TypeScript
- **Styling**: Tailwind CSS v4
- **Routing**: React Router v7
- **Animations**: Motion (Framer Motion)
- **Charts**: Recharts + D3.js
- **UI Components**: Radix UI primitives
- **Drag & Drop**: React DnD
- **Forms**: React Hook Form
- **Notifications**: Sonner
- **Package Manager**: pnpm
- **Build Tool**: Vite

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- pnpm 8+

### Installation

```bash
# Install dependencies
pnpm install

# Start development server
# Note: The dev server is auto-started in Figma Make environment
# For local development, you would run: pnpm dev
```

### Project Structure

```
src/
├── app/
│   ├── components/          # React components
│   │   ├── panels/         # Side panel views
│   │   ├── charts/         # Chart components
│   │   └── ui/             # Radix UI primitives
│   ├── contexts/           # React contexts
│   ├── pages/              # Route pages
│   ├── routes.tsx          # Router configuration
│   └── App.tsx             # Root component
├── styles/
│   ├── fonts.css
│   └── theme.css           # Tailwind v4 theme
└── main.tsx                # Entry point
```

## 📋 Available Features

### Content Blocks
- **Section**: Rich text content with inline editing
- **Metric Card**: KPI displays with trend indicators
- **Chart**: Interactive visualizations (line, bar, area, pie)
- **Insight**: Highlighted key findings
- **List**: Bulleted/numbered lists
- **Image**: Image blocks with fallback
- **Video**: Video embeds
- **Infographic**: Visual data stories

### Side Panels
- **Provenance**: Document lineage and contributor tracking
- **Quality**: Real-time quality scoring with suggestions
- **Sources**: Source attribution with confidence scores
- **Analytics**: Engagement and activity metrics
- **Chat**: AI-powered document assistance

### Personalization
- **View Modes**: Visual, Balanced, Text-Heavy
- **Detail Levels**: Summary, Detailed
- **Quick Presets**: Executive, Analyst, Standard views
- **Version History**: Full document version tracking

## 🎨 Design System

- **Color Palette**: Professional slate-based system
- **Accent Color**: Indigo (submit buttons & AI avatars only)
- **Typography**: Consistent font hierarchy
- **Spacing**: Tailwind v4 spacing scale
- **Animations**: Smooth Motion-based transitions

## ⌨️ Keyboard Shortcuts

- `Cmd+K` - Command palette
- `Cmd+E` - Toggle Editor/Chat
- `Cmd+P` - Provenance panel
- `Cmd+Q` - Quality panel
- `Cmd+S` - Sources panel
- `Cmd+N` - Add new block
- `Cmd+D` - Duplicate block
- `Delete` - Delete selected block
- `?` - Show keyboard shortcuts

## 🤝 Collaboration Features

- Real-time collaborator presence
- Email-based invitations
- Collaborative editing indicators
- Team member avatars

## 📦 Build & Deploy

**Note**: This is a Figma Make project with a non-standard build setup.
- Do NOT run `vite build` or `npm run build`
- Do NOT create `index.html`
- The entrypoint is `__figma__entrypoint__.ts` (auto-generated)

## 🔧 Development Notes

### Protected Files
- `__figma__entrypoint__.ts` - Auto-generated, do not modify
- Theme tokens in `/src/styles/theme.css` - Only modify for design changes

### Font Imports
- All font imports must go in `/src/styles/fonts.css`
- Add imports at the top of the file only

### Component Architecture
- Main app: `src/app/App.tsx`
- Create new components in `src/app/components/`
- Use TypeScript for all files (`.tsx`)

## 📄 License

This project is part of the Living Artifacts platform.

---

Built with ❤️ using React, TypeScript, and Tailwind CSS
