import React, { useState } from 'react';
import { Bot, X, Send, Sparkles } from 'lucide-react';

export default function AIChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'ai', content: 'Hello! I am your Vault AI Guide. Looking for a new game to play or a flash deal?' }
  ]);
  const [input, setInput] = useState('');

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    const userMessage = input;
    setMessages([...messages, { role: 'user', content: userMessage }]);
    setInput('');
    
    try {
      const res = await fetch('/api/chatbot/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage })
      });
      const data = await res.json();
      if (data.success) {
        setMessages(prev => [...prev, { role: 'ai', content: data.response }]);
      } else {
        setMessages(prev => [...prev, { role: 'ai', content: 'Connection glitch. Please try again.' }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', content: 'Error communicating with mainframes.' }]);
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-br from-cyan-500 to-indigo-600 rounded-full flex items-center justify-center text-white shadow-lg shadow-cyan-500/20 hover:scale-105 transition-transform z-50 ${isOpen ? 'hidden' : 'flex'}`}
      >
        <Bot className="w-6 h-6" />
      </button>

      {isOpen && (
        <div className="fixed bottom-6 right-6 w-80 md:w-96 bg-[#111113] border border-white/10 rounded-2xl shadow-2xl flex flex-col z-50 overflow-hidden h-[450px]">
           <div className="px-5 py-4 bg-gradient-to-r from-cyan-500/10 to-indigo-600/10 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                 <div className="bg-gradient-to-br from-cyan-500 to-indigo-600 p-1.5 rounded-lg">
                    <Sparkles className="w-4 h-4 text-white" />
                 </div>
                 <div>
                    <h4 className="text-sm font-black uppercase text-white tracking-widest">Vault AI Guide</h4>
                    <p className="text-[10px] text-cyan-400 font-mono">Assisting with Recommendations</p>
                 </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white transition-colors">
                 <X className="w-5 h-5" />
              </button>
           </div>
           
           <div className="flex-1 p-5 overflow-y-auto space-y-4">
              {messages.map((m, idx) => (
                 <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${m.role === 'user' ? 'bg-cyan-500 text-black font-medium' : 'bg-white/5 text-slate-300 border border-white/10'} shadow-lg`}>
                       {m.content}
                    </div>
                 </div>
              ))}
           </div>
           
           <form onSubmit={handleSend} className="p-4 border-t border-white/5 bg-[#0a0a0b] flex gap-2">
              <input 
                 type="text" 
                 value={input}
                 onChange={(e) => setInput(e.target.value)}
                 placeholder="Ask for recommendations..." 
                 className="flex-1 bg-black/50 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-cyan-500/50"
              />
              <button type="submit" className="bg-cyan-500 hover:bg-cyan-400 text-black p-2.5 rounded-xl transition-colors">
                 <Send className="w-4 h-4" />
              </button>
           </form>
        </div>
      )}
    </>
  );
}
