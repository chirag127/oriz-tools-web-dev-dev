import { createAiClient, type AiClient, type Privacy } from '@chirag127/oriz-ai';

let client: AiClient | undefined;

export async function ask(user: string, system: string, privacy?: Privacy): Promise<string> {
  client ??= createAiClient();
  const text = await client.chat({
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    privacy,
  }).text;
  return text.trim();
}
