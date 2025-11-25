import React, { useState } from 'react';
import { useEngine } from '../context/EngineContext';
import { SimulationStatus } from '../types';
import { Play, Pause, RefreshCw, Activity, Zap, Cpu, Globe, Download, X, Sparkles, Settings } from 'lucide-react';
import { INITIAL_PROMPT } from '../lib/constants';

export const Sidebar: React.FC<{ onSettingsClick: () => void }> = ({ onSettingsClick }) => {
  const { status, start, stop, clear, stats, agents, messages } = useEngine();
  const [isPromptModalOpen, setIsPromptModalOpen] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('');

  const handleDownload = () => {
    if (messages.length === 0) return;

    const header = `# Sentience Lab - Research Session Log
Date: ${new Date().toISOString()}
Session ID: ${crypto.randomUUID()}
Participants: ${agents.length}
Total Messages: ${messages.length}
Total Tokens (est): ${Math.floor(stats.tokensProcessed)}

---

`;

    const content = messages.map(m => {
      const agent = agents.find(a => a.id === m.agentId);
      const name = agent ? agent.name : (m.isSystem ? 'SYSTEM' : 'UNKNOWN');
      const model = agent ? agent.model : 'Internal';
      const time = new Date(m.timestamp).toLocaleTimeString();
      
      return `### ${name} [${time}]
**Model:** \\\`${model}\\\`
${m.content}
`;
    }).join('\n---\n\n');
    
    const blob = new Blob([header + content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sentience_log_${Date.now()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleRunClick = () => {
    if (status === SimulationStatus.IDLE) {
        setIsPromptModalOpen(true);
    } else {
        // If already running (paused?), just resume logic if we had pause.
        // Currently start() just sets status to RUNNING.
        start();
    }
  };

  const handleStartConfirm = () => {
    start(customPrompt || undefined);
    setIsPromptModalOpen(false);
  };

  return (
    <>
    <aside className="w-80 bg-[#050505] border-r border-[#27272a] flex flex-col h-screen relative z-20">
      {/* Header */}
      <div className="h-14 flex items-center justify-between px-6 border-b border-[#27272a]">
        <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
            <span className="font-mono text-sm tracking-widest font-bold text-zinc-100">SENTIENCE_LAB</span>
        </div>
        <button 
            onClick={onSettingsClick}
            className="text-zinc-500 hover:text-zinc-200 transition-colors"
            title="Configuration"
        >
            <Settings size={16} />
        </button>
      </div>

      {/* Controls */}
      <div className="p-6 space-y-4">
        <div className="grid grid-cols-2 gap-2">
            {status === SimulationStatus.RUNNING ? (
                <button onClick={stop} className="h-10 flex items-center justify-center gap-2 bg-[#27272a] hover:bg-[#3f3f46] text-zinc-200 text-xs font-medium transition-colors border border-zinc-700">
                    <Pause size={14} /> PAUSE
                </button>
            ) : (
                <button onClick={handleRunClick} className="h-10 flex items-center justify-center gap-2 bg-white hover:bg-zinc-200 text-black text-xs font-bold transition-colors">
                    <Play size={14} /> RUN
                </button>
            )}
            <button onClick={clear} className="h-10 flex items-center justify-center gap-2 bg-transparent hover:bg-[#27272a] text-zinc-500 hover:text-zinc-300 text-xs font-medium transition-colors border border-[#27272a]">
                <RefreshCw size={14} /> RESET
            </button>
        </div>
        
        <button 
            onClick={handleDownload} 
            disabled={messages.length === 0}
            className="w-full h-9 flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 text-[10px] font-medium transition-colors border border-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wider rounded-sm"
        >
            <Download size={12} /> Download Log (.md)
        </button>

        <div className="space-y-1 pt-4">
             <div className="flex justify-between text-[10px] uppercase text-zinc-500 font-mono-tiny tracking-wider">Status</div>
             <div className="flex items-center gap-2 text-sm text-zinc-300 font-mono">
                <span className={`w-1.5 h-1.5 rounded-full ${status === SimulationStatus.RUNNING ? 'bg-emerald-500' : 'bg-zinc-600'}`}></span>
                {status}
             </div>
        </div>
      </div>

      {/* Stats */}
      <div className="px-6 py-4 border-t border-[#27272a] space-y-6">
         <div>
            <div className="flex items-center gap-2 text-zinc-500 mb-2">
                <Zap size={12} />
                <span className="text-[10px] uppercase tracking-wider font-mono-tiny">Throughput</span>
            </div>
            <div className="text-2xl font-light text-zinc-200">{Math.floor(stats.tokensProcessed)} <span className="text-sm text-zinc-600">tok</span></div>
         </div>

         <div>
            <div className="flex items-center gap-2 text-zinc-500 mb-2">
                <Activity size={12} />
                <span className="text-[10px] uppercase tracking-wider font-mono-tiny">Messages</span>
            </div>
            <div className="text-2xl font-light text-zinc-200">{stats.messageCount}</div>
         </div>
      </div>

      {/* Agents */}
      <div className="flex-1 overflow-y-auto px-6 py-4 border-t border-[#27272a] custom-scrollbar">
         <div className="flex items-center gap-2 text-zinc-500 mb-4">
            <Cpu size={12} />
            <span className="text-[10px] uppercase tracking-wider font-mono-tiny">Active Neural Nets</span>
         </div>
         <div className="space-y-4">
            {agents.map(agent => (
                <div key={agent.id} className="flex items-start justify-between group">
                    <div className="flex items-start gap-3">
                        <div className={`w-2 h-2 rounded-full mt-1.5 bg-gradient-to-br ${agent.avatar_gradient}`}></div>
                        <div className="flex flex-col">
                            <span className="text-xs text-zinc-300 font-medium leading-tight">{agent.name}</span>
                            <span className="text-[9px] text-zinc-600 font-mono mt-0.5 leading-tight tracking-tight">{agent.model}</span>
                        </div>
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity mt-1">
                        <Globe size={10} className="text-zinc-600" />
                    </div>
                </div>
            ))}
         </div>
      </div>
      
      <div className="p-4 border-t border-[#27272a] text-[10px] text-zinc-700 font-mono text-center select-none">
        v2.1.1 • ORBITAL • PROD
      </div>
    </aside>

    {/* Prompt Modal */}
    {isPromptModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-md bg-[#09090b] border border-zinc-800 rounded-xl shadow-2xl p-6 animate-in zoom-in-95 duration-200 relative">
                <button 
                    onClick={() => setIsPromptModalOpen(false)}
                    className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                    <X size={16} />
                </button>
                
                <div className="mb-6">
                    <div className="flex items-center gap-2 mb-2">
                        <Sparkles size={16} className="text-indigo-400" />
                        <h3 className="text-sm font-bold text-zinc-100 uppercase tracking-wide">Initialize Simulation</h3>
                    </div>
                    <p className="text-xs text-zinc-500">
                        Define the initial topic or scenario for the agent swarm. Leave blank to use the default system directive.
                    </p>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-[10px] font-mono uppercase text-zinc-600 mb-1.5">System Prompt</label>
                        <textarea 
                            value={customPrompt}
                            onChange={(e) => setCustomPrompt(e.target.value)}
                            placeholder={INITIAL_PROMPT}
                            className="w-full h-32 bg-[#050505] border border-zinc-800 rounded-lg p-3 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 resize-none placeholder:text-zinc-700 transition-all"
                        />
                    </div>
                    
                    <div className="flex gap-2 pt-2">
                         <button 
                            onClick={handleStartConfirm}
                            className="flex-1 h-9 bg-white hover:bg-zinc-200 text-black text-xs font-bold rounded-md transition-colors shadow-[0_0_15px_rgba(255,255,255,0.1)]"
                        >
                            CONFIRM & LAUNCH
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )}
    </>
  );
};
