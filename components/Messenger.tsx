
import React, { useState, useEffect } from 'react';
import { Send, X, User } from 'lucide-react';
import { MockServer } from '../services/mockServer';
import { ChatMessage, UserAccount } from '../types';

interface MessengerProps {
  user: UserAccount;
  onClose: () => void;
}

const Messenger: React.FC<MessengerProps> = ({ user, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [selectedFriend, setSelectedFriend] = useState<string>(user.friends?.[0] || 'Admin');

  useEffect(() => {
    setMessages(MockServer.getMessages());
  }, []);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const newMsg: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      sender: user.name,
      text: input,
      timestamp: Date.now()
    };
    MockServer.saveMessage(newMsg);
    setMessages([...messages, newMsg]);
    setInput('');
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-5xl h-[80vh] bg-zinc-950 border border-white/10 rounded-3xl overflow-hidden flex shadow-2xl animate-in zoom-in duration-300">
        
        {/* Friends Sidebar */}
        <div className="w-80 border-r border-white/5 bg-black/40 flex flex-col">
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <h3 className="text-xl font-black italic uppercase tracking-tighter">Messages</h3>
            <button onClick={onClose} className="lg:hidden text-gray-500 hover:text-white"><X size={20}/></button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {user.friends?.map(friend => (
              <button 
                key={friend}
                onClick={() => setSelectedFriend(friend)}
                className={`w-full flex items-center gap-3 p-3 rounded-2xl transition-all ${selectedFriend === friend ? 'bg-red-600 text-white' : 'hover:bg-white/5 text-gray-400 hover:text-white'}`}
              >
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center border border-white/10">
                  <User size={18} />
                </div>
                <div className="text-left overflow-hidden">
                  <p className="font-bold text-sm truncate">{friend}</p>
                  <p className="text-[10px] uppercase tracking-widest opacity-60">Active now</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center font-black">{selectedFriend[0]}</div>
              <h3 className="text-lg font-black uppercase italic tracking-tighter">{selectedFriend}</h3>
            </div>
            <button onClick={onClose} className="text-gray-500 hover:text-white"><X size={24}/></button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map(m => (
              <div key={m.id} className={`flex ${m.sender === user.name ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-md p-4 rounded-3xl ${m.sender === user.name ? 'bg-red-600 rounded-br-none' : 'bg-zinc-900 rounded-bl-none border border-white/5'}`}>
                  <p className="text-sm leading-relaxed">{m.text}</p>
                  <p className="text-[8px] uppercase font-bold mt-2 opacity-40">{new Date(m.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSend} className="p-6 border-t border-white/5 flex gap-4 items-center">
            <input 
              type="text" 
              placeholder="Start typing..." 
              className="flex-1 bg-white/5 border border-white/10 rounded-full py-3 px-6 outline-none focus:border-red-600 transition-all text-sm"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center hover:scale-110 transition-transform">
              <Send size={20} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Messenger;
