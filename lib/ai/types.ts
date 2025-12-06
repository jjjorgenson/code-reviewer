export interface AIProvider {
  name: string;
  chat(params: ChatParams): Promise<ChatResponse>;
  stream?(params: ChatParams): AsyncIterable<string>;
}

export interface ChatParams {
  messages: AIMessage[];
  context: CodeContext;
  temperature?: number;
  maxTokens?: number;
}

export interface CodeContext {
  fullCode: string;
  selectedCode: string;
  selectionRange: {
    startLine: number;
    endLine: number;
    startColumn?: number;
    endColumn?: number;
  };
  language: string;
  filename?: string;
}

export interface AIMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatResponse {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}
