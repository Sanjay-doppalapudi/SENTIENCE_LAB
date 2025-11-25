import React, { useState } from 'react';
import { EngineProvider } from './context/EngineContext';
import { Sidebar } from './components/Sidebar';
import { ChatStream } from './components/ChatStream';
import { SettingsView } from './components/SettingsView';

const AppContent: React.FC = () => {
  const [showSettings, setShowSettings] = useState(false);

  return (
      <div className="flex h-screen w-full bg-[#050505] text-zinc-300 font-sans overflow-hidden">
        <Sidebar onSettingsClick={() => setShowSettings(true)} />
        <div className="flex-1 relative flex flex-col h-full overflow-hidden">
            {showSettings ? (
                <SettingsView onClose={() => setShowSettings(false)} />
            ) : (
                <ChatStream />
            )}
        </div>
      </div>
  );
}

const App: React.FC = () => {
  return (
    <EngineProvider>
      <AppContent />
    </EngineProvider>
  );
};

export default App;