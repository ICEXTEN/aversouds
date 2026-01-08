
import React, { useState, useRef } from 'react';
import { Globe, Play, Sliders, Info, ChevronRight, Check, Languages, ExternalLink, User as UserIcon, Camera, Layout, RefreshCw, AlertTriangle } from 'lucide-react';
import { Language, PlaybackSettings, UserAccount } from '../types';
import { TRANSLATIONS } from '../constants';
import { MockServer } from '../services/mockServer';

interface SettingsProps {
  user: UserAccount;
  lang: Language;
  onLanguageChange: (l: Language) => void;
  playback: PlaybackSettings;
  onPlaybackChange: (p: PlaybackSettings) => void;
  onUpdateUser: (updated: UserAccount) => void;
}

const Settings: React.FC<SettingsProps> = ({ user, lang, onLanguageChange, playback, onPlaybackChange, onUpdateUser }) => {
  const [activeTab, setActiveTab] = useState<'general' | 'playback' | 'profile' | 'eq' | 'about'>('general');
  const [newNickname, setNewNickname] = useState(user.name);
  const [nicknameError, setNicknameError] = useState('');
  const [valProgress, setValProgress] = useState<{ type: string; status: 'idle' | 'loading' | 'error' | 'success'; msg?: string }>({ type: '', status: 'idle' });
  
  const t = TRANSLATIONS[lang];
  const languages: { code: Language; name: string }[] = [
    { code: 'uk', name: 'Українська' },
    { code: 'ru', name: 'Русский' },
    { code: 'en', name: 'English' },
    { code: 'de', name: 'Deutsch' },
  ];

  const validateImage = (file: File, type: 'avatar' | 'cover'): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const w = img.naturalWidth;
          const h = img.naturalHeight;
          
          if (type === 'avatar') {
            if (w < 400 || h < 400) reject('Аватарка має бути мінімум 400x400 пікселів.');
            else if (Math.abs(w - h) > 10) reject('Аватарка має бути квадратною (1:1).');
            else resolve(e.target?.result as string);
          } else {
            if (w < 1200 || h < 400) reject('Шапка має бути мінімум 1200x400 пікселів.');
            else if (w / h < 2.5) reject('Шапка має бути широкоформатною (мінімум 3:1).');
            else resolve(e.target?.result as string);
          }
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'coverUrl') => {
    const file = e.target.files?.[0];
    if (!file) return;

    setValProgress({ type, status: 'loading' });
    try {
      const dataUrl = await validateImage(file, type === 'avatar' ? 'avatar' : 'cover');
      const updated = MockServer.updateAccount(user.email, { [type]: dataUrl });
      if (updated) {
        onUpdateUser(updated);
        setValProgress({ type, status: 'success', msg: 'Зображення оновлено!' });
      }
    } catch (err: any) {
      setValProgress({ type, status: 'error', msg: err });
    }
  };

  const handleNicknameChange = () => {
    if (newNickname === user.name) return;
    if (!newNickname.trim()) {
      setNicknameError('Нікнейм не може бути порожнім');
      return;
    }

    if (MockServer.isNicknameAvailable(newNickname, user.email)) {
      const updated = MockServer.updateAccount(user.email, { name: newNickname });
      if (updated) {
        onUpdateUser(updated);
        setNicknameError('');
        alert('Нікнейм успішно змінено!');
      }
    } else {
      setNicknameError('Цей нікнейм вже зайнятий іншим користувачем.');
    }
  };

  const handleOpenSystemSound = () => alert("Відкриття параметрів звуку...");

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pb-32">
      <h2 className="text-4xl font-black uppercase italic tracking-tighter">{t.settings}</h2>

      <div className="flex flex-col md:flex-row gap-8">
        <aside className="w-full md:w-64 flex flex-col gap-2">
          {[
            { id: 'general', label: t.language, icon: Languages },
            { id: 'profile', label: 'Профіль', icon: UserIcon },
            { id: 'playback', label: t.playback, icon: Play },
            { id: 'eq', label: t.eq, icon: Sliders },
            { id: 'about', label: t.about, icon: Info },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-4 px-4 py-3 rounded-xl font-bold text-sm transition-all border ${
                activeTab === tab.id 
                  ? 'bg-red-600 border-red-600 text-white shadow-lg' 
                  : 'bg-white/5 border-transparent text-gray-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </aside>

        <div className="flex-1 bg-zinc-950 border border-white/10 rounded-3xl p-8 shadow-2xl">
          {activeTab === 'general' && (
            <div className="space-y-6">
              <h3 className="text-xl font-bold uppercase italic tracking-tight border-b border-white/5 pb-4">{t.language}</h3>
              <div className="grid grid-cols-1 gap-3">
                {languages.map(l => (
                  <button
                    key={l.code}
                    onClick={() => onLanguageChange(l.code)}
                    className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                      lang === l.code ? 'border-red-600 bg-red-600/5' : 'border-white/5 bg-white/5 hover:border-white/20'
                    }`}
                  >
                    <span className="font-bold">{l.name}</span>
                    {lang === l.code && <Check size={18} className="text-red-600" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="space-y-10">
              <h3 className="text-xl font-bold uppercase italic tracking-tight border-b border-white/5 pb-4">Налаштування профілю</h3>
              
              {/* Nickname */}
              <div className="space-y-4">
                <label className="text-xs font-black uppercase tracking-widest text-gray-500">Ваш Нікнейм</label>
                <div className="flex gap-4">
                  <input 
                    type="text" 
                    value={newNickname} 
                    onChange={(e) => setNewNickname(e.target.value)}
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-red-600 transition-all"
                  />
                  <button 
                    onClick={handleNicknameChange}
                    className="px-6 bg-white text-black font-black uppercase text-[10px] tracking-widest rounded-xl hover:bg-red-600 hover:text-white transition-all"
                  >
                    Оновити
                  </button>
                </div>
                {nicknameError && <p className="text-red-500 text-[10px] font-bold uppercase">{nicknameError}</p>}
              </div>

              {/* Visuals */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                   <label className="text-xs font-black uppercase tracking-widest text-gray-500">Аватарка (400x400, 1:1)</label>
                   <div className="relative group aspect-square rounded-2xl overflow-hidden border border-white/10 bg-white/5 flex items-center justify-center">
                     {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover" /> : <UserIcon size={48} className="text-white/10" />}
                     <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center cursor-pointer">
                       <Camera size={32} />
                       <span className="text-[10px] font-black uppercase mt-2">Завантажити</span>
                       <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'avatar')} />
                     </label>
                   </div>
                   {valProgress.type === 'avatar' && valProgress.status !== 'idle' && (
                     <p className={`text-[10px] font-bold uppercase ${valProgress.status === 'error' ? 'text-red-500' : 'text-green-500'}`}>{valProgress.msg || (valProgress.status === 'loading' ? 'Валідація...' : '')}</p>
                   )}
                </div>

                <div className="space-y-4">
                   <label className="text-xs font-black uppercase tracking-widest text-gray-500">Шапка (1200x400, 3:1)</label>
                   <div className="relative group aspect-[3/1] rounded-2xl overflow-hidden border border-white/10 bg-white/5 flex items-center justify-center">
                     {user.coverUrl ? <img src={user.coverUrl} className="w-full h-full object-cover" /> : <Layout size={48} className="text-white/10" />}
                     <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center cursor-pointer">
                       <Camera size={32} />
                       <span className="text-[10px] font-black uppercase mt-2">Завантажити</span>
                       <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'coverUrl')} />
                     </label>
                   </div>
                   {valProgress.type === 'coverUrl' && valProgress.status !== 'idle' && (
                     <p className={`text-[10px] font-bold uppercase ${valProgress.status === 'error' ? 'text-red-500' : 'text-green-500'}`}>{valProgress.msg || (valProgress.status === 'loading' ? 'Валідація...' : '')}</p>
                   )}
                </div>
              </div>

              <div className="p-4 bg-red-600/10 border border-red-600/20 rounded-2xl flex gap-3">
                 <AlertTriangle className="text-red-600 shrink-0" size={18} />
                 <p className="text-[10px] text-gray-400 font-bold uppercase leading-relaxed">Система перевіряє розміри та пропорції зображень. Неправильні формати не будуть завантажені.</p>
              </div>
            </div>
          )}

          {activeTab === 'playback' && (
            <div className="space-y-10">
              <h3 className="text-xl font-bold uppercase italic tracking-tight border-b border-white/5 pb-4">{t.playback}</h3>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-lg">{t.gapless}</p>
                    <p className="text-xs text-gray-500">Грати наступну композицію без жодних пауз.</p>
                  </div>
                  <button 
                    onClick={() => onPlaybackChange({ ...playback, gaplessPlayback: !playback.gaplessPlayback, crossfadeEnabled: false })}
                    className={`w-12 h-6 rounded-full transition-all relative ${playback.gaplessPlayback ? 'bg-red-600' : 'bg-white/10'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${playback.gaplessPlayback ? 'left-7' : 'left-1'}`} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'eq' && (
            <div className="space-y-8">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <h3 className="text-xl font-bold uppercase italic tracking-tight">{t.eq}</h3>
                <button onClick={handleOpenSystemSound} className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-full text-xs font-black uppercase tracking-widest transition-all">
                   Налаштування звуку <ExternalLink size={14} />
                </button>
              </div>
              <div className="flex items-center justify-center gap-3 h-48 border-2 border-dashed border-white/5 rounded-2xl bg-white/5 p-4">
                {[1,2,3,4,5,6,7,8,9,10].map((h, i) => (
                   <div key={i} className="flex flex-col items-center gap-2 flex-1">
                      <div className="w-full h-32 bg-zinc-900 rounded-lg relative overflow-hidden">
                        <div className="absolute bottom-0 w-full bg-red-600/20" style={{ height: `${20 + Math.random() * 60}%` }} />
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-1 bg-white rounded-full shadow-lg" />
                      </div>
                      <span className="text-[8px] font-mono text-gray-600">{32 * Math.pow(2, i)}Hz</span>
                   </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'about' && (
            <div className="space-y-6">
              <h3 className="text-xl font-bold uppercase italic tracking-tight border-b border-white/5 pb-4">{t.about}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">AverSound — це не просто музична платформа, це екосистема для творців та поціновувачів справжнього звуку.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
