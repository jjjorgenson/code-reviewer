'use client';

import { useState } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ThreadCard } from './ThreadCard';
import { MessageBubble } from './MessageBubble';
import { ThreadInput } from './ThreadInput';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, MessageSquarePlus, Check, RotateCcw, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import type { Thread, SelectionRange } from '@/types';

interface ThreadPanelProps {
  threads: Thread[];
  activeThreadId: string | null;
  onSelectThread: (threadId: string) => void;
  onBackToList: () => void;
  onSendMessage: (message: string) => void;
  isLoading?: boolean;
  currentSelection: SelectionRange | null;
  onCreateThread: () => void;
  onResolveThread?: (threadId: string) => void;
  onReopenThread?: (threadId: string) => void;
  onDeleteThread?: (threadId: string) => void;
}

// Truncate text with a maximum character limit
function truncateCode(text: string, maxLength: number = 300): { text: string; isTruncated: boolean } {
  if (text.length <= maxLength) {
    return { text, isTruncated: false };
  }
  return { text: text.slice(0, maxLength), isTruncated: true };
}

export function ThreadPanel({
  threads,
  activeThreadId,
  onSelectThread,
  onBackToList,
  onSendMessage,
  isLoading,
  currentSelection,
  onCreateThread,
  onResolveThread,
  onReopenThread,
  onDeleteThread,
}: ThreadPanelProps) {
  const [isCodeExpanded, setIsCodeExpanded] = useState(false);
  const activeThread = threads.find((t) => t.id === activeThreadId);

  // Sort threads: open first, then by update time
  const sortedThreads = [...threads].sort((a, b) => {
    if (a.status !== b.status) {
      return a.status === 'open' ? -1 : 1;
    }
    return b.updatedAt.getTime() - a.updatedAt.getTime();
  });

  const openThreads = threads.filter(t => t.status === 'open');
  const resolvedThreads = threads.filter(t => t.status === 'resolved');

  // Show active thread conversation
  if (activeThread) {
    const { text: displayCode, isTruncated } = truncateCode(activeThread.selection.text);
    const showFullCode = isCodeExpanded || !isTruncated;

    return (
      <div className="h-full flex flex-col bg-card animate-in slide-in-from-right-2 duration-200">
        <div className="p-4 border-b flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={onBackToList} title="Back to thread list">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-semibold text-sm">Thread</h2>
                <Badge
                  variant={activeThread.status === 'open' ? 'default' : 'secondary'}
                  className="text-xs"
                >
                  {activeThread.status}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Lines {activeThread.selection.startLine}-{activeThread.selection.endLine}
                {activeThread.selection.endLine - activeThread.selection.startLine > 10 && (
                  <span className="ml-1">({activeThread.selection.endLine - activeThread.selection.startLine + 1} lines)</span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {activeThread.status === 'open' ? (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onResolveThread?.(activeThread.id)}
                title="Mark as resolved"
              >
                <Check className="h-4 w-4 text-green-500" />
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onReopenThread?.(activeThread.id)}
                title="Reopen thread"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                onDeleteThread?.(activeThread.id);
                onBackToList();
              }}
              title="Delete thread"
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        </div>

        <div className="p-3 border-b bg-muted/30">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs text-muted-foreground">Selected code:</p>
            {isTruncated && (
              <Button
                variant="ghost"
                size="sm"
                className="h-6 text-xs gap-1"
                onClick={() => setIsCodeExpanded(!isCodeExpanded)}
              >
                {isCodeExpanded ? (
                  <>
                    <ChevronUp className="h-3 w-3" />
                    Show less
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3 w-3" />
                    Show more
                  </>
                )}
              </Button>
            )}
          </div>
          <code className={`text-xs font-mono block overflow-y-auto whitespace-pre-wrap transition-all duration-200 ${showFullCode ? 'max-h-40' : 'max-h-16'}`}>
            {showFullCode ? activeThread.selection.text : displayCode}
            {!showFullCode && isTruncated && <span className="text-muted-foreground">...</span>}
          </code>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-4 space-y-3">
            {activeThread.messages.length === 0 && !isLoading && (
              <div className="text-center text-muted-foreground text-sm py-8 animate-in fade-in duration-300">
                <p>No messages yet.</p>
                <p className="text-xs mt-1">Ask a question about the selected code.</p>
              </div>
            )}
            {activeThread.messages.map((message, index) => (
              <div
                key={message.id}
                className="animate-in fade-in slide-in-from-bottom-2 duration-300"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <MessageBubble message={message} />
              </div>
            ))}
            {isLoading && (
              <div className="flex items-center gap-3 text-muted-foreground text-sm p-3 bg-muted/50 rounded-lg animate-in fade-in duration-300">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <span>AI is analyzing your code...</span>
              </div>
            )}
          </div>
        </ScrollArea>

        <ThreadInput
          onSubmit={onSendMessage}
          disabled={activeThread.status === 'resolved'}
          isLoading={isLoading}
          autoFocus={activeThread.messages.length === 0}
          placeholder={
            activeThread.status === 'resolved'
              ? 'Reopen thread to continue conversation'
              : 'Ask about this code... (Enter to send)'
          }
        />
      </div>
    );
  }

  // Show thread list
  return (
    <div className="h-full flex flex-col bg-card animate-in fade-in duration-200">
      <div className="p-4 border-b flex items-center justify-between">
        <div>
          <h2 className="font-semibold">Review Threads</h2>
          {threads.length > 0 && (
            <p className="text-xs text-muted-foreground">
              {openThreads.length} open, {resolvedThreads.length} resolved
            </p>
          )}
        </div>
        {currentSelection && (
          <Button size="sm" variant="outline" onClick={onCreateThread} className="gap-1">
            <MessageSquarePlus className="h-3 w-3" />
            New
          </Button>
        )}
      </div>

      <ScrollArea className="flex-1">
        {threads.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground animate-in fade-in duration-300">
            <MessageSquarePlus className="h-12 w-12 mx-auto mb-4 opacity-20" />
            <p className="text-sm font-medium">No threads yet</p>
            <p className="text-xs mt-2 max-w-[200px] mx-auto">
              Select code in the editor and click &ldquo;Ask AI&rdquo; to start a review thread
            </p>
          </div>
        ) : (
          <div className="p-2 space-y-2">
            {sortedThreads.map((thread, index) => (
              <div
                key={thread.id}
                className="animate-in fade-in slide-in-from-left-2 duration-200"
                style={{ animationDelay: `${index * 30}ms` }}
              >
                <ThreadCard
                  thread={thread}
                  isActive={thread.id === activeThreadId}
                  onClick={() => onSelectThread(thread.id)}
                />
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
