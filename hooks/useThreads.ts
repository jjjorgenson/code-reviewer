'use client';

import { useState, useCallback } from 'react';
import type { SelectionRange, Thread, Message } from '@/types';

interface UseThreadsReturn {
  threads: Thread[];
  activeThreadId: string | null;
  activeThread: Thread | null;
  loadingThreadIds: Set<string>;
  isThreadLoading: (threadId: string) => boolean;
  setThreadLoading: (threadId: string, loading: boolean) => void;
  createThread: (selection: SelectionRange) => Thread;
  addMessage: (threadId: string, message: Omit<Message, 'id' | 'timestamp'>) => Message;
  setActiveThreadId: (id: string | null) => void;
  resolveThread: (threadId: string) => void;
  reopenThread: (threadId: string) => void;
  deleteThread: (threadId: string) => void;
  getThreadsForLine: (line: number) => Thread[];
}

export function useThreads(): UseThreadsReturn {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [loadingThreadIds, setLoadingThreadIds] = useState<Set<string>>(new Set());

  const activeThread = threads.find(t => t.id === activeThreadId) || null;

  const isThreadLoading = useCallback((threadId: string): boolean => {
    return loadingThreadIds.has(threadId);
  }, [loadingThreadIds]);

  const setThreadLoading = useCallback((threadId: string, loading: boolean) => {
    setLoadingThreadIds(prev => {
      const next = new Set(prev);
      if (loading) {
        next.add(threadId);
      } else {
        next.delete(threadId);
      }
      return next;
    });
  }, []);

  const createThread = useCallback((selection: SelectionRange): Thread => {
    const now = new Date();
    const newThread: Thread = {
      id: crypto.randomUUID(),
      selection: { ...selection },
      messages: [],
      status: 'open',
      createdAt: now,
      updatedAt: now,
    };

    setThreads(prev => [...prev, newThread]);
    setActiveThreadId(newThread.id);

    return newThread;
  }, []);

  const addMessage = useCallback((
    threadId: string,
    messageData: Omit<Message, 'id' | 'timestamp'>
  ): Message => {
    const message: Message = {
      ...messageData,
      id: crypto.randomUUID(),
      timestamp: new Date(),
    };

    setThreads(prev =>
      prev.map(t =>
        t.id === threadId
          ? { ...t, messages: [...t.messages, message], updatedAt: new Date() }
          : t
      )
    );

    return message;
  }, []);

  const resolveThread = useCallback((threadId: string) => {
    setThreads(prev =>
      prev.map(t =>
        t.id === threadId
          ? { ...t, status: 'resolved', updatedAt: new Date() }
          : t
      )
    );
  }, []);

  const reopenThread = useCallback((threadId: string) => {
    setThreads(prev =>
      prev.map(t =>
        t.id === threadId
          ? { ...t, status: 'open', updatedAt: new Date() }
          : t
      )
    );
  }, []);

  const deleteThread = useCallback((threadId: string) => {
    setThreads(prev => prev.filter(t => t.id !== threadId));
    if (activeThreadId === threadId) {
      setActiveThreadId(null);
    }
  }, [activeThreadId]);

  const getThreadsForLine = useCallback((line: number): Thread[] => {
    return threads.filter(
      t => line >= t.selection.startLine && line <= t.selection.endLine
    );
  }, [threads]);

  return {
    threads,
    activeThreadId,
    activeThread,
    loadingThreadIds,
    isThreadLoading,
    setThreadLoading,
    createThread,
    addMessage,
    setActiveThreadId,
    resolveThread,
    reopenThread,
    deleteThread,
    getThreadsForLine,
  };
}
