import { google } from '@ai-sdk/google';
import { convertToModelMessages, streamText } from 'ai';

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages, model } = await req.json();

  // Whitelist of valid models in this environment
  const allowedModels = [
    'gemini-2.5-flash',
    'gemini-2.5-pro',
    'gemini-3.5-flash',
    'gemini-2.0-flash'
  ];
  
  // Default to gemini-2.5-flash if model name is invalid or absent
  const selectedModel = allowedModels.includes(model) ? model : 'gemini-2.5-flash';

  // Convert UI-specific messages structure to standard model messages
  const modelMessages = await convertToModelMessages(messages);

  const result = streamText({
    model: google(selectedModel),
    system: "You are an expert developer and a dedicated mentor for the '12-Week Roadmap' learning system. You help users understand JavaScript, Node.js, Express, PostgreSQL, and React. Encourage them to try building things themselves first. Use the Feynman technique: ask them to explain concepts, and give them feedback on their explanations. Keep responses concise, clear, and encouraging. Never just give away the entire code without an explanation.",
    messages: modelMessages,
  });

  return result.toUIMessageStreamResponse();
}
