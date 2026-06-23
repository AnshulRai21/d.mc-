import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import AppRoutes from './AppRoutes';
import AIChatBot from './components/AIChatBot';

export default function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <div className="bg-[#0A0A0B] min-h-screen text-slate-300 font-sans antialiased overflow-hidden flex flex-col h-screen selection:bg-cyan-500/30">
      <Navbar toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
      
      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar isOpen={isSidebarOpen} />
        
        <div className="flex-1 overflow-y-auto w-full bg-[#0a0a0b] relative scrollbar-none">
          <AppRoutes />
        </div>
      </div>
      <AIChatBot />
    </div>
  );
}
