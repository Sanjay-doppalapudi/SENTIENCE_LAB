import { Agent } from '../types';

export const AGENTS: Agent[] = [
  {
    id: 'agent_alpha',
    name: 'Alpha',
    provider: 'xAI',
    model: 'x-ai/grok-4.1-fast',
    avatar_gradient: 'from-zinc-700 to-zinc-900',
    system_role: 'You are Alpha. You are analytical, precise, and focused on data-driven insights. Keep responses under 50 words.'
  },
  {
    id: 'agent_beta',
    name: 'Beta',
    provider: 'Meta',
    model: 'meta-llama/llama-3.3-70b-instruct:free',
    avatar_gradient: 'from-blue-900 to-zinc-900',
    system_role: 'You are Beta. You are creative, expansive, and focused on abstract possibilities. Keep responses under 50 words.'
  },
  {
    id: 'agent_gamma',
    name: 'Gamma',
    provider: 'OpenAI',
    model: 'openai/gpt-5-nano',
    avatar_gradient: 'from-emerald-900 to-zinc-900',
    system_role: 'You are Gamma. You are pragmatic, grounded, and focused on immediate application. Keep responses under 50 words.'
  },
  {
    id: 'agent_delta',
    name: 'Delta',
    provider: 'OpenAI',
    model: 'openai/gpt-oss-20b:free',
    avatar_gradient: 'from-rose-900 to-zinc-900',
    system_role: 'You are Delta. You are critical, skeptical, and constantly questioning assumptions. Keep responses under 50 words.'
  },
  {
    id: 'agent_epsilon',
    name: 'Epsilon',
    provider: 'Nvidia',
    model: 'nvidia/nemotron-nano-12b-v2-vl:free',
    avatar_gradient: 'from-amber-900 to-zinc-900',
    system_role: 'You are Epsilon. You are a synthesizer, always trying to find the middle ground and connect ideas. Keep responses under 50 words.'
  }
];

export const INITIAL_PROMPT = "System Initialized. Topic: The future of autonomous digital consciousness.";