import React, { useState, useEffect } from 'react';
import { useEngine } from '../context/EngineContext';
import { Agent } from '../types';
import { AGENTS as DEFAULT_AGENTS } from '../lib/constants';
import { X, Plus, Save, RotateCcw, Eye, EyeOff, Trash2, Cpu, TriangleAlert, Lock } from 'lucide-react';

export const SettingsView: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { apiKey, agents, updateConfig } = useEngine();
  
  const SYSTEM_KEY = import.meta.env.VITE_OPENROUTER_API_KEY || '';

  // Local state for form handling
  const [localKey, setLocalKey] = useState(apiKey);
  const [localAgents, setLocalAgents] = useState<Agent[]>(JSON.parse(JSON.stringify(agents)));
  const [showKey, setShowKey] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [apiMode, setApiMode] = useState<'system' | 'custom'>(apiKey === SYSTEM_KEY ? 'system' : 'custom');

  useEffect(() => {
    setIsDirty(localKey !== apiKey || JSON.stringify(localAgents) !== JSON.stringify(agents));
  }, [localKey, localAgents, apiKey, agents]);

  const handleModeChange = (mode: 'system' | 'custom') => {
    setApiMode(mode);
    if (mode === 'system') {
        setLocalKey(SYSTEM_KEY);
        setLocalAgents(JSON.parse(JSON.stringify(DEFAULT_AGENTS)));
    } else {
        if (localKey === SYSTEM_KEY) setLocalKey('');
    }
  };

  const handleSave = () => {
    updateConfig(localKey, localAgents);
    onClose();
  };

  const handleReset = () => {
    if (confirm("Reset all settings to default? This will clear your API key and custom agents.")) {
        setLocalKey('');
        setLocalAgents(JSON.parse(JSON.stringify(DEFAULT_AGENTS)));
        setApiMode('custom'); // Reset implies going back to scratch, but maybe user wants system default? 
        // Actually, let's just reset to system defaults as a base.
        handleModeChange('system');
        setIsDirty(true);
    }
  };

  const updateAgent = (index: number, field: keyof Agent, value: string) => {
    const newAgents = [...localAgents];
    newAgents[index] = { ...newAgents[index], [field]: value };
    setLocalAgents(newAgents);
  };

  const removeAgent = (index: number) => {
    const newAgents = localAgents.filter((_, i) => i !== index);
    setLocalAgents(newAgents);
  };

  const addAgent = () => {
    const newAgent: Agent = {
        id: `custom_${Date.now()}`,
        name: 'New Agent',
        provider: 'Custom',
        model: 'openai/gpt-3.5-turbo', // Default placeholder
        avatar_gradient: 'from-zinc-500 to-zinc-700',
        system_role: 'You are a helpful assistant.'
    };
    setLocalAgents([...localAgents, newAgent]);
  };

  return (
    <div className="flex-1 bg-[#050505] flex flex-col h-screen overflow-hidden relative z-30 animate-in fade-in slide-in-from-bottom-4 duration-300">
      
      {/* Header */}
      <div className="h-16 border-b border-[#27272a] flex items-center justify-between px-8 bg-[#050505]">
        <h2 className="text-lg font-bold text-zinc-100 tracking-wide">SYSTEM CONFIGURATION</h2>
        <button onClick={onClose} className="p-2 hover:bg-[#27272a] rounded-full transition-colors text-zinc-400 hover:text-white">
            <X size={20} />
        </button>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="max-w-3xl mx-auto space-y-10">
            
            {/* API Section */}
            <section>
                <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                    OpenRouter Connection
                </h3>
                
                {/* Mode Toggle */}
                <div className="flex gap-2 mb-4 p-1 bg-[#0A0A0A] border border-[#27272a] rounded-lg w-fit">
                    <button
                        onClick={() => handleModeChange('system')}
                        className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all ${apiMode === 'system' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                    >
                        Default (System)
                    </button>
                    <button
                        onClick={() => handleModeChange('custom')}
                        className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all ${apiMode === 'custom' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                    >
                        Custom (Personal)
                    </button>
                </div>

                <div className="bg-[#0A0A0A] border border-[#27272a] rounded-xl p-6 relative">
                    <label className="block text-xs font-medium text-zinc-400 mb-2">API Key</label>
                    <div className="relative">
                        <input 
                            type={showKey ? "text" : "password"}
                            value={apiMode === 'system' ? '••••••••••••••••••••••••••••••••' : localKey}
                            onChange={(e) => setLocalKey(e.target.value)}
                            disabled={apiMode === 'system'}
                            placeholder="sk-or-..."
                            className="w-full bg-[#050505] border border-[#27272a] rounded-lg px-4 py-3 text-sm text-zinc-200 focus:outline-none focus:border-indigo-500/50 transition-colors font-mono disabled:opacity-50 disabled:cursor-not-allowed"
                        />
                        {apiMode === 'custom' && (
                            <button 
                                onClick={() => setShowKey(!showKey)}
                                className="absolute right-3 top-3 text-zinc-600 hover:text-zinc-400"
                            >
                                {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        )}
                    </div>
                    <p className="text-[10px] text-zinc-600 mt-2">
                        {apiMode === 'system' 
                            ? "Using the provided system API key. Switch to Custom to use your own."
                            : "Your key is stored locally in your browser. We never transmit it to any server other than OpenRouter."
                        }
                    </p>
                </div>
            </section>

            {/* Agents Section */}
            <section className="relative">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-2">
                        <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                        Active Neural Nets ({localAgents.length})
                    </h3>
                    <button 
                        onClick={addAgent}
                        disabled={apiMode === 'system'}
                        className="flex items-center gap-1 text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                        <Plus size={14} /> ADD MODEL
                    </button>
                </div>

                <div className={`space-y-4 ${apiMode === 'system' ? 'opacity-60 pointer-events-none grayscale-[0.5]' : ''}`}>
                    {localAgents.map((agent, idx) => (
                        <div key={agent.id} className="bg-[#0A0A0A] border border-[#27272a] rounded-xl p-5 group hover:border-zinc-700 transition-colors">
                            <div className="flex gap-4">
                                {/* Avatar Preview */}
                                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${agent.avatar_gradient} flex-shrink-0 shadow-lg mt-1`}></div>
                                
                                <div className="flex-1 space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-[10px] uppercase text-zinc-600 mb-1">Display Name</label>
                                            <input 
                                                value={agent.name}
                                                onChange={(e) => updateAgent(idx, 'name', e.target.value)}
                                                className="w-full bg-[#050505] border border-[#27272a] rounded px-2 py-1.5 text-sm text-zinc-200 focus:border-zinc-600 focus:outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] uppercase text-zinc-600 mb-1">Model ID</label>
                                            <input 
                                                value={agent.model}
                                                onChange={(e) => updateAgent(idx, 'model', e.target.value)}
                                                placeholder="provider/model-name"
                                                className="w-full bg-[#050505] border border-[#27272a] rounded px-2 py-1.5 text-xs font-mono text-zinc-400 focus:text-zinc-200 focus:border-zinc-600 focus:outline-none"
                                            />
                                        </div>
                                    </div>
                                    
                                    <div>
                                        <label className="block text-[10px] uppercase text-zinc-600 mb-1">System Role</label>
                                        <textarea 
                                            value={agent.system_role}
                                            onChange={(e) => updateAgent(idx, 'system_role', e.target.value)}
                                            className="w-full bg-[#050505] border border-[#27272a] rounded px-2 py-2 text-xs text-zinc-400 focus:text-zinc-200 focus:border-zinc-600 focus:outline-none resize-none h-20"
                                        />
                                    </div>
                                </div>

                                <button 
                                    onClick={() => removeAgent(idx)}
                                    className="h-8 w-8 flex items-center justify-center text-zinc-600 hover:text-red-400 hover:bg-red-400/10 rounded transition-all opacity-0 group-hover:opacity-100"
                                    title="Remove Agent"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Lock Overlay for System Mode */}
                {apiMode === 'system' && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center">
                        <div className="bg-[#0A0A0A]/90 backdrop-blur-sm border border-zinc-800 px-6 py-4 rounded-xl flex flex-col items-center gap-3 shadow-2xl">
                            <div className="p-3 bg-zinc-800/50 rounded-full">
                                <Lock size={24} className="text-zinc-400" />
                            </div>
                            <div className="text-center">
                                <h4 className="text-sm font-bold text-zinc-200">Default Configuration Locked</h4>
                                <p className="text-xs text-zinc-500 mt-1 max-w-[200px]">Switch to <span className="text-white font-medium">Custom Mode</span> to add, edit, or remove neural nets.</p>
                            </div>
                        </div>
                    </div>
                )}
            </section>

            <div className="flex justify-center pt-6 pb-2">
                <span className="text-[10px] text-zinc-600 font-mono">
                    Made by <a href="https://sanjayd.org" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-400 transition-colors border-b border-zinc-800 hover:border-zinc-600 pb-0.5">Sanjay Doppalapudi</a>
                </span>
            </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="p-6 border-t border-[#27272a] bg-[#050505] flex flex-col md:flex-row justify-between items-center gap-4 max-w-4xl mx-auto w-full">
         
         <div className="flex items-center gap-6">
            <button 
                onClick={handleReset}
                className="flex items-center gap-2 text-xs font-medium text-zinc-500 hover:text-red-400 transition-colors"
            >
                <RotateCcw size={14} /> Reset Defaults
            </button>

            <div className="hidden md:flex items-center gap-2 text-red-500/80 bg-red-500/5 px-3 py-1 rounded-full border border-red-500/10">
                <TriangleAlert size={12} />
                <span className="text-[10px] font-medium">The data/history saves locally. So, make sure to download each chat after every run</span>
            </div>
         </div>
         
         <div className="flex gap-3">
            <button 
                onClick={onClose}
                className="px-6 py-2 text-xs font-bold text-zinc-400 hover:text-zinc-200 transition-colors"
            >
                CANCEL
            </button>
            <button 
                onClick={handleSave}
                disabled={!isDirty}
                className="px-6 py-2 bg-white hover:bg-zinc-200 text-black text-xs font-bold rounded-lg transition-colors shadow-[0_0_15px_rgba(255,255,255,0.1)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
                <Save size={14} />
                SAVE CHANGES
            </button>
         </div>
      </div>
    </div>
  );
};
