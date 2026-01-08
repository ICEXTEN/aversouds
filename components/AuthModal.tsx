
import React from 'react';
import { UserRole } from '../types';
import { User, Mic2, X } from 'lucide-react';

interface AuthModalProps {
  onSelectRole: (role: UserRole) => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ onSelectRole }) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-xl p-4">
      <div className="w-full max-w-4xl grid md:grid-cols-2 gap-8 animate-in fade-in zoom-in duration-500">
        
        {/* Role: Listener */}
        <button 
          onClick={() => onSelectRole('listener')}
          className="group relative h-[400px] bg-black border-2 border-white/10 hover:border-red-600 p-10 flex flex-col items-center justify-center text-center transition-all overflow-hidden rounded-2xl"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-red-600/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-8 border border-white/10 group-hover:border-red-600 group-hover:scale-110 transition-all">
            <User size={48} className="text-white group-hover:text-red-600 transition-colors" />
          </div>
          <h3 className="text-3xl font-black uppercase mb-4 italic tracking-tighter">Слухач</h3>
          <p className="text-gray-400 max-w-xs">Відкривай нову музику, створюй плейлисти та підтримуй улюблених артистів.</p>
          <div className="mt-10 px-6 py-2 border border-white rounded font-bold uppercase text-xs tracking-widest group-hover:bg-red-600 group-hover:border-red-600 transition-all">Обрати</div>
        </button>

        {/* Role: Artist */}
        <button 
          onClick={() => onSelectRole('artist')}
          className="group relative h-[400px] bg-black border-2 border-white/10 hover:border-red-600 p-10 flex flex-col items-center justify-center text-center transition-all overflow-hidden rounded-2xl"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-red-600/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-8 border border-white/10 group-hover:border-red-600 group-hover:scale-110 transition-all">
            <Mic2 size={48} className="text-white group-hover:text-red-600 transition-colors" />
          </div>
          <h3 className="text-3xl font-black uppercase mb-4 italic tracking-tighter">Виконавець</h3>
          <p className="text-gray-400 max-w-xs">Завантажуй треки, шукай об’єднання та розвивай свою музичну кар’єру.</p>
          <div className="mt-10 px-6 py-2 border border-white rounded font-bold uppercase text-xs tracking-widest group-hover:bg-red-600 group-hover:border-red-600 transition-all">Обрати</div>
        </button>

      </div>

      <div className="absolute top-10 left-10 flex items-center gap-3">
        <div className="w-10 h-10 bg-red-600 rounded-full"></div>
        <h1 className="text-3xl font-black tracking-tighter uppercase italic">RedVibe</h1>
      </div>
      
      <p className="absolute bottom-10 text-gray-500 text-xs uppercase tracking-widest">Обери свій шлях у світі музики</p>
    </div>
  );
};

export default AuthModal;
