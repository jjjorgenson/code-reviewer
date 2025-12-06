# Development Plan

A phased approach to building the AI Code Reviewer, optimized for the ~5-6 hour timeline mentioned in the spec.

## Overview

| Phase | Focus | Time | Priority |
|-------|-------|------|----------|
| Phase 1 | Core UI | 1-1.5 hrs | Must Have |
| Phase 2 | AI Integration | 1.5-2 hrs | Must Have |
| Phase 3 | Multiple Threads | 1-1.5 hrs | Must Have |
| Phase 4 | Polish & Docs | 0.5-1 hr | Must Have |
| Bonus | Extra Features | As time allows | Nice to Have |

---

## Phase 1: Core UI (1-1.5 hours)

### Goals
- Working code editor with syntax highlighting
- Ability to select code
- Basic thread panel structure
- Clean, developer-focused UI

### Tasks

#### 1.1 Project Setup (15 min)
```bash
npx create-next-app@latest code-reviewer --typescript --tailwind --app
cd code-reviewer
npx shadcn@latest init
npx shadcn@latest add button card textarea input badge scroll-area
npm install @monaco-editor/react
```

#### 1.2 Monaco Editor Integration (20 min)
```typescript
// components/Editor/CodeEditor.tsx
'use client';

import Editor from '@monaco-editor/react';
import { useState } from 'react';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language: string;
  onSelectionChange: (selection: SelectionRange | null) => void;
}

export function CodeEditor({ value, onChange, language, onSelectionChange }: CodeEditorProps) {
  const handleEditorMount = (editor: any, monaco: any) => {
    editor.onDidChangeCursorSelection((e: any) => {
      const selection = editor.getSelection();
      if (selection && !selection.isEmpty()) {
        onSelectionChange({
          startLine: selection.startLineNumber,
          endLine: selection.endLineNumber,
          text: editor.getModel().getValueInRange(selection),
        });
      } else {
        onSelectionChange(null);
      }
    });
  };

  return (
    <Editor
      height="100%"
      language={language}
      value={value}
      onChange={(v) => onChange(v || '')}
      onMount={handleEditorMount}
      theme="vs-dark"
      options={{
        minimap: { enabled: false },
        fontSize: 14,
        lineNumbers: 'on',
        glyphMargin: true,
        folding: true,
      }}
    />
  );
}
```

#### 1.3 Basic Layout (20 min)
```typescript
// app/page.tsx
export default function Home() {
  return (
    <main className="h-screen flex flex-col">
      <Toolbar />
      <div className="flex-1 flex">
        <div className="flex-1 border-r">
          <CodeEditor />
        </div>
        <div className="w-96">
          <ThreadPanel />
        </div>
      </div>
    </main>
  );
}
```

#### 1.4 Thread Panel Shell (20 min)
```typescript
// components/Threads/ThreadPanel.tsx
export function ThreadPanel({ threads, activeThread, onSelectThread }) {
  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b">
        <h2 className="font-semibold">Review Threads</h2>
      </div>
      <ScrollArea className="flex-1">
        {threads.map(thread => (
          <ThreadCard key={thread.id} thread={thread} />
        ))}
      </ScrollArea>
    </div>
  );
}
```

### Phase 1 Deliverable
- User can type/paste code
- Syntax highlighting works
- Can select code and see selection highlighted
- Thread panel visible (empty for now)

---

## Phase 2: AI Integration (1.5-2 hours)

### Goals
- AI provider abstraction layer
- Working AI endpoint
- Display AI responses inline
- Mock provider for testing

### Tasks

#### 2.1 AI Abstraction Layer (30 min)
Create files as documented in [AI Abstraction](./ai-abstraction.md):
- `lib/ai/types.ts`
- `lib/ai/index.ts`
- `lib/ai/providers/mock.ts`
- `lib/ai/providers/openai.ts`
- `lib/ai/prompts/code-review.ts`

#### 2.2 API Route (15 min)
```typescript
// app/api/ai/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getAI } from '@/lib/ai';

export const runtime = 'edge';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const response = await getAI().chat(body);
    return NextResponse.json(response);
  } catch (error) {
    return NextResponse.json({ error: 'AI request failed' }, { status: 500 });
  }
}
```

#### 2.3 useAI Hook (20 min)
```typescript
// hooks/useAI.ts
export function useAI() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = async (params: ChatParams): Promise<string> => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      const data = await res.json();
      return data.content;
    } catch (e) {
      setError('Failed to get AI response');
      throw e;
    } finally {
      setLoading(false);
    }
  };

  return { sendMessage, loading, error };
}
```

#### 2.4 Connect UI to AI (30 min)
- Add "Ask AI" button that appears when code is selected
- Create thread input component
- Display AI response in thread

### Phase 2 Deliverable
- Select code → Click "Ask AI" → Type question → Get response
- Mock provider works without API key
- OpenAI works with API key

---

## Phase 3: Multiple Threads (1-1.5 hours)

### Goals
- Support multiple independent threads
- Visual indicators for code with threads
- Thread navigation
- Conversation continuity

### Tasks

#### 3.1 Thread State Management (30 min)
```typescript
// hooks/useThreads.ts
interface Thread {
  id: string;
  selection: SelectionRange;
  messages: Message[];
  status: 'open' | 'resolved';
}

export function useThreads() {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);

  const createThread = (selection: SelectionRange) => {
    const newThread: Thread = {
      id: crypto.randomUUID(),
      selection,
      messages: [],
      status: 'open',
    };
    setThreads(prev => [...prev, newThread]);
    setActiveThreadId(newThread.id);
    return newThread;
  };

  const addMessage = (threadId: string, message: Message) => {
    setThreads(prev => prev.map(t => 
      t.id === threadId 
        ? { ...t, messages: [...t.messages, message] }
        : t
    ));
  };

  return { threads, activeThreadId, createThread, addMessage, setActiveThreadId };
}
```

#### 3.2 Visual Thread Indicators (20 min)
```typescript
// Add decorations to Monaco for lines with threads
const decorations = threads.map(thread => ({
  range: new monaco.Range(
    thread.selection.startLine, 1,
    thread.selection.endLine, 1
  ),
  options: {
    isWholeLine: true,
    linesDecorationsClassName: 'thread-indicator',
    className: 'thread-highlight',
  },
}));
```

#### 3.3 Thread List & Navigation (20 min)
- Click thread → Jump to code location
- Click thread → Show conversation
- Badge showing message count

#### 3.4 Conversation Continuity (20 min)
- Follow-up messages in same thread
- Pass conversation history to AI
- Scroll to new messages

### Phase 3 Deliverable
- Multiple threads can exist
- Each thread has independent conversation
- Visual indicators show which code has threads
- Can click to navigate between threads

---

## Phase 4: Polish & Documentation (0.5-1 hour)

### Goals
- Handle edge cases
- Clean up UI
- Write README
- Final testing

### Tasks

#### 4.1 Edge Cases (15 min)
- Empty code
- Very long selections
- No selection when asking AI
- API errors

#### 4.2 UI Polish (15 min)
- Loading states
- Error messages
- Empty states
- Responsive layout (if time)

#### 4.3 README (20 min)
```markdown
# AI Code Reviewer

## Quick Start
npm install
cp .env.example .env.local  # Add your OpenAI key
npm run dev

## Features
- Paste code, select sections, get AI feedback
- Multiple independent conversation threads
- Supports any programming language

## Architecture
[Link to docs]

## Trade-offs Made
- In-memory storage (no persistence for MVP)
- Single file only (no multi-file support)
- No auth (anyone can use)

## What I'd Do Differently
- Add Supabase for persistence
- Implement streaming responses
- Add suggested code changes with diff view

## AI Tools Used
- [Describe how you used AI]
```

#### 4.4 Final Testing (10 min)
- Test happy path
- Test with mock provider
- Test with OpenAI
- Verify all threads work

---

## Bonus Features (If Time Allows)

### Priority Order

1. **Streaming Responses** (30 min)
   - Real-time AI output as it generates
   - Better UX for long responses

2. **Language Auto-Detection** (15 min)
   ```typescript
   import { detect } from 'language-detect';
   const language = detect(code);
   ```

3. **Supabase Integration** (45 min)
   - Persistence across sessions
   - Share reviews via URL

4. **Suggested Code Changes** (45 min)
   - AI proposes actual code edits
   - Show diff view
   - "Apply" button

5. **Export Summary** (20 min)
   - Generate markdown report
   - All threads + AI feedback

---

## Environment Setup Checklist

```bash
# .env.local
AI_PROVIDER=mock                    # Start with mock, switch to openai
OPENAI_API_KEY=sk-...              # Only needed if AI_PROVIDER=openai

# Optional: Supabase (Phase 2+)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

## Quick Commands

```bash
# Development
npm run dev

# Type checking
npm run type-check

# Build
npm run build

# Start with OpenAI
AI_PROVIDER=openai npm run dev
```

---

## Definition of Done

### Must Have (MVP)
- [ ] Code editor with syntax highlighting
- [ ] Select code → Ask AI → Get response
- [ ] Multiple independent threads
- [ ] Clean, usable UI
- [ ] Works with mock provider (no API key needed)
- [ ] Works with OpenAI (when key provided)
- [ ] README with setup instructions

### Nice to Have
- [ ] Thread indicators on editor gutter
- [ ] Streaming responses
- [ ] Language detection
- [ ] Persistence (localStorage or Supabase)
- [ ] Export functionality

