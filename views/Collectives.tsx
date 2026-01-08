
import React, { useState } from 'react';
import { MOCK_COLLECTIVES } from '../constants';
import { Users, Search, PlusCircle, Lock } from 'lucide-react';
import { UserRole } from '../types';

interface CollectivesProps {
  role: UserRole;
}

const Collectives: React.FC<CollectivesProps> = ({ role }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCollectives = MOCK_COLLECTIVES.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.genre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black uppercase tracking-tighter italic border-b-2 border-red-600 inline-block">Музичні Об’єднання</h2>
          <p className="text-gray-400 mt-2">Знаходь однодумців та створюй нове звучання разом.</p>
        </div>
        
        {role === 'artist' ? (
          <button className="flex items-center justify-center gap-2 px-6 py-3 bg-white text-black font-bold uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all self-start rounded-full border border-white">
            <PlusCircle size={20} />
            Створити своє
          </button>
        ) : (
          <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full text-gray-500 text-xs font-bold uppercase tracking-widest italic">
            <Lock size={14} />
            Створення тільки для виконавців
          </div>
        )}
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
        <input 
          type="text" 
          placeholder="Пошук за назвою або жанром..." 
          className="w-full bg-black border border-white/20 rounded-lg py-4 pl-12 pr-4 focus:border-red-600 outline-none text-white transition-all"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredCollectives.map((c) => (
          <div key={c.id} className="bg-white/5 border border-white/10 p-6 rounded-xl hover:border-red-600 transition-all flex flex-col group relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-red-600/5 -mr-12 -mt-12 rounded-full blur-2xl group-hover:bg-red-600/20 transition-all"></div>
            
            <div className="flex gap-4 mb-6 relative z-10">
              <img src={c.logo} alt={c.name} className="w-20 h-20 rounded-lg border border-white/20 object-cover" />
              <div>
                <h3 className="text-xl font-bold group-hover:text-red-600 transition-colors">{c.name}</h3>
                <span className="inline-block px-2 py-1 bg-red-600/20 text-red-500 text-[10px] font-bold uppercase rounded mt-1 border border-red-600/30">{c.genre}</span>
                <div className="flex items-center gap-1 text-gray-500 text-xs mt-2">
                  <Users size={12} />
                  <span>{c.membersCount} учасників</span>
                </div>
              </div>
            </div>
            <p className="text-gray-400 text-sm line-clamp-3 mb-6 flex-1 relative z-10">{c.description}</p>
            <button className="w-full py-3 border border-white/20 rounded font-bold uppercase text-xs tracking-widest hover:bg-white hover:text-black transition-all relative z-10">Приєднатися</button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Collectives;
