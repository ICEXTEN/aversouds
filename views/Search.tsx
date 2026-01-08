
import React, { useState, useEffect } from 'react';
import { Search as SearchIcon, Users, GraduationCap, ArrowRight, Lock, CheckCircle2, Music, Play } from 'lucide-react';
import { MOCK_COLLECTIVES, MOCK_COURSES, TRANSLATIONS } from '../constants';
import { Language, Artist, Collective, Course, UserRole, Track } from '../types';

interface SearchProps {
  artists: Artist[];
  tracks: Track[];
  lang: Language;
  role: UserRole;
  initialQuery?: string;
  onSelectArtist: (artist: Artist) => void;
  onSelectTrack: (track: Track) => void;
  onApplyToCollective: (collective: Collective) => void;
  onNavigateToTutor: (email: string) => void;
}

const Search: React.FC<SearchProps> = ({ artists, tracks, lang, role, initialQuery = '', onSelectArtist, onSelectTrack, onApplyToCollective, onNavigateToTutor }) => {
  const [activeTab, setActiveTab] = useState<'all' | 'artists' | 'tracks' | 'collectives' | 'courses'>('all');
  const [query, setQuery] = useState(initialQuery);
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    if (initialQuery) setQuery(initialQuery);
  }, [initialQuery]);

  const filteredArtists = artists.filter(a => 
    a.name.toLowerCase().includes(query.toLowerCase()) || 
    (a.artistTag && a.artistTag.toLowerCase().includes(query.toLowerCase()))
  );
  
  const filteredTracks = tracks.filter(t => 
    t.title.toLowerCase().includes(query.toLowerCase()) || 
    t.artist.toLowerCase().includes(query.toLowerCase())
  );

  const filteredCollectives = MOCK_COLLECTIVES.filter(c => 
    c.name.toLowerCase().includes(query.toLowerCase()) || 
    c.genre.toLowerCase().includes(query.toLowerCase())
  );
  
  const filteredCourses = MOCK_COURSES.filter(c => 
    c.title.toLowerCase().includes(query.toLowerCase()) || 
    c.tutor.toLowerCase().includes(query.toLowerCase())
  );

  const tabs = [
    { id: 'all', label: 'Все', icon: SearchIcon },
    { id: 'artists', label: t.artists, icon: Users },
    { id: 'tracks', label: 'Треки', icon: Music },
    ...(role === 'artist' ? [{ id: 'collectives', label: t.collectives, icon: CheckCircle2 }] : []),
    { id: 'courses', label: t.courses, icon: GraduationCap },
  ];

  return (
    <div className="p-4 md:p-8 space-y-10 animate-in fade-in duration-500 pb-40">
      {/* Search Header */}
      <div className="relative group max-w-4xl mx-auto">
        <SearchIcon className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-red-600 transition-colors" size={24} />
        <input 
          type="text" 
          placeholder="Шукай виконавців, треки, об'єднання..." 
          className="w-full bg-zinc-900 border-2 border-white/5 rounded-3xl py-6 pl-16 pr-6 outline-none focus:border-red-600 focus:bg-black transition-all text-xl font-bold"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide border-b border-white/5">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-3 px-8 py-4 font-black uppercase italic tracking-tighter transition-all whitespace-nowrap border-b-2 ${
              activeTab === tab.id 
                ? 'border-red-600 text-white' 
                : 'border-transparent text-gray-500 hover:text-white'
            }`}
          >
            <tab.icon size={18} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="space-y-12">
        
        {/* Artists Section (SoundCloud style list) */}
        {(activeTab === 'all' || activeTab === 'artists') && filteredArtists.length > 0 && (
          <div className="space-y-6">
            <h3 className="text-xs font-black uppercase tracking-widest text-gray-500 px-2">Виконавці</h3>
            <div className="space-y-4">
              {filteredArtists.map(artist => {
                const artistTracks = tracks.filter(tr => tr.artist === artist.name || tr.ownerEmail === artist.email).slice(0, 3);
                return (
                  <div key={artist.id} className="bg-zinc-950 border border-white/5 rounded-3xl p-6 hover:border-red-600 transition-all group">
                    <div className="flex flex-col md:flex-row gap-8">
                       <div className="flex items-center gap-6 md:w-1/3">
                          <img 
                            src={artist.avatar} 
                            onClick={() => onSelectArtist(artist)}
                            className="w-24 h-24 md:w-32 md:h-32 rounded-full border-2 border-white/10 group-hover:border-red-600 transition-all cursor-pointer object-cover" 
                          />
                          <div className="flex-1">
                             <h4 onClick={() => onSelectArtist(artist)} className="text-2xl font-black uppercase italic tracking-tighter cursor-pointer hover:text-red-600 transition-colors">{artist.name}</h4>
                             <p className="text-red-600 font-bold uppercase text-[10px] tracking-[0.2em] mb-2">@{artist.artistTag}</p>
                             <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest">{artist.followers.toLocaleString()} підписників</p>
                          </div>
                       </div>
                       
                       {/* Artist's Tracks Preview */}
                       <div className="flex-1 space-y-2 border-t md:border-t-0 md:border-l border-white/5 pt-4 md:pt-0 md:pl-8">
                          <p className="text-[9px] font-black uppercase text-gray-600 mb-3">Останні треки</p>
                          {artistTracks.length > 0 ? artistTracks.map(track => (
                            <div key={track.id} onClick={() => onSelectTrack(track)} className="flex items-center justify-between p-2 hover:bg-white/5 rounded-xl cursor-pointer transition-colors group/tr">
                               <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 bg-zinc-900 rounded flex items-center justify-center text-red-600 opacity-0 group-hover/tr:opacity-100 transition-opacity">
                                    <Play size={14} fill="currentColor" />
                                  </div>
                                  <span className="text-sm font-bold text-gray-300 group-hover/tr:text-white">{track.title}</span>
                               </div>
                               <span className="text-[10px] text-gray-600 font-mono">{track.duration}</span>
                            </div>
                          )) : (
                            <p className="text-xs text-gray-700 italic">Ще немає завантажених треків</p>
                          )}
                       </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tracks Section */}
        {(activeTab === 'all' || activeTab === 'tracks') && filteredTracks.length > 0 && (
          <div className="space-y-6">
             <h3 className="text-xs font-black uppercase tracking-widest text-gray-500 px-2">Треки</h3>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredTracks.map(track => (
                  <div key={track.id} onClick={() => onSelectTrack(track)} className="flex items-center gap-4 p-3 bg-zinc-900 border border-white/5 rounded-2xl hover:border-red-600 transition-all cursor-pointer group">
                     <img src={track.coverUrl} className="w-16 h-16 rounded-xl object-cover border border-white/10 group-hover:scale-105 transition-transform" />
                     <div className="flex-1 overflow-hidden">
                        <p className="font-bold truncate text-white">{track.title}</p>
                        <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">{track.artist}</p>
                     </div>
                     <div className="p-3 text-red-600 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Play size={20} fill="currentColor" />
                     </div>
                  </div>
                ))}
             </div>
          </div>
        )}

        {/* Collectives Section */}
        {(activeTab === 'all' || activeTab === 'collectives') && role === 'artist' && filteredCollectives.length > 0 && (
          <div className="space-y-6">
             <h3 className="text-xs font-black uppercase tracking-widest text-gray-500 px-2">Об'єднання</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               {filteredCollectives.map(c => (
                 <div key={c.id} className="bg-zinc-900 border border-white/5 rounded-3xl p-6 flex gap-6 hover:border-red-600 transition-all group">
                    <img src={c.logo} className="w-20 h-20 rounded-2xl border border-white/10 object-cover" />
                    <div className="flex-1">
                       <h4 className="text-xl font-black uppercase italic tracking-tighter">{c.name}</h4>
                       <p className="text-gray-500 text-xs mt-1 line-clamp-1">{c.description}</p>
                       <button onClick={() => onApplyToCollective(c)} className="mt-3 text-[10px] font-black uppercase text-red-600 hover:text-white transition-colors">Переглянути</button>
                    </div>
                 </div>
               ))}
             </div>
          </div>
        )}

        {/* Courses Section */}
        {(activeTab === 'all' || activeTab === 'courses') && filteredCourses.length > 0 && (
          <div className="space-y-6">
             <h3 className="text-xs font-black uppercase tracking-widest text-gray-500 px-2">Курси</h3>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCourses.map(course => (
                   <div key={course.id} className="bg-zinc-900 border border-white/5 rounded-3xl overflow-hidden hover:border-red-600 transition-all flex flex-col h-full group">
                      <div className="aspect-video relative overflow-hidden">
                        <img src={course.thumbnail} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="" />
                        <div className="absolute top-3 left-3 bg-red-600 text-white px-2 py-1 rounded font-black text-[9px] uppercase">{course.price}</div>
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between">
                         <h4 className="font-black uppercase italic text-lg leading-tight group-hover:text-red-600 transition-colors">{course.title}</h4>
                         <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/5">
                            <span className="text-[9px] font-black uppercase text-gray-500">Tutor: {course.tutor}</span>
                         </div>
                      </div>
                   </div>
                ))}
             </div>
          </div>
        )}

        {/* No results */}
        {query && filteredArtists.length === 0 && filteredTracks.length === 0 && filteredCollectives.length === 0 && filteredCourses.length === 0 && (
          <div className="text-center py-20 space-y-4">
             <div className="w-16 h-16 bg-white/5 border-2 border-dashed border-white/10 rounded-full mx-auto flex items-center justify-center">
                <SearchIcon size={24} className="text-gray-700" />
             </div>
             <p className="text-gray-500 font-bold uppercase tracking-widest italic">Нічого не знайдено за запитом "{query}"</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Search;
