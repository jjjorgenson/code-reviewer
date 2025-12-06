# Phase Prompts for Claude Code

Copy-paste these into Claude Code as you complete each phase.

---

## ✅ Phase 1: Core UI (Already Running)

```
@dev Implement Phase 1: Core UI for the AI Code Reviewer

## Context
Read docs/development-plan.md, docs/architecture-overview.md, and docs/project-structure.md for full specifications.

## Tasks (Phase 1: 1-1.5 hours)

1. **Project Setup** - Initialize Next.js 14 with TypeScript, Tailwind, and shadcn/ui:
   - npx create-next-app@latest . --typescript --tailwind --app --src-dir=false
   - Install Monaco Editor and shadcn components (button, card, textarea, input, badge, scroll-area)

2. **Monaco Editor Integration** - Create components/Editor/CodeEditor.tsx:
   - Wrap Monaco with selection change detection
   - Capture selected text, line range, and full code context
   - VS Dark theme, line numbers, glyph margin enabled

3. **Basic Layout** - Create the main page layout:
   - Full height flex layout
   - Code editor on left (flex-1)
   - Thread panel on right (w-96)
   - Top toolbar

4. **Thread Panel Shell** - Create components/Threads/ThreadPanel.tsx:
   - Scrollable thread list container
   - Thread card component structure
   - Empty state for "no threads yet"

## Deliverables
- Working Monaco editor with syntax highlighting
- Code selection fires callback with selection details
- Thread panel visible (can be empty)
- Clean component structure following docs/project-structure.md

Start with Task 1 (Project Setup), then proceed through each task sequentially.
```

---

## 🔜 Phase 2: AI Integration

```
@dev Implement Phase 2: AI Integration for the AI Code Reviewer

## Context
Read docs/ai-abstraction.md for the full AI provider abstraction specification.

## Tasks (Phase 2: 1.5-2 hours)

1. **AI Abstraction Layer** - Create lib/ai/ with:
   - lib/ai/types.ts - AIProvider interface, ChatParams, CodeContext, Message types
   - lib/ai/index.ts - getAI() factory with provider registry
   - lib/ai/providers/mock.ts - Mock provider for testing (no API key needed)
   - lib/ai/providers/openai.ts - OpenAI provider implementation
   - lib/ai/prompts/code-review.ts - buildCodeReviewPrompt() function

2. **API Route** - Create app/api/ai/route.ts:
   - Edge runtime for low latency
   - POST handler that calls getAI().chat()
   - Error handling with proper HTTP status codes

3. **useAI Hook** - Create hooks/useAI.ts:
   - sendMessage function that calls /api/ai
   - Loading and error state management
   - Returns { sendMessage, loading, error }

4. **Connect UI to AI** - Wire up the selection → AI flow:
   - "Ask AI" button appears when code is selected
   - ThreadInput component for user questions
   - Display AI response in active thread
   - Pass full code context + selected code to AI

## Environment Variables
Create .env.local with:
```
AI_PROVIDER=mock
OPENAI_API_KEY=sk-... (optional, for real API)
```

## Deliverables
- Select code → Click "Ask AI" → Type question → Get AI response
- Mock provider works without any API key
- OpenAI provider works when configured
- Responses display in thread panel
```

---

## 🔜 Phase 3: Multiple Threads

```
@dev Implement Phase 3: Multiple Threads for the AI Code Reviewer

## Context
Reference the existing components and hooks. Build on Phase 1 & 2 work.

## Tasks (Phase 3: 1-1.5 hours)

1. **Thread State Management** - Create hooks/useThreads.ts:
   - Thread interface: { id, selection, messages[], status }
   - createThread(selection) - creates new thread for selected code
   - addMessage(threadId, message) - adds user/AI message to thread
   - setActiveThreadId - tracks which thread is being viewed
   - Support 'open' and 'resolved' status

2. **Visual Thread Indicators** - Add Monaco decorations:
   - Highlight lines that have threads (gutter indicator)
   - Different styling for active vs inactive threads
   - Use Monaco's deltaDecorations API
   - Add CSS classes: thread-indicator, thread-highlight

3. **Thread List & Navigation**:
   - ThreadList.tsx - shows all threads with preview
   - Click thread → jump to code location in editor
   - Click thread → show conversation in panel
   - Badge showing message count per thread
   - Visual distinction for active thread

4. **Conversation Continuity**:
   - Follow-up messages within same thread
   - Pass full conversation history to AI for context
   - Auto-scroll to new messages
   - Show user vs AI messages differently (MessageBubble.tsx)

## Deliverables
- Multiple independent threads can exist simultaneously
- Each thread has its own conversation history
- Visual indicators show which code lines have threads
- Clicking a thread navigates to that code section
- AI receives conversation history for continuity
```

---

## 🔜 Phase 4: Polish & Documentation

```
@dev Implement Phase 4: Polish & Documentation for the AI Code Reviewer

## Tasks (Phase 4: 0.5-1 hour)

1. **Edge Cases**:
   - Handle empty code gracefully
   - Handle very long selections (truncate for AI context?)
   - Handle "Ask AI" when nothing selected (show helpful message)
   - API error states with user-friendly messages
   - Loading spinner while AI is thinking

2. **UI Polish**:
   - Loading states for all async operations
   - Error messages with retry option
   - Empty state for thread panel ("Select code and ask AI!")
   - Responsive layout (collapse thread panel on mobile?)
   - Keyboard shortcuts (Cmd+Enter to submit?)

3. **README.md** - Update with:
   - Quick start instructions (npm install, npm run dev)
   - How to configure AI providers
   - Key architectural decisions and why
   - Trade-offs made for the prototype
   - What you'd do differently with more time
   - How AI tools were used in development

4. **Final Testing**:
   - Test complete flow: paste code → select → ask AI → get response
   - Test with mock provider (no API key)
   - Test with OpenAI (if key available)
   - Test multiple threads on same file
   - Verify thread navigation works

## Deliverables
- Polished, production-ready feel
- No broken states or confusing UX
- Complete README documentation
- All core requirements from the challenge spec met
```

---

## 🎁 Bonus Phase (If Time Permits)

```
@dev Implement Bonus Features (time permitting)

Pick from these based on remaining time:

1. **Streaming Responses** (30 min):
   - Implement AI streaming for real-time output
   - Use OpenAI's stream: true option
   - Update UI character-by-character

2. **Language Auto-Detection** (15 min):
   - Detect programming language from code content
   - Auto-set Monaco language mode
   - Pass detected language to AI for context

3. **Suggested Code Changes** (45 min):
   - AI proposes actual code edits, not just feedback
   - Show diff view (before/after)
   - "Apply Change" button to accept suggestion

4. **Export Summary** (20 min):
   - Generate markdown report of all threads
   - Include code snippets + AI feedback
   - Download as .md file
```

---

## Quick Reference

| Phase | Focus | Time | Key Files |
|-------|-------|------|-----------|
| 1 | Core UI | 1-1.5h | CodeEditor.tsx, ThreadPanel.tsx, page.tsx |
| 2 | AI Integration | 1.5-2h | lib/ai/*, api/ai/route.ts, useAI.ts |
| 3 | Multiple Threads | 1-1.5h | useThreads.ts, ThreadList.tsx, Monaco decorations |
| 4 | Polish | 0.5-1h | Edge cases, README, testing |

**Total: ~5-6 hours**

