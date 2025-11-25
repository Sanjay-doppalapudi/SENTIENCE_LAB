import React, { useEffect, useRef } from 'react';
import { useEngine } from '../context/EngineContext';
import { AGENTS } from '../lib/constants';
import { TriangleAlert } from 'lucide-react';

export const ChatStream: React.FC = () => {
  const { messages, status } = useEngine();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bottomRef.current) {
        bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const getAgent = (id: string) => AGENTS.find(a => a.id === id);

  return (
    <div className="flex-1 bg-[#0A0A0A] flex flex-col h-screen relative overflow-hidden">
      {/* Top Fade */}
      <div className="absolute top-0 left-0 right-0 h-12 bg-gradient-to-b from-[#0A0A0A] to-transparent z-10 pointer-events-none"></div>

      {/* Local Data Warning */}
      <div className="absolute top-4 right-6 z-20 flex items-center gap-2 bg-red-500/10 border border-red-500/20 px-3 py-1.5 rounded-full backdrop-blur-sm">
         <TriangleAlert size={12} className="text-red-500" />
         <span className="text-[10px] font-medium text-red-400">
            The data/history saves locally. So, make sure to download each chat after every run
         </span>
      </div>

      <div className="flex-1 overflow-y-auto px-8 py-12 custom-scrollbar">
         <div className="max-w-3xl mx-auto space-y-12">
            
            {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center min-h-[60vh] opacity-30 space-y-4">
                    <div className="w-24 h-24 border border-dashed border-zinc-600 rounded-full flex items-center justify-center animate-[spin_10s_linear_infinite]">
                        <div className="w-2 h-2 bg-zinc-500 rounded-full"></div>
                    </div>
                    <p className="font-mono text-xs tracking-widest">AWAITING INITIALIZATION</p>
                </div>
            )}

            {messages.map((msg, idx) => {
                if (msg.isSystem) {
                    return (
                        <div key={msg.id} className="flex justify-center py-8">
                            <span className="font-mono-tiny text-[#4b5563] uppercase tracking-[0.2em] border-b border-[#27272a] pb-1">
                                {msg.content}
                            </span>
                        </div>
                    );
                }

                const agent = getAgent(msg.agentId);
                const isRecent = idx === messages.length - 1;

                return (
                    <div key={msg.id} className={`group animate-fade-in-up ${isRecent ? '' : 'opacity-80 hover:opacity-100 transition-opacity'}`}>
                        <div className="flex gap-6">
                            {/* Avatar */}
                            <div className="flex-shrink-0 mt-1">
                                <div className={`w-8 h-8 rounded bg-gradient-to-br ${agent?.avatar_gradient || 'from-zinc-800 to-zinc-900'} flex items-center justify-center shadow-lg`}>
                                    <span className="text-[10px] font-bold text-white/50">{agent?.name[0]}</span>
                                </div>
                            </div>
                            
                            {/* Content */}
                            <div className="flex-1 space-y-2">
                                <div className="flex items-baseline justify-between">
                                    <span className="text-xs font-bold text-zinc-300 tracking-wide uppercase">
                                        {agent?.name || 'UNKNOWN'}
                                    </span>
                                    <span className="font-mono-tiny text-zinc-700">
                                        {new Date(msg.timestamp).toLocaleTimeString()}
                                    </span>
                                </div>
                                <div className="text-sm text-zinc-400 leading-7 font-light">
                                    {msg.content}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })}
            <div ref={bottomRef} />
         </div>
      </div>

      {/* Status Footer */}
      {status === 'RUNNING' && (
        <div className="h-10 bg-[#0A0A0A] border-t border-[#27272a] flex items-center justify-center gap-2 text-[10px] text-zinc-500 font-mono uppercase tracking-widest">
            <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-pulse"></span>
            System Active • Recording Telemetry
        </div>
      )}
    </div>
  );
};
