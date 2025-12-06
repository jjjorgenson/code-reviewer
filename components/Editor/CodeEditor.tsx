'use client';

import Editor, { OnMount } from '@monaco-editor/react';
import { useCallback, useRef, useEffect } from 'react';
import type { SelectionRange, Thread } from '@/types';
import type * as Monaco from 'monaco-editor';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language: string;
  onSelectionChange: (selection: SelectionRange | null) => void;
  threads?: Thread[];
  activeThreadId?: string | null;
  onThreadClick?: (threadId: string) => void;
}

export function CodeEditor({
  value,
  onChange,
  language,
  onSelectionChange,
  threads = [],
  activeThreadId,
  onThreadClick,
}: CodeEditorProps) {
  const editorRef = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<typeof Monaco | null>(null);
  const decorationsRef = useRef<string[]>([]);

  const handleEditorMount: OnMount = useCallback((editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    // Listen for selection changes
    editor.onDidChangeCursorSelection(() => {
      const selection = editor.getSelection();

      if (selection && !selection.isEmpty()) {
        const model = editor.getModel();
        if (model) {
          const selectedText = model.getValueInRange(selection);
          onSelectionChange({
            startLine: selection.startLineNumber,
            endLine: selection.endLineNumber,
            startColumn: selection.startColumn,
            endColumn: selection.endColumn,
            text: selectedText,
          });
        }
      } else {
        onSelectionChange(null);
      }
    });

    // Listen for clicks on the glyph margin
    editor.onMouseDown((e) => {
      if (e.target.type === monaco.editor.MouseTargetType.GUTTER_GLYPH_MARGIN) {
        const lineNumber = e.target.position?.lineNumber;
        if (lineNumber && onThreadClick) {
          // Find thread for this line
          const threadForLine = threads.find(
            t => lineNumber >= t.selection.startLine && lineNumber <= t.selection.endLine
          );
          if (threadForLine) {
            onThreadClick(threadForLine.id);
          }
        }
      }
    });
  }, [onSelectionChange, threads, onThreadClick]);

  // Update decorations when threads change
  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;

    if (!editor || !monaco) return;

    const decorations: Monaco.editor.IModelDeltaDecoration[] = threads.map(thread => ({
      range: new monaco.Range(
        thread.selection.startLine,
        1,
        thread.selection.endLine,
        1
      ),
      options: {
        isWholeLine: true,
        linesDecorationsClassName: thread.id === activeThreadId
          ? 'thread-indicator-active'
          : thread.status === 'resolved'
            ? 'thread-indicator-resolved'
            : 'thread-indicator',
        className: thread.id === activeThreadId
          ? 'thread-highlight-active'
          : thread.status === 'resolved'
            ? 'thread-highlight-resolved'
            : 'thread-highlight',
        glyphMarginClassName: thread.id === activeThreadId
          ? 'thread-glyph-active'
          : thread.status === 'resolved'
            ? 'thread-glyph-resolved'
            : 'thread-glyph',
        glyphMarginHoverMessage: {
          value: `**Thread** (Lines ${thread.selection.startLine}-${thread.selection.endLine})\n\n${thread.messages.length} message(s) - ${thread.status}`,
        },
      },
    }));

    decorationsRef.current = editor.deltaDecorations(
      decorationsRef.current,
      decorations
    );
  }, [threads, activeThreadId]);

  const handleChange = useCallback((newValue: string | undefined) => {
    onChange(newValue || '');
  }, [onChange]);

  // Method to scroll to a specific line (exposed for navigation)
  const scrollToLine = useCallback((lineNumber: number) => {
    const editor = editorRef.current;
    if (editor) {
      editor.revealLineInCenter(lineNumber);
      editor.setPosition({ lineNumber, column: 1 });
      editor.focus();
    }
  }, []);

  return (
    <Editor
      height="100%"
      language={language}
      value={value}
      onChange={handleChange}
      onMount={handleEditorMount}
      theme="vs-dark"
      options={{
        minimap: { enabled: false },
        fontSize: 14,
        lineNumbers: 'on',
        glyphMargin: true,
        folding: true,
        wordWrap: 'on',
        automaticLayout: true,
        scrollBeyondLastLine: false,
        padding: { top: 16, bottom: 16 },
        renderLineHighlight: 'all',
        cursorBlinking: 'smooth',
        smoothScrolling: true,
      }}
      loading={
        <div className="flex items-center justify-center h-full text-muted-foreground">
          Loading editor...
        </div>
      }
    />
  );
}

// Export a hook to get the scroll function
export function useEditorRef() {
  const editorRef = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null);

  const scrollToLine = useCallback((lineNumber: number) => {
    if (editorRef.current) {
      editorRef.current.revealLineInCenter(lineNumber);
      editorRef.current.setPosition({ lineNumber, column: 1 });
      editorRef.current.focus();
    }
  }, []);

  return { editorRef, scrollToLine };
}
