
import React from 'react';
import { Track, Playlist, Language } from '../types';
import { Heart, Play, Music } from 'lucide-react';
import { TRANSLATIONS } from '../constants';
import TrackMenu from '../components/TrackMenu';

interface LikedTracksProps {
  tracks: Track[];
  onSelectTrack: (track: Track) => void;
  likedTrackIds: string[];
  onToggleLike: (id: string) => void;
  playlists: Playlist[];
  onAddToPlaylist: (playlistId: string, trackId: string) => void;
  onCreatePlaylist: (name: string, trackId: string) => void;
  lang: Language;
}

const LikedTracks: React.FC<LikedTracksProps> = ({ 
  tracks, onSelectTrack, likedTrackIds, onToggleLike, playlists, onAddToPlaylist, onCreatePlaylist, lang 
}) => {
  const t = TRANSLATIONS[lang];
  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="flex items-end gap-6 pb-8 border-b border-white/10">
        <div className="w-32 h-32 md:w-48 md:h-48 rounded-2xl bg-gradient-to-br from-red-600 to-black flex items-center justify-center shadow-2xl border border-red-600">
          <Heart size={64} className="text-white fill-white animate-pulse" />
        </div>
        <div className="space-y-2">
          <p className="text-xs uppercase font-bold tracking-[0.3em] text-red-500 italic">Playlist</p>
          <h2 className="text-5xl md:text-7xl font-black uppercase italic tracking-tighter">{t.liked}</h2>
          <p className="text-gray-400">{tracks.length} tracks • {t.profile}</p>
        </div>
      </div>

      {tracks.length === 0 ? (
        <div className="py-20 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center border border-dashed border-white/20">
            <Music size={32} className="text-gray-600" />
          </div>
          <p className="text-gray-500 font-bold uppercase tracking-widest italic">{t.noTracks}</p>
        </div>
      ) : (
        <div className="space-y-1">
          {tracks.map((track, index) => (
            <div 
              key={track.id}
              onClick={() => onSelectTrack(track)}
              className="grid grid-cols-12 px-4 py-3 items-center group hover:bg-white/5 rounded-xl cursor-pointer transition-all border border-transparent hover:border-white/10"
            >
              <div className="col-span-1 text-center text-gray-500 font-mono text-sm group-hover:text-red-600">
                {index + 1}
              </div>
              <div className="col-span-8 flex items-center gap-4">
                <img src={track.coverUrl} className="w-10 h-10 rounded object-cover border border-white/10" alt="" />
                <div className="overflow-hidden">
                  <p className="font-bold text-white group-hover:text-red-600 transition-colors truncate">{track.title}</p>
                  <p className="text-xs text-gray-500 truncate uppercase font-bold tracking-widest">{track.artist}</p>
                </div>
              </div>
              <div className="col-span-3 flex items-center justify-end gap-2">
                 <span className="text-xs text-gray-600 font-mono mr-2">{track.duration}</span>
                 <TrackMenu 
                    track={track} 
                    isLiked={true} 
                    onToggleLike={onToggleLike} 
                    playlists={playlists}
                    onAddToPlaylist={onAddToPlaylist}
                    onCreatePlaylist={onCreatePlaylist}
                    lang={lang}
                 />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LikedTracks;
