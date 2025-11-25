export interface Agent {
  id: string;
  name: string;
  provider: string;
  model: string;
  avatar_gradient: string;
  system_role: string;
}

export interface Message {
  id: string;
  agentId: string;
  content: string;
  timestamp: number;
  isSystem?: boolean;
}

export enum SimulationStatus {
  IDLE = 'IDLE',
  RUNNING = 'RUNNING',
  PAUSED = 'PAUSED',
  ERROR = 'ERROR'
}

export interface SystemStats {
  startTime: number | null;
  messageCount: number;
  tokensProcessed: number; // estimated
}
