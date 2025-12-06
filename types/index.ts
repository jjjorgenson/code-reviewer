// Selection types for code editor
export interface SelectionRange {
  startLine: number;
  endLine: number;
  startColumn: number;
  endColumn: number;
  text: string;
}

// Message types for thread conversations
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

// Thread types
export interface Thread {
  id: string;
  selection: SelectionRange;
  messages: Message[];
  status: 'open' | 'resolved';
  createdAt: Date;
  updatedAt: Date;
}

// Editor state
export interface EditorState {
  content: string;
  language: string;
  selection: SelectionRange | null;
}
