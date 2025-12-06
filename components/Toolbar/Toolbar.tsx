'use client';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Code2, MessageSquare, Sparkles } from 'lucide-react';

interface ToolbarProps {
  language: string;
  onLanguageChange: (language: string) => void;
  threadCount: number;
  hasSelection: boolean;
  onAskAI: () => void;
}

const LANGUAGES = [
  { value: 'typescript', label: 'TypeScript' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'python', label: 'Python' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
  { value: 'java', label: 'Java' },
  { value: 'csharp', label: 'C#' },
  { value: 'cpp', label: 'C++' },
  { value: 'ruby', label: 'Ruby' },
  { value: 'php', label: 'PHP' },
  { value: 'swift', label: 'Swift' },
  { value: 'kotlin', label: 'Kotlin' },
  { value: 'sql', label: 'SQL' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'json', label: 'JSON' },
  { value: 'yaml', label: 'YAML' },
  { value: 'markdown', label: 'Markdown' },
];

export function Toolbar({
  language,
  onLanguageChange,
  threadCount,
  hasSelection,
  onAskAI,
}: ToolbarProps) {
  return (
    <div className="h-14 border-b bg-card flex items-center justify-between px-4">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Code2 className="h-5 w-5 text-primary" />
          <span className="font-semibold text-lg">AI Code Reviewer</span>
        </div>

        <div className="h-6 w-px bg-border" />

        <select
          value={language}
          onChange={(e) => onLanguageChange(e.target.value)}
          className="bg-secondary text-secondary-foreground px-3 py-1.5 rounded-md text-sm border-0 focus:ring-2 focus:ring-ring cursor-pointer"
        >
          {LANGUAGES.map((lang) => (
            <option key={lang.value} value={lang.value}>
              {lang.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-3">
        {threadCount > 0 && (
          <Badge variant="secondary" className="gap-1">
            <MessageSquare className="h-3 w-3" />
            {threadCount} thread{threadCount !== 1 ? 's' : ''}
          </Badge>
        )}

        <div className="relative group">
          <Button
            onClick={onAskAI}
            disabled={!hasSelection}
            size="sm"
            className="gap-2"
          >
            <Sparkles className="h-4 w-4" />
            Ask AI
          </Button>
          {!hasSelection && (
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-popover text-popover-foreground text-xs rounded-md shadow-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border">
              Select code in the editor first
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
