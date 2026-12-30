export interface AIResponse {
  answer: string;
  sources?: string[];
}

export interface AIClient {
  ask(question: string, context: string): Promise<AIResponse>;
}

// Mock Adapter for local development
export class MockAIAdapter implements AIClient {
  async ask(question: string, context: string): Promise<AIResponse> {
    return {
      answer: `[Mock] I analyzed the following context: "${context.substring(0, 50)}...". Based on that, I suggest: ${question.toUpperCase()}`,
      sources: ['SOP-001', 'Policy-2024']
    };
  }
}
