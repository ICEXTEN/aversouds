
import React from 'react';
import { Artist, Track, Album, Playlist, Language, UserAccount } from '../types';
import { TRANSLATIONS, MOCK_ALBUMS } from '../constants';
import { Play, UserPlus, Check, Share2, Heart, Edit3, Music } from 'lucide-react';
import TrackMenu from '../components/TrackMenu';
import { MockServer } from '../services/mockServer';

interface ArtistProfileProps {
  artist: Artist;
  tracks: Track[];
  lang: Language;
  onSelectTrack: (t: Track) => void;
  isLiked: (id: string) => boolean;
  onToggleLike: (id: string) => void;
  playlists: Playlist[];
  onAddToPlaylist: (pId: string, tId: string) => void;
  onCreatePlaylist: (n: string, tId: string) => void;
  currentUser: UserAccount;
  onUpdateUser: (updated: UserAccount) => void;
}

const ArtistProfile: React.FC<ArtistProfileProps> = ({ 
  artist, tracks, lang, onSelectTrack, isLiked, onToggleLike, playlists, onAddToPlaylist, onCreatePlaylist, currentUser, onUpdateUser 
}) => {
  const t = TRANSLATIONS[lang];
  const artistTracks = tracks.filter(tr => tr.artist === artist.name || tr.ownerEmail === artist.email);
  const artistAlbums = MOCK_ALBUMS.filter(al => al.artist === artist.name);
  const isFollowing = currentUser.followingIds?.includes(artist.email);

  const handleFollow = () => {
    const currentFollowing = currentUser.followingIds || [];
    const newFollowing = isFollowing 
      ? currentFollowing.filter(id => id !== artist.email)
      : [...currentFollowing, artist.email];
    
    const updated = MockServer.updateAccount(currentUser.email, { followingIds: newFollowing });
    if (updated) onUpdateUser(updated);
  };

  const isOwner = currentUser.email === artist.email;

  const handleEditAsset = (type: 'avatar' | 'coverUrl') => {
    if (!isOwner) return;
    const current = type === 'avatar' ? artist.avatar : artist.coverUrl;
    const url = prompt(`Вставте посилання на ${type === 'avatar' ? 'нову аватарку' : 'нову шапку'}:`, current);
    if (url) {
      const updated = MockServer.updateAccount(currentUser.email, { [type]: url });
      if (updated) onUpdateUser(updated);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 pb-32">
      {/* Header / Cover */}
      <div className="relative h-80 md:h-[450px] w-full overflow-hidden">
        <img src={artist.coverUrl} className="w-full h-full object-cover" alt="" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
        
        {isOwner && (
          <button 
            onClick={() => handleEditAsset('coverUrl')}
            className="absolute top-6 right-6 p-3 bg-black/60 backdrop-blur-md rounded-full border border-white/10 hover:border-red-600 transition-all text-white/60 hover:text-white"
          >
            <Edit3 size={20} />
          </button>
        )}

        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12 flex flex-col md:flex-row items-center md:items-end gap-8">
          <div className="relative group">
            <img src={artist.avatar} className="w-32 h-32 md:w-48 md:h-48 rounded-full border-4 border-white/10 shadow-2xl object-cover" alt="" />
            {isOwner && (
              <button onClick={() => handleEditAsset('avatar')} className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Edit3 size={32} />
              </button>
            )}
          </div>
          <div className="flex-1 space-y-4 text-center md:text-left">
            <div className="space-y-1">
              <h2 className="text-5xl md:text-8xl font-black uppercase italic tracking-tighter leading-none">{artist.name}</h2>
              <p className="text-red-600 font-bold uppercase tracking-[0.3em] text-sm mb-2">@{artist.artistTag}</p>
              <p className="text-gray-400 font-bold uppercase tracking-[0.3em] text-[10px]">{artist.followers.toLocaleString()} {t.artists}</p>
            </div>
            
            <div className="flex items-center justify-center md:justify-start gap-4">
              {!isOwner && (
                <button 
                  onClick={handleFollow}
                  className={`px-10 py-4 font-black uppercase tracking-widest rounded shadow-xl hover:scale-105 transition-all flex items-center gap-2 ${isFollowing ? 'bg-zinc-800 text-white' : 'bg-red-600 text-white'}`}
                >
                  {isFollowing ? <><Check size={18} /> Підписано</> : <><UserPlus size={18} /> {t.follow}</>}
                </button>
              )}
              <button className="p-4 bg-white/5 border border-white/10 rounded hover:bg-white/10 transition-all">
                <Share2 size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-8 md:p-12 grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-16">
          {/* SoundCloud Style Tracks List */}
          <section className="space-y-8">
            <h3 className="text-3xl font-black uppercase italic tracking-tighter border-b border-white/5 pb-4 flex items-center gap-4">
              Треки
              <button className="w-10 h-10 bg-white text-black rounded-full flex items-center justify-center hover:bg-red-600 hover:text-white transition-all">
                <Play size={20} fill="currentColor" className="ml-1" />
              </button>
            </h3>
            
            <div className="space-y-4">
              {artistTracks.length === 0 ? (
                <div className="p-12 border border-dashed border-white/5 rounded-3xl text-center">
                  <Music size={40} className="text-gray-800 mx-auto mb-4" />
                  <p className="text-gray-600 italic">Виконавець ще не завантажив треки.</p>
                </div>
              ) : (
                artistTracks.map((track) => (
                  <div key={track.id} className="flex gap-6 p-4 bg-zinc-950 border border-white/5 rounded-2xl group hover:border-red-600 transition-all">
                    <div className="relative w-24 h-24 shrink-0 rounded-xl overflow-hidden cursor-pointer" onClick={() => onSelectTrack(track)}>
                      <img src={track.coverUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="" />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Play size={24} fill="white" />
                      </div>
                    </div>
                    <div className="flex-1 flex flex-col justify-between py-1">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">{track.genre}</p>
                          <span className="text-[10px] text-gray-600 font-mono">{track.duration}</span>
                        </div>
                        <h4 onClick={() => onSelectTrack(track)} className="font-bold text-xl cursor-pointer hover:text-red-600 transition-colors">{track.title}</h4>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <button onClick={() => onToggleLike(track.id)} className={`flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border transition-all ${isLiked(track.id) ? 'bg-red-600/10 border-red-600 text-red-600' : 'bg-white/5 border-white/10 text-gray-400 hover:text-white hover:border-white/20'}`}>
                           <Heart size={12} className={isLiked(track.id) ? 'fill-red-600' : ''} /> {isLiked(track.id) ? 'Liked' : 'Like'}
                        </button>
                        <TrackMenu track={track} isLiked={isLiked(track.id)} onToggleLike={onToggleLike} playlists={playlists} onAddToPlaylist={onAddToPlaylist} onCreatePlaylist={onCreatePlaylist} lang={lang} />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Albums Grid */}
          <section className="space-y-8">
             <h3 className="text-3xl font-black uppercase italic tracking-tighter border-b border-white/5 pb-4">Альбоми</h3>
             <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                {artistAlbums.map(album => (
                  <div key={album.id} className="group cursor-pointer space-y-3">
                    <div className="aspect-square relative overflow-hidden rounded-2xl border border-white/10 group-hover:border-red-600 transition-all shadow-2xl">
                      <img src={album.coverUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm group-hover:text-red-600 transition-colors truncate">{album.title}</h4>
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{album.year}</p>
                    </div>
                  </div>
                ))}
             </div>
          </section>
        </div>

        {/* Sidebar info */}
        <aside className="space-y-8">
          <div className="bg-zinc-950 border border-white/5 p-8 rounded-3xl space-y-6">
            <h3 className="text-xs uppercase font-black tracking-widest text-red-600 border-b border-white/5 pb-4">Про виконавця</h3>
            <p className="text-gray-400 text-sm leading-relaxed italic">"{artist.bio}"</p>
            <div className="flex items-center justify-between text-[10px] font-black uppercase text-gray-500">
               <span>Підписників</span>
               <span className="text-white font-mono">{artist.followers.toLocaleString()}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default ArtistProfile;
