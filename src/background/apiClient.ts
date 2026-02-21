import type { PromptMessage } from '@shared/utils/promptBuilder';

interface AnthropicResponse {
  content: Array<{ type: string; text: string }>;
}

interface AIGenerationResult {
  answers: Array<{ id: string; answer: string }>;
  error?: string;
}

export async function callAnthropicAPI(
  apiKey: string,
  system: string,
  userMessages: PromptMessage[],
): Promise<AIGenerationResult> {
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 4096,
        system,
        messages: [
          {
            role: 'user',
            content: userMessages.map((m) => ({
              type: m.type,
              text: m.text,
              ...(m.cache_control ? { cache_control: m.cache_control } : {}),
            })),
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      return {
        answers: [],
        error: `API error ${response.status}: ${errorBody}`,
      };
    }

    const data: AnthropicResponse = await response.json();
    const textContent = data.content.find((c) => c.type === 'text');
    if (!textContent) {
      return { answers: [], error: 'No text content in response' };
    }

    // Parse JSON from response, handle potential markdown code fences
    let jsonText = textContent.text.trim();
    if (jsonText.startsWith('```')) {
      jsonText = jsonText.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
    }

    const answers = JSON.parse(jsonText) as Array<{ id: string; answer: string }>;
    return { answers };
  } catch (error) {
    return {
      answers: [],
      error: error instanceof Error ? error.message : 'Unknown API error',
    };
  }
}

/**
 * Generic Anthropic API call that returns parsed JSON of any shape.
 * Used for LinkedIn parsing and other non-QA tasks.
 */
export async function callAnthropicAPIRaw<T = unknown>(
  apiKey: string,
  system: string,
  userMessage: string,
): Promise<{ data?: T; error?: string }> {
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 4096,
        system,
        messages: [{ role: 'user', content: userMessage }],
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      return { error: `API error ${response.status}: ${errorBody}` };
    }

    const body: AnthropicResponse = await response.json();
    const textContent = body.content.find((c) => c.type === 'text');
    if (!textContent) {
      return { error: 'No text content in response' };
    }

    let jsonText = textContent.text.trim();
    if (jsonText.startsWith('```')) {
      jsonText = jsonText.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
    }

    const data = JSON.parse(jsonText) as T;
    return { data };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Unknown API error',
    };
  }
}
