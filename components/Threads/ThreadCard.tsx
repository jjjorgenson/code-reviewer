'use client';

import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MessageSquare } from 'lucide-react';
import type { Thread } from '@/types';
import { cn } from '@/lib/utils';

interface ThreadCardProps {
  thread: Thread;
  isActive: boolean;
  onClick: () => void;
}

export function ThreadCard({ thread, isActive, onClick }: ThreadCardProps) {
  const messageCount = thread.messages.length;
  const previewText = thread.selection.text.slice(0, 50) +
    (thread.selection.text.length > 50 ? '...' : '');

  return (
    <Card
      className={cn(
        'cursor-pointer transition-colors hover:bg-accent/50',
        isActive && 'ring-2 ring-primary bg-accent/30'
      )}
      onClick={onClick}
    >
      <CardHeader className="py-3 px-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge variant={thread.status === 'open' ? 'default' : 'secondary'} className="text-xs">
              Lines {thread.selection.startLine}-{thread.selection.endLine}
            </Badge>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground text-xs">
            <MessageSquare className="h-3 w-3" />
            {messageCount}
          </div>
        </div>
      </CardHeader>
      <CardContent className="py-2 px-4 pt-0">
        <code className="text-xs text-muted-foreground font-mono block truncate">
          {previewText}
        </code>
      </CardContent>
    </Card>
  );
}
