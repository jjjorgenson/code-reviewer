'use client';

import { useState, useCallback, useEffect } from 'react';
import { CodeEditor } from '@/components/Editor';
import { ThreadPanel } from '@/components/Threads';
import { Toolbar } from '@/components/Toolbar';
import { ToastContainer, useToast } from '@/components/ui/toast';
import { useAI } from '@/hooks/useAI';
import { useThreads } from '@/hooks/useThreads';
import type { SelectionRange, Thread } from '@/types';
import type { AIMessage } from '@/lib/ai/types';

const SAMPLE_CODE = `// Welcome to AI Code Reviewer!
// Select any code and click "Ask AI" to start a review thread.

function calculateFactorial(n: number): number {
  if (n < 0) {
    throw new Error("Factorial is not defined for negative numbers");
  }
  if (n === 0 || n === 1) {
    return 1;
  }
  return n * calculateFactorial(n - 1);
}

// Try selecting this function and asking:
// "Is this implementation efficient?"
// "What edge cases should I handle?"
// "How can I improve this code?"

async function fetchUserData(userId: string) {
  const response = await fetch(\`/api/users/\${userId}\`);
  const data = await response.json();
  return data;
}

class UserService {
  private cache = new Map<string, any>();

  async getUser(id: string) {
    if (this.cache.has(id)) {
      return this.cache.get(id);
    }
    const user = await fetchUserData(id);
    this.cache.set(id, user);
    return user;
  }
}
`;

export default function Home() {
  const [code, setCode] = useState(SAMPLE_CODE);
  const [language, setLanguage] = useState('typescript');
  const [selection, setSelection] = useState<SelectionRange | null>(null);

  const { toasts, dismissToast, showError, showSuccess } = useToast();

  const {
    threads,
    activeThreadId,
    activeThread,
    isThreadLoading,
    setThreadLoading,
    createThread,
    addMessage,
    setActiveThreadId,
    resolveThread,
    reopenThread,
    deleteThread,
  } = useThreads();

  const { sendMessage, error: aiError, clearError } = useAI();

  // Show toast when AI error occurs
  useEffect(() => {
    if (aiError) {
      showError(aiError);
      clearError();
    }
  }, [aiError, showError, clearError]);

  const handleSelectionChange = useCallback((newSelection: SelectionRange | null) => {
    setSelection(newSelection);
  }, []);

  const handleAskAI = useCallback(() => {
    if (!selection) return;
    createThread(selection);
  }, [selection, createThread]);

  const handleSendMessage = useCallback(async (content: string, threadId: string, thread: Thread) => {
    // Add user message to thread
    addMessage(threadId, {
      role: 'user',
      content,
    });

    // Set loading state for this specific thread
    setThreadLoading(threadId, true);

    try {
      // Build AI messages from thread history
      const aiMessages: AIMessage[] = [
        ...thread.messages.map(m => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
        })),
        { role: 'user' as const, content },
      ];

      // Call AI API
      const aiResponseContent = await sendMessage({
        messages: aiMessages,
        context: {
          fullCode: code,
          selectedCode: thread.selection.text,
          selectionRange: {
            startLine: thread.selection.startLine,
            endLine: thread.selection.endLine,
            startColumn: thread.selection.startColumn,
            endColumn: thread.selection.endColumn,
          },
          language,
        },
      });

      // Add AI response to thread
      addMessage(threadId, {
        role: 'assistant',
        content: aiResponseContent,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      // Add error message to thread
      addMessage(threadId, {
        role: 'assistant',
        content: `Sorry, I encountered an error: ${errorMessage}. Please try again.`,
      });
      showError(`AI request failed: ${errorMessage}`);
    } finally {
      // Clear loading state for this thread
      setThreadLoading(threadId, false);
    }
  }, [code, language, sendMessage, addMessage, setThreadLoading, showError]);

  // Wrapper to pass current thread context
  const handleSendMessageWrapper = useCallback((content: string) => {
    if (!activeThreadId || !activeThread) return;
    handleSendMessage(content, activeThreadId, activeThread);
  }, [activeThreadId, activeThread, handleSendMessage]);

  const handleBackToList = useCallback(() => {
    setActiveThreadId(null);
  }, [setActiveThreadId]);

  const handleThreadClick = useCallback((threadId: string) => {
    setActiveThreadId(threadId);
  }, [setActiveThreadId]);

  const handleResolveThread = useCallback((threadId: string) => {
    resolveThread(threadId);
    showSuccess('Thread marked as resolved');
  }, [resolveThread, showSuccess]);

  const handleDeleteThread = useCallback((threadId: string) => {
    deleteThread(threadId);
    showSuccess('Thread deleted');
  }, [deleteThread, showSuccess]);

  // Check if the active thread is loading
  const isActiveThreadLoading = activeThreadId ? isThreadLoading(activeThreadId) : false;

  return (
    <main className="h-screen flex flex-col bg-background">
      <Toolbar
        language={language}
        onLanguageChange={setLanguage}
        threadCount={threads.length}
        hasSelection={selection !== null}
        onAskAI={handleAskAI}
      />

      <div className="flex-1 flex min-h-0">
        <div className="flex-1 border-r">
          <CodeEditor
            value={code}
            onChange={setCode}
            language={language}
            onSelectionChange={handleSelectionChange}
            threads={threads}
            activeThreadId={activeThreadId}
            onThreadClick={handleThreadClick}
          />
        </div>

        <div className="w-96 flex-shrink-0">
          <ThreadPanel
            threads={threads}
            activeThreadId={activeThreadId}
            onSelectThread={setActiveThreadId}
            onBackToList={handleBackToList}
            onSendMessage={handleSendMessageWrapper}
            isLoading={isActiveThreadLoading}
            currentSelection={selection}
            onCreateThread={handleAskAI}
            onResolveThread={handleResolveThread}
            onReopenThread={reopenThread}
            onDeleteThread={handleDeleteThread}
          />
        </div>
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </main>
  );
}
