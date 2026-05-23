import { createBrowserRouter } from "react-router";
import Editor from "./pages/Editor";
import ChatLanding from "./pages/ChatLanding";
import { DocumentProvider } from "./contexts/DocumentContext";
import { SourceProvider } from "./contexts/SourceContext";
import { ChatProvider } from "./contexts/ChatContext";
import { useState } from "react";

// Wrapper to ensure DocumentProvider, SourceProvider and ChatProvider are always present
function EditorWithProvider() {
  const [sidePanelView, setSidePanelView] = useState<'provenance' | 'quality' | 'sources' | 'analytics' | 'chat' | null>(null);

  const handleSourceClick = () => {
    // This will be passed down to open the sources panel
    setSidePanelView('sources');
  };

  return (
    <DocumentProvider>
      <SourceProvider onSourceClick={handleSourceClick}>
        <ChatProvider>
          <Editor sidePanelView={sidePanelView} onPanelChange={setSidePanelView} />
        </ChatProvider>
      </SourceProvider>
    </DocumentProvider>
  );
}

// Error boundary component
function RootErrorBoundary() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-slate-800 mb-2">Something went wrong</h1>
        <p className="text-slate-600 mb-4">Please refresh the page to continue.</p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
        >
          Refresh Page
        </button>
      </div>
    </div>
  );
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <ChatLanding />,
    errorElement: <RootErrorBoundary />,
  },
  {
    path: "/document",
    element: <EditorWithProvider />,
    errorElement: <RootErrorBoundary />,
  },
]);