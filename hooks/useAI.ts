'use client';

import { useState, useCallback } from 'react';
import type { ChatParams, ChatResponse, CodeContext, AIMessage } from '@/lib/ai/types';

interface UseAIReturn {
  sendMessage: (params: SendMessageParams) => Promise<string>;
  loading: boolean;
  error: string | null;
  clearError: () => void;
}

interface SendMessageParams {
  messages: AIMessage[];
  context: CodeContext;
  temperature?: number;
  maxTokens?: number;
}

export function useAI(): UseAIReturn {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = useCallback(async (params: SendMessageParams): Promise<string> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(params satisfies ChatParams),
      });

      const data: ChatResponse | { error: string } = await response.json();

      if (!response.ok) {
        const errorMessage = 'error' in data ? data.error : 'Failed to get AI response';
        throw new Error(errorMessage);
      }

      if ('error' in data) {
        throw new Error(data.error);
      }

      return data.content;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    sendMessage,
    loading,
    error,
    clearError,
  };
}
