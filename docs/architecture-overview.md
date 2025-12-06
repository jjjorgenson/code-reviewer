# Architecture Overview

## System Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         VERCEL                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    Next.js App                            │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐   │  │
│  │  │ Code Editor │  │   Thread    │  │  Selection      │   │  │
│  │  │  (Monaco)   │  │   Panel     │  │  Manager        │   │  │
│  │  └─────────────┘  └─────────────┘  └─────────────────┘   │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              │                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                 API Routes / Edge Functions               │  │
│  │  ┌─────────────────────────────────────────────────────┐ │  │
│  │  │              AI Service Abstraction                  │ │  │
│  │  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌───────────┐  │ │  │
│  │  │  │ OpenAI  │ │Anthropic│ │ Ollama  │ │   Mock    │  │ │  │
│  │  │  │ Provider│ │ Provider│ │ Provider│ │  Provider │  │ │  │
│  │  │  └─────────┘ └─────────┘ └─────────┘ └───────────┘  │ │  │
│  │  └─────────────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        SUPABASE                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │
│  │   code_     │  │   threads   │  │      messages           │ │
│  │   files     │  │             │  │   (conversation)        │ │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘ │
│                                                                 │
│  Real-time subscriptions for live thread updates               │
└─────────────────────────────────────────────────────────────────┘
```

## Tech Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Frontend** | Next.js 14 (App Router) | React framework with server components |
| **Editor** | Monaco Editor | VS Code's editor component |
| **Styling** | Tailwind CSS + shadcn/ui | Utility-first CSS with accessible components |
| **Backend** | Vercel Edge Functions | Low-latency API routes |
| **Database** | Supabase (Postgres) | Persistent storage + real-time |
| **AI** | OpenAI / Anthropic / Mock | Pluggable AI providers |

## Key Design Decisions

### 1. Vercel + Supabase over AWS

**Why this choice:**
- Faster time to prototype
- Built-in real-time subscriptions (perfect for live thread updates)
- Zero infrastructure management
- Free tier covers prototype + early scale

**When to migrate to AWS:**
- 100K+ users
- Enterprise compliance requirements (SOC2, HIPAA)
- Complex async processing needs

### 2. AI Provider Abstraction

The AI layer is designed as a pluggable interface:
- Swap providers via environment variable
- Mock provider for demos/testing without API costs
- Same interface regardless of underlying model

### 3. Edge Functions for AI Calls

- Lower latency than traditional serverless
- No cold starts
- Runs closer to users globally

## Data Flow

```
User selects code
       │
       ▼
Selection Manager captures:
  - Selected text
  - Line range
  - Surrounding context
       │
       ▼
User submits question
       │
       ▼
Edge Function receives:
  - Full code context
  - Selection details
  - Conversation history
       │
       ▼
AI Provider processes with
contextual prompt engineering
       │
       ▼
Response displayed inline
Thread saved to Supabase
       │
       ▼
Real-time subscription
updates other views
```

## Related Docs

- [AI Abstraction Layer](./ai-abstraction.md)
- [Database Schema](./database-schema.md)
- [Project Structure](./project-structure.md)

