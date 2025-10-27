---
description: Repository Information Overview
alwaysApply: true
---

# Lotion AI Information

## Summary
Lotion is a powerful AI-assisted note-taking application for learners. It allows users to organize courses, subjects, and pages, manage tasks, and leverage AI to format and improve notes. The application is built with React and TypeScript, using Vite as the build tool.

## Structure
- **components/**: React components for UI elements (modals, sidebars, editors)
- **context/**: React context providers for state management
- **hooks/**: Custom React hooks
- **services/**: API services including Gemini AI integration
- **utils/**: Utility functions for date handling and markdown parsing

## Language & Runtime
**Language**: TypeScript/JavaScript
**Version**: ES2022 target
**Build System**: Vite
**Package Manager**: npm

## Dependencies
**Main Dependencies**:
- React v19.2.0
- React DOM v19.2.0
- @google/genai v1.27.0 (Google Gemini AI integration)
- React Router DOM v7.9.4
- date-fns v4.1.0

**Development Dependencies**:
- TypeScript v5.8.2
- Vite v6.2.0
- @vitejs/plugin-react v5.0.0
- @types/node v22.14.0

## Build & Installation
```bash
# Install dependencies
npm install

# Set up environment variables
# Create .env.local file with GEMINI_API_KEY

# Development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Application Features
**Core Features**:
- Markdown editor with real-time preview
- AI-powered text improvements (improve, shorten, expand)
- Task management with Kanban board
- Calendar view for scheduling
- Class organization system
- Quick switcher (Cmd/Ctrl+K)
- Dark/light theme with customizable accent colors

**AI Integration**:
- Uses Google Gemini AI (models: gemini-2.5-flash, imagen-4.0-generate-001)
- Text transformation capabilities
- Image generation

## Entry Points
**Main Entry**: index.tsx (React application entry)
**Router Setup**: App.tsx (React Router configuration)
**State Management**: context/LotionContext.tsx (application state)