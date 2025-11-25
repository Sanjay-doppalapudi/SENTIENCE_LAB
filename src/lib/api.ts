import { Agent, Message } from '../types';

export const generateResponse = async (
  apiKey: string,
  targetAgent: Agent,
  history: Message[],
  systemPromptOverride?: string
): Promise<string> => {
  if (!apiKey) {
    console.error("API Key Missing");
    return "[System: Error - API Key Missing. Please configure it in Settings.]";
  }

  // Convert history for OpenRouter
  const messages = [
    { 
        role: 'system', 
        content: systemPromptOverride || targetAgent.system_role 
    },
    ...history.map(msg => ({
      role: msg.isSystem ? 'system' : 'user', // Everything else is 'user' to the target model to simulate group chat
      content: msg.isSystem ? msg.content : `${msg.agentId === targetAgent.id ? 'You' : msg.agentId}: ${msg.content}`
    }))
  ];

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://localhost:3000',
        'X-Title': 'Sentience Research',
      },
      body: JSON.stringify({
        model: targetAgent.model,
        messages: messages,
        temperature: 0.7,
        max_tokens: 100,
      }),
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || '...';
  } catch (error) {
    console.error("Generation failed", error);
    return "[System: Connection Lost]";
  }
};
