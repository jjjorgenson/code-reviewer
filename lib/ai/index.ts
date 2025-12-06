import { MockProvider } from './providers/mock';
import { OpenAIProvider } from './providers/openai';
import type { AIProvider, ChatParams } from './types';

// Provider factory functions - lazy loading to avoid initialization errors
const providers: Record<string, () => AIProvider> = {
  mock: () => new MockProvider(),
  openai: () => new OpenAIProvider(),
};

// Cache for the active provider instance
let _activeProvider: AIProvider | null = null;
let _currentProviderName: string | null = null;

/**
 * Get the active AI provider based on AI_PROVIDER environment variable.
 * Falls back to mock provider if not configured or if there's an error.
 */
export function getAI(): AIProvider {
  const providerName = process.env.AI_PROVIDER || 'mock';

  // Return cached provider if it matches
  if (_activeProvider && _currentProviderName === providerName) {
    return _activeProvider;
  }

  // Try to create the requested provider
  try {
    const factory = providers[providerName];
    if (!factory) {
      console.warn(`Unknown AI provider: ${providerName}, falling back to mock`);
      _activeProvider = new MockProvider();
    } else {
      _activeProvider = factory();
    }
    _currentProviderName = providerName;
  } catch (error) {
    console.warn(`Failed to initialize ${providerName} provider, falling back to mock:`, error);
    _activeProvider = new MockProvider();
    _currentProviderName = 'mock';
  }

  return _activeProvider;
}

/**
 * Get a specific provider by name (useful for testing or comparison).
 */
export function getProvider(name: string): AIProvider {
  const factory = providers[name];
  if (!factory) {
    throw new Error(`Unknown AI provider: ${name}`);
  }
  return factory();
}

/**
 * Reset the cached provider (useful for testing).
 */
export function resetProvider(): void {
  _activeProvider = null;
  _currentProviderName = null;
}

// Convenience export for quick access
export const ai = {
  chat: (params: ChatParams) => getAI().chat(params),
};

// Re-export types for convenience
export type { AIProvider, ChatParams, ChatResponse, CodeContext, AIMessage } from './types';
