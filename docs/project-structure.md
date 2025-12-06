# Project Structure

This document outlines the recommended folder structure for the code reviewer application.

## Directory Tree

```
/
├── app/                          # Next.js App Router
│   ├── layout.tsx                # Root layout with providers
│   ├── page.tsx                  # Main editor page
│   ├── globals.css               # Global styles + Tailwind
│   └── api/
│       └── ai/
│           └── route.ts          # AI endpoint (Edge Function)
│
├── components/                   # React components
│   ├── Editor/
│   │   ├── CodeEditor.tsx        # Monaco Editor wrapper
│   │   ├── SelectionOverlay.tsx  # Visual selection highlighting
│   │   ├── LineGutter.tsx        # Line numbers + thread indicators
│   │   └── index.ts              # Barrel export
│   │
│   ├── Threads/
│   │   ├── ThreadPanel.tsx       # Side panel container
│   │   ├── ThreadList.tsx        # List of all threads
│   │   ├── ThreadCard.tsx        # Individual thread component
│   │   ├── MessageBubble.tsx     # User/AI message display
│   │   ├── ThreadInput.tsx       # Message input + submit
│   │   └── index.ts
│   │
│   ├── Toolbar/
│   │   ├── Toolbar.tsx           # Top action bar
│   │   ├── LanguageSelector.tsx  # Language dropdown
│   │   └── index.ts
│   │
│   └── ui/                       # shadcn/ui components
│       ├── button.tsx
│       ├── card.tsx
│       ├── textarea.tsx
│       └── ...
│
├── lib/                          # Core libraries
│   ├── ai/
│   │   ├── index.ts              # AI abstraction entry point
│   │   ├── types.ts              # TypeScript interfaces
│   │   ├── providers/
│   │   │   ├── openai.ts
│   │   │   ├── anthropic.ts
│   │   │   ├── ollama.ts
│   │   │   └── mock.ts
│   │   └── prompts/
│   │       └── code-review.ts    # Prompt templates
│   │
│   ├── supabase/
│   │   ├── client.ts             # Supabase client setup
│   │   ├── server.ts             # Server-side client
│   │   └── queries.ts            # Common database queries
│   │
│   └── utils/
│       ├── code-context.ts       # Extract surrounding code context
│       ├── language-detect.ts    # Auto-detect programming language
│       └── selection.ts          # Selection range utilities
│
├── hooks/                        # Custom React hooks
│   ├── useThreads.ts             # Thread CRUD + real-time
│   ├── useSelection.ts           # Code selection state
│   ├── useAI.ts                  # AI interaction hook
│   └── useEditor.ts              # Monaco editor state
│
├── types/                        # TypeScript types
│   ├── index.ts                  # Barrel export
│   ├── database.ts               # Supabase types
│   └── editor.ts                 # Editor-specific types
│
├── stores/                       # State management (if using Zustand)
│   ├── editor-store.ts           # Editor state
│   └── thread-store.ts           # Thread state
│
├── docs/                         # Documentation
│   ├── architecture-overview.md
│   ├── ai-abstraction.md
│   ├── database-schema.md
│   ├── project-structure.md      # This file
│   ├── scaling-notes.md
│   └── development-plan.md
│
├── public/                       # Static assets
│   └── ...
│
├── .env.local                    # Environment variables (gitignored)
├── .env.example                  # Example env file
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.js
└── README.md
```

## Key Files Explained

### App Router (`/app`)

| File | Purpose |
|------|---------|
| `layout.tsx` | Root layout with Supabase provider, global styles |
| `page.tsx` | Main application page with editor + thread panel |
| `api/ai/route.ts` | Edge function for AI requests |

### Components

#### Editor Components

| Component | Purpose |
|-----------|---------|
| `CodeEditor.tsx` | Wraps Monaco Editor, handles content changes |
| `SelectionOverlay.tsx` | Highlights selected code ranges |
| `LineGutter.tsx` | Shows line numbers + thread indicators (dots/badges) |

#### Thread Components

| Component | Purpose |
|-----------|---------|
| `ThreadPanel.tsx` | Side panel container, manages active thread |
| `ThreadList.tsx` | Lists all threads, click to navigate |
| `ThreadCard.tsx` | Displays single thread with messages |
| `MessageBubble.tsx` | Renders user or AI message with markdown |
| `ThreadInput.tsx` | Text input for new messages |

### Libraries (`/lib`)

#### AI Abstraction

See [AI Abstraction documentation](./ai-abstraction.md) for details.

```
lib/ai/
├── index.ts          # getAI(), getProvider() exports
├── types.ts          # AIProvider, ChatParams, etc.
├── providers/        # Provider implementations
└── prompts/          # Prompt templates
```

#### Supabase

```typescript
// lib/supabase/client.ts
import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@/types/database';

export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

```typescript
// lib/supabase/queries.ts
export async function getFileWithThreads(supabase: SupabaseClient, fileId: string) {
  return supabase
    .from('code_files')
    .select('*, threads(*, messages(*))')
    .eq('id', fileId)
    .single();
}
```

### Hooks

| Hook | Purpose |
|------|---------|
| `useThreads` | Manages thread state, CRUD operations, real-time updates |
| `useSelection` | Tracks current code selection, provides selection details |
| `useAI` | Handles AI API calls, loading states, error handling |
| `useEditor` | Monaco editor instance, content, language |

### Example Hook Implementation

```typescript
// hooks/useThreads.ts
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Thread, Message } from '@/types';

export function useThreads(fileId: string | null) {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    if (!fileId) return;
    
    // Initial fetch
    const fetchThreads = async () => {
      const { data } = await supabase
        .from('threads')
        .select('*, messages(*)')
        .eq('file_id', fileId)
        .order('created_at', { ascending: true });
      
      setThreads(data || []);
      setLoading(false);
    };

    fetchThreads();

    // Real-time subscription
    const channel = supabase
      .channel(`threads:${fileId}`)
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'threads', filter: `file_id=eq.${fileId}` },
        () => fetchThreads()
      )
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'messages' },
        () => fetchThreads()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fileId]);

  const createThread = async (selection: SelectionRange, initialMessage: string) => {
    // Implementation
  };

  const addMessage = async (threadId: string, content: string, role: 'user' | 'assistant') => {
    // Implementation
  };

  const resolveThread = async (threadId: string) => {
    // Implementation
  };

  return { threads, loading, createThread, addMessage, resolveThread };
}
```

## State Management Options

### Option A: React Context + Hooks (Recommended for prototype)

Simple, built-in, good enough for this scale.

```typescript
// Simple context for shared state
const EditorContext = createContext<EditorState | null>(null);
const ThreadContext = createContext<ThreadState | null>(null);
```

### Option B: Zustand (If state gets complex)

```typescript
// stores/thread-store.ts
import { create } from 'zustand';

interface ThreadStore {
  threads: Thread[];
  activeThreadId: string | null;
  setActiveThread: (id: string) => void;
  addThread: (thread: Thread) => void;
}

export const useThreadStore = create<ThreadStore>((set) => ({
  threads: [],
  activeThreadId: null,
  setActiveThread: (id) => set({ activeThreadId: id }),
  addThread: (thread) => set((state) => ({ 
    threads: [...state.threads, thread] 
  })),
}));
```

## Import Conventions

```typescript
// Recommended import order
import { useState, useEffect } from 'react';           // React
import { useRouter } from 'next/navigation';           // Next.js
import { Button } from '@/components/ui/button';       // UI components
import { CodeEditor } from '@/components/Editor';      // Feature components
import { useThreads } from '@/hooks/useThreads';       // Hooks
import { getAI } from '@/lib/ai';                      // Libraries
import type { Thread } from '@/types';                 // Types
```

## File Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Components | PascalCase | `ThreadCard.tsx` |
| Hooks | camelCase with `use` prefix | `useThreads.ts` |
| Utils | kebab-case | `code-context.ts` |
| Types | camelCase | `database.ts` |
| API routes | lowercase | `route.ts` |

