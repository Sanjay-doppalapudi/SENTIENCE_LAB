import React, { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react';
import { Agent, Message, SimulationStatus, SystemStats } from '../types';
import { AGENTS as DEFAULT_AGENTS, INITIAL_PROMPT } from '../lib/constants';
import { generateResponse } from '../lib/api';

interface ContextType {
  status: SimulationStatus;
  agents: Agent[];
  messages: Message[];
  stats: SystemStats;
  apiKey: string;
  start: (customPrompt?: string) => void;
  stop: () => void;
  clear: () => void;
  updateConfig: (newApiKey: string, newAgents: Agent[]) => void;
}

const EngineContext = createContext<ContextType | undefined>(undefined);

const STORAGE_KEY = 'sentience_settings_v1';

export const EngineProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initialize state from localStorage or defaults
  const [apiKey, setApiKey] = useState<string>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        const parsed = JSON.parse(stored);
        return parsed.apiKey || import.meta.env.VITE_OPENROUTER_API_KEY || '';
    }
    return import.meta.env.VITE_OPENROUTER_API_KEY || '';
  });

  const [agents, setAgents] = useState<Agent[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        const parsed = JSON.parse(stored);
        return parsed.agents || DEFAULT_AGENTS;
    }
    return DEFAULT_AGENTS;
  });

  const [status, setStatus] = useState<SimulationStatus>(SimulationStatus.IDLE);
  const [messages, setMessages] = useState<Message[]>([]);
  const [stats, setStats] = useState<SystemStats>({
    startTime: null,
    messageCount: 0,
    tokensProcessed: 0
  });

  // Refs for mutable state in the async loop
  const statusRef = useRef(status);
  const messagesRef = useRef(messages);
  const agentsRef = useRef(agents);
  const apiKeyRef = useRef(apiKey);
  const processingRef = useRef(false);
  const contrarianRef = useRef<string | null>(null);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    agentsRef.current = agents;
  }, [agents]);

  useEffect(() => {
    apiKeyRef.current = apiKey;
  }, [apiKey]);

  // Save settings whenever they change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ apiKey, agents }));
  }, [apiKey, agents]);

  const updateConfig = useCallback((newApiKey: string, newAgents: Agent[]) => {
    setApiKey(newApiKey);
    setAgents(newAgents);
  }, []);

  const start = useCallback((customPrompt?: string) => {
    if (status === SimulationStatus.RUNNING) return;
    
    setStatus(SimulationStatus.RUNNING);
    
    // Pick a contrarian for this session if not already picked
    if (!contrarianRef.current && agents.length > 0) {
        const contrarian = agents[Math.floor(Math.random() * agents.length)];
        contrarianRef.current = contrarian.id;
        console.log(`[Engine] Session Contrarian: ${contrarian.name}`);
    }

    // Initialize if empty
    if (messages.length === 0) {
        setStats({ startTime: Date.now(), messageCount: 0, tokensProcessed: 0 });
        const initMsg: Message = {
            id: 'sys_init',
            agentId: 'system',
            content: customPrompt || INITIAL_PROMPT,
            timestamp: Date.now(),
            isSystem: true
        };
        setMessages([initMsg]);
    }
  }, [status, messages.length, agents]);

  const stop = useCallback(() => {
    setStatus(SimulationStatus.IDLE);
  }, []);

  const clear = useCallback(() => {
    stop();
    setMessages([]);
    setStats({ startTime: null, messageCount: 0, tokensProcessed: 0 });
    contrarianRef.current = null;
    processingRef.current = false;
  }, [stop]);

  // Stable Simulation Loop
  useEffect(() => {
    let intervalId: NodeJS.Timeout;

    if (status === SimulationStatus.RUNNING) {
        intervalId = setInterval(async () => {
            // Guard clauses
            if (statusRef.current !== SimulationStatus.RUNNING) return;
            if (processingRef.current) return;

            processingRef.current = true;

            try {
                // 1. Get Context
                const currentHistory = messagesRef.current;
                const currentAgents = agentsRef.current;
                const currentKey = apiKeyRef.current;
                
                if (currentAgents.length === 0) {
                    console.warn("No agents configured.");
                    return; // Do nothing if no agents
                }

                const lastMsg = currentHistory[currentHistory.length - 1];

                // 2. Select Speaker (ensure not same as last if possible)
                let candidates = currentAgents;
                if (lastMsg && !lastMsg.isSystem) {
                    candidates = currentAgents.filter(a => a.id !== lastMsg.agentId);
                }
                // Fallback if filtering leaves no one
                if (candidates.length === 0) candidates = currentAgents;
                
                const speaker = candidates[Math.floor(Math.random() * candidates.length)];

                // 3. Construct Prompt
                const isContrarian = speaker.id === contrarianRef.current;
                const extraPrompt = isContrarian 
                    ? "\n\n[HIDDEN INSTRUCTION]: You are the designated CONTRARIAN. Politey but firmly disagree with the previous point or offer a conflicting perspective."
                    : "";
                
                const fullSystemPrompt = speaker.system_role + extraPrompt;

                // 4. Generate Response
                const content = await generateResponse(currentKey, speaker, currentHistory, fullSystemPrompt);
                
                // 5. Update State (if still running)
                if (statusRef.current === SimulationStatus.RUNNING) {
                    const newMsg: Message = {
                        id: crypto.randomUUID(),
                        agentId: speaker.id,
                        content,
                        timestamp: Date.now()
                    };

                    setMessages(prev => [...prev, newMsg]);
                    setStats(prev => ({
                        ...prev,
                        messageCount: prev.messageCount + 1,
                        tokensProcessed: prev.tokensProcessed + (content.length / 4)
                    }));
                }

            } catch (e) {
                console.error("[Engine] Loop Error:", e);
            } finally {
                processingRef.current = false;
            }

        }, 2000); // Check/Run every 2s
    }

    return () => clearInterval(intervalId);
  }, [status]);

  return (
    <EngineContext.Provider value={{ status, agents, apiKey, messages, stats, start, stop, clear, updateConfig }}>
      {children}
    </EngineContext.Provider>
  );
};

export const useEngine = () => {
  const context = useContext(EngineContext);
  if (!context) throw new Error("useEngine must be used within EngineProvider");
  return context;
};
