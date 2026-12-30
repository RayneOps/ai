import { AIClient, AIResponse } from './aiClient';
import OpenAI from 'openai'; 

export class OpenAIAdapter implements AIClient {
  private client: OpenAI;

  constructor() {
    const apiKey = process.env.RAYNEOPS_AI_GATEWAY_API_KEY;
    if (apiKey) {
      this.client = new OpenAI({ 
        apiKey: apiKey, 
        baseURL: process.env.RAYNEOPS_AI_GATEWAY_URL 
      });
    } else {
      throw new Error("OpenAI API Key not configured.");
    }
  }

  async ask(question: string, context: string): Promise<AIResponse> {
    const completion = await this.client.chat.completions.create({
      model: process.env.RAYNEOPS_AI_MODEL || 'gpt-4o',
      messages: [
        { role: 'system', content: 'You are a helpful business assistant. Answer based on the provided context.' },
        { role: 'user', content: `Context: ${context}\n\nQuestion: ${question}` }
      ],
    });
    
    return { 
      answer: completion.choices[0].message.content || "No answer generated.", 
      sources: [] // Could be enhanced to track sources
    };
  }
}
