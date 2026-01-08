
import React, { useState, useRef } from 'react';
import { User, Settings as SettingsIcon, ListMusic, Globe, ChevronRight, Edit3, Users, Heart, Camera, Layout } from 'lucide-react';
import { Language, UserRole, Playlist, UserAccount, Artist } from '../types';
import { TRANSLATIONS } from '../constants';
import { MockServer } from '../services/mockServer';

interface ProfileProps {
  user: UserAccount;
  lang: Language;
  playlists: Playlist[];
  onSelectPlaylist: (id: string) => void;
  onGoToSettings: () => void;
  onUpdateUser: (updated: UserAccount) => void;
  artists: Artist[];
  onSelectArtist: (a: Artist) => void;
}

const Profile: React.FC<ProfileProps> = ({ user, lang, playlists, onSelectPlaylist, onGoToSettings, onUpdateUser, artists, onSelectArtist }) => {
  const [activeTab, setActiveTab] = useState<'playlists' | 'following' | 'friends'>('playlists');
  const t = TRANSLATIONS[lang];
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingType, setEditingType] = useState<'avatar' | 'coverUrl' | null>(null);

  const validateAndUpload = (file: File, type: 'avatar' | 'coverUrl') => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        
        if (type === 'avatar') {
          if (w < 400 || h < 400 || Math.abs(w - h) > 20) {
            alert('Помилка: Аватарка має бути мінімум 400x400 та квадратною.');
            return;
          }
        } else {
          if (w < 1200 || h < 400 || w / h < 2.5) {
            alert('Помилка: Шапка має бути мінімум 1200x400 та широкоформатною.');
            return;
          }
        }
        
        const updated = MockServer.updateAccount(user.email, { [type]: e.target?.result as string });
        if (updated) onUpdateUser(updated);
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleEditClick = (type: 'avatar' | 'coverUrl') => {
    setEditingType(type);
    fileInputRef.current?.click();
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && editingType) {
      validateAndUpload(file, editingType);
    }
  };

  const followedArtists = artists.filter(a => user.followingIds?.includes(a.email));

  return (
    <div className="p-4 md:p-8 space-y-12 animate-in fade-in duration-500 pb-20">
      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={onFileChange} />
      
      {/* Header with Cover */}
      <div className="relative h-64 md:h-80 w-full rounded-3xl overflow-hidden border border-white/5 bg-zinc-900">
        {user.coverUrl ? (
          <img src={user.coverUrl} className="w-full h-full object-cover" alt="" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-white/5">
             <Layout size={64} />
             <p className="text-[10px] font-black uppercase tracking-widest mt-2">Немає шапки профілю</p>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
        <button 
          onClick={() => handleEditClick('coverUrl')}
          className="absolute top-6 right-6 p-3 bg-black/60 backdrop-blur-md rounded-full border border-white/10 hover:border-red-600 transition-all text-white/60 hover:text-white"
        >
          <Edit3 size={20} />
        </button>

        <div className="absolute bottom-0 left-0 p-8 flex flex-col md:flex-row items-center md:items-end gap-8 w-full">
          <div className="relative group">
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-white/10 shadow-2xl overflow-hidden bg-zinc-800 flex items-center justify-center">
              {user.avatar ? (
                <img src={user.avatar} className="w-full h-full object-cover" alt="" />
              ) : (
                <User size={64} className="text-white/5" />
              )}
            </div>
            <button 
              onClick={() => handleEditClick('avatar')}
              className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
            >
              <Camera size={32} />
            </button>
          </div>
          <div className="space-y-3 text-center md:text-left flex-1">
            <h2 className="text-5xl font-black tracking-tighter italic uppercase leading-none truncate max-w-lg">{user.name}</h2>
            {user.role === 'artist' && user.artistTag && (
              <p className="text-red-600 font-bold uppercase tracking-[0.2em] text-xs">@{user.artistTag}</p>
            )}
            <div className="flex justify-center md:justify-start gap-2">
               <div className="inline-block px-4 py-1.5 bg-red-600/10 border border-red-600/30 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] text-red-500">
                {user.role === 'artist' ? 'Verified Artist' : 'Premium Listener'}
              </div>
            </div>
          </div>
          <div className="hidden md:flex gap-4 self-end mb-2">
            <button onClick={onGoToSettings} className="p-3 bg-white/5 border border-white/10 rounded-2xl hover:border-red-600 transition-all">
              <SettingsIcon size={20} />
            </button>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          <div className="flex gap-4 border-b border-white/5 pb-4">
            <button onClick={() => setActiveTab('playlists')} className={`text-sm font-black uppercase tracking-widest pb-2 border-b-2 transition-all ${activeTab === 'playlists' ? 'border-red-600 text-white' : 'border-transparent text-gray-500 hover:text-white'}`}>
              Плейлисти
            </button>
            <button onClick={() => setActiveTab('following')} className={`text-sm font-black uppercase tracking-widest pb-2 border-b-2 transition-all ${activeTab === 'following' ? 'border-red-600 text-white' : 'border-transparent text-gray-500 hover:text-white'}`}>
              Підписки ({user.followingIds?.length || 0})
            </button>
            <button onClick={() => setActiveTab('friends')} className={`text-sm font-black uppercase tracking-widest pb-2 border-b-2 transition-all ${activeTab === 'friends' ? 'border-red-600 text-white' : 'border-transparent text-gray-500 hover:text-white'}`}>
              Друзі ({user.friends?.length || 0})
            </button>
          </div>

          {activeTab === 'playlists' && (
            <div className="space-y-3">
              {playlists.length === 0 ? (
                <div className="p-12 border border-dashed border-white/5 rounded-3xl flex flex-col items-center justify-center text-center">
                  <ListMusic size={40} className="text-gray-700 mb-4" />
                  <p className="text-gray-500 italic text-sm">Поки жодного плейлиста.</p>
                </div>
              ) : (
                playlists.map(p => (
                  <button key={p.id} onClick={() => onSelectPlaylist(p.id)} className="w-full flex items-center justify-between p-4 bg-zinc-900 border border-white/5 rounded-2xl hover:border-red-600 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-black border border-white/5 rounded-xl flex items-center justify-center">
                        <ListMusic size={24} className="text-gray-700" />
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-lg">{p.name}</p>
                        <p className="text-xs text-gray-500 uppercase font-black tracking-widest">{p.trackIds.length} треків</p>
                      </div>
                    </div>
                    <ChevronRight size={20} className="text-gray-700" />
                  </button>
                ))
              )}
            </div>
          )}

          {activeTab === 'following' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {followedArtists.length === 0 ? (
                <div className="sm:col-span-2 p-12 border border-dashed border-white/5 rounded-3xl text-center">
                   <p className="text-gray-500 italic text-sm">Ви ще ні на кого не підписані.</p>
                </div>
              ) : (
                followedArtists.map(a => (
                  <div key={a.id} onClick={() => onSelectArtist(a)} className="flex items-center gap-4 p-4 bg-zinc-900 border border-white/5 rounded-2xl cursor-pointer hover:border-red-600 transition-all group">
                     <img src={a.avatar} className="w-12 h-12 rounded-full border border-white/10 group-hover:scale-110 transition-transform" />
                     <div className="flex-1 overflow-hidden">
                       <p className="font-bold truncate">{a.name}</p>
                       <p className="text-[10px] text-red-600 uppercase font-bold tracking-widest">@{a.artistTag}</p>
                     </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'friends' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {user.friends?.map(friend => (
                <div key={friend} className="flex items-center gap-4 p-4 bg-zinc-900 border border-white/5 rounded-2xl">
                   <div className="w-12 h-12 rounded-full bg-red-600/20 flex items-center justify-center text-red-600 font-black">{friend[0]}</div>
                   <div className="flex-1">
                     <p className="font-bold">{friend}</p>
                     <p className="text-[10px] text-green-500 uppercase font-bold tracking-widest">В мережі</p>
                   </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-zinc-950 border border-white/5 p-8 rounded-3xl space-y-6">
             <h3 className="text-xs uppercase font-black tracking-widest text-red-600 border-b border-white/5 pb-4">Статистика</h3>
             <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 text-center space-y-1">
                   <p className="text-3xl font-black text-white">{user.role === 'artist' ? '12.4K' : user.followingIds?.length}</p>
                   <p className="text-[8px] uppercase font-bold text-gray-500 tracking-widest">{user.role === 'artist' ? 'Підписників' : 'Підписки'}</p>
                </div>
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 text-center space-y-1">
                   <p className="text-3xl font-black text-white">{playlists.length}</p>
                   <p className="text-[8px] uppercase font-bold text-gray-500 tracking-widest">Плейлисти</p>
                </div>
             </div>
             <button onClick={onGoToSettings} className="w-full py-4 border border-white/10 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all flex items-center justify-center gap-2">
               <SettingsIcon size={16} /> Налаштування
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
