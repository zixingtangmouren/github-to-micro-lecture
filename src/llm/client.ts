import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic();

export async function analyzeWithClaude(params: {
  systemPrompt: string;
  userMessage: string;
  maxTokens?: number;
}): Promise<string> {
  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: params.maxTokens ?? 8192,
    system: [
      {
        type: 'text',
        text: params.systemPrompt,
        cache_control: { type: 'ephemeral' },
      },
    ],
    messages: [{ role: 'user', content: params.userMessage }],
  });

  const block = response.content[0];
  if (block.type !== 'text') {
    throw new Error(`Unexpected response type: ${block.type}`);
  }
  return block.text;
}

export function parseJsonResponse<T>(raw: string): T {
  const jsonMatch = raw.match(/```json\s*([\s\S]*?)\s*```/);
  const text = jsonMatch ? jsonMatch[1] : raw;
  return JSON.parse(text.trim()) as T;
}
