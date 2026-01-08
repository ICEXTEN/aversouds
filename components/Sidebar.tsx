
import React from 'react';
import { Home, Search, Users, Upload, Heart, ListMusic, LogOut, X, User } from 'lucide-react';
import { UserRole, Language } from '../types';
import { TRANSLATIONS } from '../constants';

interface SidebarProps {
  currentView: string;
  setView: (view: string) => void;
  role: UserRole | null;
  onLogout: () => void;
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, role, onLogout, isOpen, onClose, lang }) => {
  const t = TRANSLATIONS[lang];

  const navItems = [
    { id: 'home', label: t.home, icon: Home },
    { id: 'search', label: t.search, icon: Search },
  ];

  if (role === 'artist') {
    navItems.push({ id: 'collectives', label: t.collectives, icon: Users });
  }

  const personalItems = [
    { id: 'liked', label: t.liked, icon: Heart },
    { id: 'profile', label: t.profile, icon: User },
  ];

  const sidebarClasses = `
    w-64 bg-black border-r border-red-600 h-[calc(100vh-6rem)] 
    flex flex-col py-8 px-4 fixed left-0 top-0 z-[100]
    transition-transform duration-300 ease-in-out
    ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
  `;

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[90] lg:hidden" onClick={onClose} />
      )}

      <div className={sidebarClasses}>
        <div className="flex items-center justify-between mb-10 px-2">
          <button 
            onClick={() => { setView('home'); onClose(); }}
            className="flex items-center gap-2 group"
          >
            <div className="w-8 h-8 bg-red-600 rounded-full shadow-[0_0_15px_rgba(220,38,38,0.4)] group-hover:scale-110 transition-transform"></div>
            <h1 className="text-2xl font-black tracking-tighter uppercase italic group-hover:text-red-600 transition-colors">AVERSOUND</h1>
          </button>
          <button onClick={onClose} className="lg:hidden p-2 text-gray-500 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 flex flex-col gap-8 overflow-y-auto pr-2">
          <div className="flex flex-col gap-2">
            <p className="text-[10px] uppercase font-bold text-gray-500 tracking-widest px-2 mb-2">{t.home}</p>
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`flex items-center gap-4 px-3 py-2.5 rounded transition-all border ${
                  currentView === item.id ? 'bg-red-600 text-white border-white' : 'text-gray-400 border-transparent hover:text-white hover:border-white/20'
                }`}
              >
                <item.icon size={20} />
                <span className="font-semibold text-sm">{item.label}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-[10px] uppercase font-bold text-gray-500 tracking-widest px-2 mb-2">{t.profile}</p>
            {personalItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`flex items-center gap-4 px-3 py-2.5 rounded transition-all border ${
                  currentView === item.id ? 'bg-red-600 text-white border-white' : 'text-gray-400 border-transparent hover:text-white hover:border-white/20'
                }`}
              >
                <item.icon size={20} />
                <span className="font-semibold text-sm">{item.label}</span>
              </button>
            ))}
          </div>

          {role === 'artist' && (
            <div className="flex flex-col gap-2">
               <p className="text-[10px] uppercase font-bold text-gray-500 tracking-widest px-2 mb-2">Studio</p>
               <button 
                onClick={() => setView('upload')}
                className={`flex items-center gap-4 px-3 py-2.5 rounded transition-all border ${
                  currentView === 'upload' ? 'bg-red-600 text-white border-white' : 'text-white border-red-600 bg-red-600/10 hover:bg-red-600'
                }`}
               >
                  <Upload size={20} />
                  <span className="font-semibold text-sm">{t.upload}</span>
               </button>
            </div>
          )}
        </nav>

        <div className="mt-auto pt-6 border-t border-white/5">
          <button onClick={onLogout} className="flex items-center gap-4 px-3 py-2.5 w-full rounded text-gray-500 hover:text-red-600 transition-all group">
            <LogOut size={20} />
            <span className="font-bold text-sm">{t.logout}</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
