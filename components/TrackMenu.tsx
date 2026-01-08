
import React, { useState, useRef, useEffect } from 'react';
import { MoreVertical, Heart, Plus, Share2, PlusSquare } from 'lucide-react';
import { Track, Playlist, Language } from '../types';
import { TRANSLATIONS } from '../constants';

interface TrackMenuProps {
  track: Track;
  isLiked: boolean;
  onToggleLike: (id: string) => void;
  playlists: Playlist[];
  onAddToPlaylist: (playlistId: string, trackId: string) => void;
  onCreatePlaylist: (name: string, trackId: string) => void;
  lang: Language;
}

const TrackMenu: React.FC<TrackMenuProps> = ({ 
  track, isLiked, onToggleLike, playlists, onAddToPlaylist, onCreatePlaylist, lang 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showPlaylistMenu, setShowPlaylistMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setShowPlaylistMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleShare = () => {
    navigator.clipboard.writeText(`${window.location.origin}/track/${track.id}`);
    alert('Link copied to clipboard!');
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={menuRef}>
      <button 
        onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
        className="p-2 hover:bg-white/10 rounded-full transition-colors"
      >
        <MoreVertical size={18} className="text-gray-400" />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-10 w-56 bg-zinc-900 border border-white/10 rounded-xl shadow-2xl z-[60] overflow-hidden animate-in fade-in slide-in-from-top-2">
          <button 
            onClick={(e) => { e.stopPropagation(); onToggleLike(track.id); setIsOpen(false); }}
            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 text-sm font-semibold transition-colors border-b border-white/5"
          >
            <Heart size={16} className={isLiked ? "fill-red-600 text-red-600" : ""} />
            {isLiked ? 'Видалити з улюблених' : t.liked}
          </button>

          <div className="relative">
            <button 
              onClick={(e) => { e.stopPropagation(); setShowPlaylistMenu(!showPlaylistMenu); }}
              className="w-full flex items-center justify-between gap-3 px-4 py-3 hover:bg-white/5 text-sm font-semibold transition-colors"
            >
              <div className="flex items-center gap-3">
                <Plus size={16} />
                {t.addToPlaylist}
              </div>
              <Plus size={12} className="rotate-45 opacity-50" />
            </button>

            {showPlaylistMenu && (
              <div className="absolute right-full top-0 mr-1 w-48 bg-zinc-800 border border-white/10 rounded-lg shadow-xl z-[70] py-1">
                {playlists.map(p => (
                  <button 
                    key={p.id}
                    onClick={(e) => { e.stopPropagation(); onAddToPlaylist(p.id, track.id); setIsOpen(false); }}
                    className="w-full text-left px-4 py-2 hover:bg-white/5 text-xs font-bold truncate"
                  >
                    {p.name}
                  </button>
                ))}
                <button 
                  onClick={(e) => { e.stopPropagation(); const name = prompt('Playlist Name?'); if(name) onCreatePlaylist(name, track.id); setIsOpen(false); }}
                  className="w-full flex items-center gap-2 px-4 py-2 hover:bg-red-600 text-xs font-bold text-red-500 hover:text-white transition-colors border-t border-white/5"
                >
                  <PlusSquare size={14} />
                  {t.createPlaylist}
                </button>
              </div>
            )}
          </div>

          <button 
            onClick={(e) => { e.stopPropagation(); handleShare(); }}
            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 text-sm font-semibold transition-colors border-t border-white/5"
          >
            <Share2 size={16} />
            {t.share}
          </button>
        </div>
      )}
    </div>
  );
};

export default TrackMenu;
