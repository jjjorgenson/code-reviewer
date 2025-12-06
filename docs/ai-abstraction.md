# AI Abstraction Layer

The AI abstraction layer is the core architectural piece that enables provider-agnostic AI integration. This allows swapping between OpenAI, Anthropic, local models, or mock responses without changing application code.

## Design Principles

1. **Single Interface** - All providers implement the same `AIProvider` interface
2. **Environment-Driven** - Active provider selected via `AI_PROVIDER` env var
3. **Graceful Fallback** - Defaults to mock provider if no API key configured
4. **Streaming Support** - Optional streaming interface for real-time responses

## Type Definitions

```typescript
// lib/ai/types.ts

export interface AIProvider {
  name: string;
  chat(params: ChatParams): Promise<ChatResponse>;
  stream?(params: ChatParams): AsyncIterable<string>;
}

export interface ChatParams {
  messages: Message[];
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

export interface Message {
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
```

## Main Entry Point

```typescript
// lib/ai/index.ts

import { OpenAIProvider } from './providers/openai';
import { AnthropicProvider } from './providers/anthropic';
import { OllamaProvider } from './providers/ollama';
import { MockProvider } from './providers/mock';
import type { AIProvider } from './types';

// Registry of available providers
const providers: Record<string, () => AIProvider> = {
  openai: () => new OpenAIProvider(),
  anthropic: () => new AnthropicProvider(),
  ollama: () => new OllamaProvider(),
  mock: () => new MockProvider(),
};

// Lazy initialization
let _activeProvider: AIProvider | null = null;

export function getAI(): AIProvider {
  if (!_activeProvider) {
    const providerName = process.env.AI_PROVIDER || 'mock';
    const factory = providers[providerName] || providers.mock;
    _activeProvider = factory();
  }
  return _activeProvider;
}

// For explicit provider selection (testing, comparison)
export function getProvider(name: string): AIProvider {
  const factory = providers[name] || providers.mock;
  return factory();
}

// Export for convenience
export const ai = {
  chat: (params: ChatParams) => getAI().chat(params),
};
```

## Provider Implementations

### OpenAI Provider

```typescript
// lib/ai/providers/openai.ts

import OpenAI from 'openai';
import { buildCodeReviewPrompt } from '../prompts/code-review';
import type { AIProvider, ChatParams, ChatResponse } from '../types';

export class OpenAIProvider implements AIProvider {
  name = 'openai';
  private client: OpenAI;

  constructor() {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is required for OpenAI provider');
    }
    this.client = new OpenAI({ 
      apiKey: process.env.OPENAI_API_KEY 
    });
  }

  async chat(params: ChatParams): Promise<ChatResponse> {
    const systemPrompt = buildCodeReviewPrompt(params.context);
    
    const response = await this.client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        ...params.messages,
      ],
      temperature: params.temperature ?? 0.7,
      max_tokens: params.maxTokens ?? 1024,
    });

    return {
      content: response.choices[0].message.content || '',
      usage: response.usage ? {
        promptTokens: response.usage.prompt_tokens,
        completionTokens: response.usage.completion_tokens,
        totalTokens: response.usage.total_tokens,
      } : undefined,
    };
  }

  // Optional streaming implementation
  async *stream(params: ChatParams): AsyncIterable<string> {
    const systemPrompt = buildCodeReviewPrompt(params.context);
    
    const stream = await this.client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        ...params.messages,
      ],
      temperature: params.temperature ?? 0.7,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) yield content;
    }
  }
}
```

### Anthropic Provider

```typescript
// lib/ai/providers/anthropic.ts

import Anthropic from '@anthropic-ai/sdk';
import { buildCodeReviewPrompt } from '../prompts/code-review';
import type { AIProvider, ChatParams, ChatResponse } from '../types';

export class AnthropicProvider implements AIProvider {
  name = 'anthropic';
  private client: Anthropic;

  constructor() {
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error('ANTHROPIC_API_KEY is required for Anthropic provider');
    }
    this.client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
  }

  async chat(params: ChatParams): Promise<ChatResponse> {
    const systemPrompt = buildCodeReviewPrompt(params.context);
    
    const response = await this.client.messages.create({
      model: process.env.ANTHROPIC_MODEL || 'claude-3-haiku-20240307',
      max_tokens: params.maxTokens ?? 1024,
      system: systemPrompt,
      messages: params.messages.map(m => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    });

    const textBlock = response.content.find(b => b.type === 'text');
    
    return {
      content: textBlock?.text || '',
      usage: {
        promptTokens: response.usage.input_tokens,
        completionTokens: response.usage.output_tokens,
        totalTokens: response.usage.input_tokens + response.usage.output_tokens,
      },
    };
  }
}
```

### Mock Provider (For Testing/Demos)

```typescript
// lib/ai/providers/mock.ts

import type { AIProvider, ChatParams, ChatResponse } from '../types';

export class MockProvider implements AIProvider {
  name = 'mock';

  async chat(params: ChatParams): Promise<ChatResponse> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 500));
    
    const { context, messages } = params;
    const userMessage = messages[messages.length - 1]?.content || '';

    return {
      content: this.generateMockResponse(context, userMessage),
      usage: {
        promptTokens: 100,
        completionTokens: 150,
        totalTokens: 250,
      },
    };
  }

  private generateMockResponse(context: CodeContext, userMessage: string): string {
    const { selectedCode, language, selectionRange } = context;
    
    return `## Code Review: Lines ${selectionRange.startLine}-${selectionRange.endLine}

Looking at your selected ${language} code:

\`\`\`${language}
${selectedCode}
\`\`\`

### Observations

Based on your question: "${userMessage.slice(0, 50)}..."

1. **Readability**: The code structure looks reasonable, but consider adding comments for complex logic.

2. **Potential Improvement**: Consider extracting this into a separate function for better testability and reusability.

3. **Best Practice**: Ensure proper error handling is in place for edge cases.

---
*This is a mock response for demo purposes. Configure \`AI_PROVIDER=openai\` for real AI reviews.*`;
  }
}
```

## Prompt Engineering

```typescript
// lib/ai/prompts/code-review.ts

import type { CodeContext } from '../types';

export function buildCodeReviewPrompt(context: CodeContext): string {
  const { fullCode, selectedCode, selectionRange, language, filename } = context;

  return `You are an expert code reviewer providing helpful, constructive feedback. You are reviewing ${language} code${filename ? ` from file "${filename}"` : ''}.

## Context
The user has selected lines ${selectionRange.startLine}-${selectionRange.endLine} for review.

## Full File Context
\`\`\`${language}
${fullCode}
\`\`\`

## Selected Code (Lines ${selectionRange.startLine}-${selectionRange.endLine})
\`\`\`${language}
${selectedCode}
\`\`\`

## Instructions
- Focus your review on the SELECTED code, but use the full file for context
- Be specific and actionable in your suggestions
- If suggesting changes, show code examples
- Consider: readability, performance, best practices, potential bugs
- Be encouraging while being honest about issues
- Format responses with markdown for readability`;
}
```

## Environment Configuration

```bash
# .env.local

# AI Provider Selection
AI_PROVIDER=openai  # Options: openai, anthropic, ollama, mock

# OpenAI Configuration
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini  # or gpt-4o for better quality

# Anthropic Configuration (if using)
ANTHROPIC_API_KEY=sk-ant-...
ANTHROPIC_MODEL=claude-3-haiku-20240307

# Ollama Configuration (if using local models)
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=codellama
```

## Usage in API Routes

```typescript
// app/api/ai/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { getAI } from '@/lib/ai';
import type { ChatParams } from '@/lib/ai/types';

export const runtime = 'edge';

export async function POST(request: NextRequest) {
  try {
    const body: ChatParams = await request.json();
    
    const ai = getAI();
    const response = await ai.chat(body);
    
    return NextResponse.json(response);
  } catch (error) {
    console.error('AI Error:', error);
    return NextResponse.json(
      { error: 'Failed to get AI response' },
      { status: 500 }
    );
  }
}
```

## Adding a New Provider

To add a new AI provider:

1. Create a new file in `lib/ai/providers/`
2. Implement the `AIProvider` interface
3. Register it in `lib/ai/index.ts`
4. Add environment variables as needed

```typescript
// lib/ai/providers/new-provider.ts

import type { AIProvider, ChatParams, ChatResponse } from '../types';

export class NewProvider implements AIProvider {
  name = 'new-provider';

  async chat(params: ChatParams): Promise<ChatResponse> {
    // Implementation here
  }
}
```

```typescript
// lib/ai/index.ts - Add to registry
const providers: Record<string, () => AIProvider> = {
  // ... existing providers
  'new-provider': () => new NewProvider(),
};
```

