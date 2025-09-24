const OPENAI_ENDPOINT = 'https://api.openai.com/v1/chat/completions';

export const SUPPORTED_MODELS = [
  { id: 'gpt-4o-mini', label: 'GPT-4o Mini (fast & affordable)' },
  { id: 'gpt-4o', label: 'GPT-4o (general purpose)' },
  { id: 'gpt-4-turbo', label: 'GPT-4 Turbo (legacy)' }
];

export type GenerateDocumentationParams = {
  apiKey: string;
  model: string;
  temperature: number;
  prompt: string;
  signal?: AbortSignal;
};

export async function generateDocumentation({
  apiKey,
  model,
  temperature,
  prompt,
  signal
}: GenerateDocumentationParams): Promise<string> {
  if (!apiKey) {
    throw new Error('Provide an OpenAI API key to generate documentation.');
  }

  const response = await fetch(OPENAI_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      temperature,
      messages: [
        {
          role: 'system',
          content:
            'You are an expert technical writer that produces precise and comprehensive documentation for JavaScript and TypeScript codebases. You write concise explanations that are helpful to engineers.'
        },
        { role: 'user', content: prompt }
      ]
    }),
    signal
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenAI request failed (${response.status}): ${errorText}`);
  }

  const payload = await response.json();
  const message = payload?.choices?.[0]?.message?.content;

  if (!message) {
    throw new Error('OpenAI response did not contain any content.');
  }

  return message.trim();
}
