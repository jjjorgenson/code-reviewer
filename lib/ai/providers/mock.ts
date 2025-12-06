import type { AIProvider, ChatParams, ChatResponse, CodeContext } from '../types';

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

    // Truncate code for display if too long
    const displayCode = selectedCode.length > 200
      ? selectedCode.slice(0, 200) + '...'
      : selectedCode;

    return `## Code Review: Lines ${selectionRange.startLine}-${selectionRange.endLine}

Looking at your selected ${language} code:

\`\`\`${language}
${displayCode}
\`\`\`

### Observations

Based on your question: "${userMessage.slice(0, 100)}${userMessage.length > 100 ? '...' : ''}"

1. **Readability**: The code structure looks reasonable, but consider adding comments for complex logic.

2. **Potential Improvement**: Consider extracting this into a separate function for better testability and reusability.

3. **Best Practice**: Ensure proper error handling is in place for edge cases.

4. **Performance**: Review any loops or recursive calls to ensure they don't have unnecessary complexity.

---
*This is a mock response for demo purposes. Configure \`AI_PROVIDER=openai\` in your .env.local file for real AI reviews.*`;
  }
}
