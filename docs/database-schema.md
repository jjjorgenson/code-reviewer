# Database Schema

This document describes the Supabase (PostgreSQL) schema for persisting code files, review threads, and conversation messages.

## Entity Relationship Diagram

```
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│   code_files    │       │     threads     │       │    messages     │
├─────────────────┤       ├─────────────────┤       ├─────────────────┤
│ id (PK)         │──┐    │ id (PK)         │──┐    │ id (PK)         │
│ content         │  │    │ file_id (FK)    │──┘    │ thread_id (FK)  │──┐
│ filename        │  └───▶│ selection_start │       │ role            │  │
│ language        │       │ selection_end   │       │ content         │  │
│ created_at      │       │ selected_text   │◀──────│ created_at      │  │
│ updated_at      │       │ status          │       └─────────────────┘  │
└─────────────────┘       │ created_at      │                            │
                          └─────────────────┘◀───────────────────────────┘
```

## Tables

### code_files

Stores the code content that users paste or upload for review.

```sql
CREATE TABLE code_files (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  content TEXT NOT NULL,
  filename TEXT,
  language TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for faster lookups
CREATE INDEX idx_code_files_created_at ON code_files(created_at DESC);

-- Auto-update timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER code_files_updated_at
  BEFORE UPDATE ON code_files
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();
```

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `content` | TEXT | Full code content |
| `filename` | TEXT | Optional filename (e.g., "App.tsx") |
| `language` | TEXT | Programming language (e.g., "typescript") |
| `created_at` | TIMESTAMPTZ | Creation timestamp |
| `updated_at` | TIMESTAMPTZ | Last update timestamp |

### threads

Represents a review thread tied to a specific code selection.

```sql
CREATE TABLE threads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  file_id UUID REFERENCES code_files(id) ON DELETE CASCADE,
  selection_start INT NOT NULL,
  selection_end INT NOT NULL,
  selected_text TEXT NOT NULL,
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'archived')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for finding threads by file
CREATE INDEX idx_threads_file_id ON threads(file_id);

-- Index for finding open threads
CREATE INDEX idx_threads_status ON threads(status) WHERE status = 'open';
```

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `file_id` | UUID | Foreign key to code_files |
| `selection_start` | INT | Start line of selection |
| `selection_end` | INT | End line of selection |
| `selected_text` | TEXT | The actual selected code text |
| `status` | TEXT | Thread status: 'open', 'resolved', 'archived' |
| `created_at` | TIMESTAMPTZ | Creation timestamp |

### messages

Stores the conversation messages within a thread.

```sql
CREATE TABLE messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  thread_id UUID REFERENCES threads(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fetching messages by thread
CREATE INDEX idx_messages_thread_id ON messages(thread_id);

-- Index for ordering messages
CREATE INDEX idx_messages_created_at ON messages(thread_id, created_at);
```

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `thread_id` | UUID | Foreign key to threads |
| `role` | TEXT | Message author: 'user' or 'assistant' |
| `content` | TEXT | Message content (markdown supported) |
| `created_at` | TIMESTAMPTZ | Creation timestamp |

## Real-time Subscriptions

Enable real-time updates for collaborative features:

```sql
-- Enable real-time for threads and messages
ALTER PUBLICATION supabase_realtime ADD TABLE threads;
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
```

## Row Level Security (RLS)

For future authentication support:

```sql
-- Enable RLS
ALTER TABLE code_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- For prototype: allow all operations (disable in production!)
CREATE POLICY "Allow all for prototype" ON code_files FOR ALL USING (true);
CREATE POLICY "Allow all for prototype" ON threads FOR ALL USING (true);
CREATE POLICY "Allow all for prototype" ON messages FOR ALL USING (true);

-- Future: User-based policies
-- CREATE POLICY "Users can view own files" ON code_files
--   FOR SELECT USING (auth.uid() = user_id);
```

## TypeScript Types

```typescript
// types/database.ts

export interface CodeFile {
  id: string;
  content: string;
  filename: string | null;
  language: string | null;
  created_at: string;
  updated_at: string;
}

export interface Thread {
  id: string;
  file_id: string;
  selection_start: number;
  selection_end: number;
  selected_text: string;
  status: 'open' | 'resolved' | 'archived';
  created_at: string;
  // Populated via join
  messages?: Message[];
}

export interface Message {
  id: string;
  thread_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

// Supabase generated types (run: npx supabase gen types typescript)
export type Database = {
  public: {
    Tables: {
      code_files: {
        Row: CodeFile;
        Insert: Omit<CodeFile, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<CodeFile, 'id'>>;
      };
      threads: {
        Row: Thread;
        Insert: Omit<Thread, 'id' | 'created_at' | 'status'>;
        Update: Partial<Omit<Thread, 'id'>>;
      };
      messages: {
        Row: Message;
        Insert: Omit<Message, 'id' | 'created_at'>;
        Update: Partial<Omit<Message, 'id'>>;
      };
    };
  };
};
```

## Common Queries

### Get file with all threads and messages

```typescript
const { data } = await supabase
  .from('code_files')
  .select(`
    *,
    threads (
      *,
      messages (*)
    )
  `)
  .eq('id', fileId)
  .single();
```

### Create a new thread with initial message

```typescript
// Transaction-like operation
const { data: thread } = await supabase
  .from('threads')
  .insert({
    file_id: fileId,
    selection_start: startLine,
    selection_end: endLine,
    selected_text: selectedCode,
  })
  .select()
  .single();

await supabase.from('messages').insert({
  thread_id: thread.id,
  role: 'user',
  content: userQuestion,
});
```

### Subscribe to new messages

```typescript
const channel = supabase
  .channel('messages')
  .on(
    'postgres_changes',
    {
      event: 'INSERT',
      schema: 'public',
      table: 'messages',
      filter: `thread_id=eq.${threadId}`,
    },
    (payload) => {
      console.log('New message:', payload.new);
    }
  )
  .subscribe();
```

## Migration: Scaling Notes

When scaling beyond prototype:

1. **Add user_id columns** for multi-tenancy
2. **Add indexes** on user_id for faster queries
3. **Consider partitioning** code_files by created_at for large datasets
4. **Add soft deletes** (deleted_at column) instead of hard deletes
5. **Add audit columns** (created_by, updated_by) for team features

