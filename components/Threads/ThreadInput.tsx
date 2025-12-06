'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Send, Loader2 } from 'lucide-react';

interface ThreadInputProps {
  onSubmit: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
  autoFocus?: boolean;
  isLoading?: boolean;
}

export function ThreadInput({
  onSubmit,
  disabled,
  placeholder,
  autoFocus = false,
  isLoading = false,
}: ThreadInputProps) {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-focus when requested
  useEffect(() => {
    if (autoFocus && textareaRef.current && !disabled) {
      textareaRef.current.focus();
    }
  }, [autoFocus, disabled]);

  const handleSubmit = useCallback(() => {
    if (value.trim() && !disabled && !isLoading) {
      onSubmit(value.trim());
      setValue('');
    }
  }, [value, disabled, isLoading, onSubmit]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      // Submit on Enter (without shift) or Cmd/Ctrl+Enter
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      } else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit]
  );

  const isDisabled = disabled || isLoading;

  return (
    <div className="flex gap-2 p-4 border-t bg-card/50">
      <div className="flex-1 relative">
        <Textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder || 'Ask about this code... (Enter to send)'}
          disabled={isDisabled}
          className="min-h-[60px] resize-none pr-2"
          rows={2}
        />
      </div>
      <Button
        onClick={handleSubmit}
        disabled={isDisabled || !value.trim()}
        size="icon"
        className="flex-shrink-0 self-end h-10 w-10"
        title="Send message (Enter)"
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Send className="h-4 w-4" />
        )}
      </Button>
    </div>
  );
}
