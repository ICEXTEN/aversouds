
import React, { useState, useEffect } from 'react';
import { GENRES, TRANSLATIONS } from '../constants';
import { Track, Playlist, Language, Comment } from '../types';
import { getMusicInsights } from '../services/geminiService';
import { Play, MessageCircle, Send } from 'lucide-react';
import TrackMenu from '../components/TrackMenu';
import { MockServer } from '../services/mockServer';

interface HomeProps {
  tracks: Track[];
  onSelectTrack: (track: Track) => void;
  likedTrackIds: string[];
  onToggleLike: (id: string) => void;
  playlists: Playlist[];
  onAddToPlaylist: (playlistId: string, trackId: string) => void;
  onCreatePlaylist: (name: string, trackId: string) => void;
  lang: Language;
}

const Home: React.FC<HomeProps> = ({ tracks, onSelectTrack, likedTrackIds, onToggleLike, playlists, onAddToPlaylist, onCreatePlaylist, lang }) => {
  const [activeGenre, setActiveGenre] = useState('Всі');
  const [insight, setInsight] = useState<string | null>(null);
  const [selectedTrackForComments, setSelectedTrackForComments] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState<Comment[]>([]);
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    if (activeGenre !== 'Всі') {
      getMusicInsights(activeGenre).then(setInsight);
    } else {
      setInsight(null);
    }
  }, [activeGenre]);

  useEffect(() => {
    if (selectedTrackForComments) {
      setComments(MockServer.getComments(selectedTrackForComments));
    }
  }, [selectedTrackForComments]);

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !selectedTrackForComments) return;
    const newComment: Comment = {
      id: Math.random().toString(36).substr(2, 9),
      trackId: selectedTrackForComments,
      userName: 'You',
      text: commentText,
      timestamp: Date.now()
    };
    MockServer.saveComment(newComment);
    setComments([...comments, newComment]);
    setCommentText('');
  };

  const filteredTracks = activeGenre === 'Всі' ? tracks : tracks.filter(t => t.genre === activeGenre);

  return (
    <div className="p-4 md:p-8 space-y-8">
      {/* Hero */}
      <section className="relative h-64 md:h-80 rounded-3xl overflow-hidden border border-red-600 bg-gradient-to-r from-red-950 via-black to-black p-8 flex flex-col justify-end group">
        <div className="relative z-10 max-w-lg">
          <h2 className="text-4xl md:text-7xl font-black mb-4 tracking-tighter uppercase italic">Aver<span className="text-red-600">Sound</span></h2>
          <p className="text-gray-300 text-lg mb-6 max-w-md">{t.home}</p>
        </div>
        <div className="absolute top-0 right-0 w-2/3 h-full bg-[url('https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80')] bg-cover opacity-40 mix-blend-screen grayscale group-hover:grayscale-0 transition-all duration-1000"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
      </section>

      {/* Genres */}
      <div className="sticky top-16 bg-black/80 backdrop-blur-xl py-4 z-20 border-b border-white/5 overflow-x-auto">
        <div className="flex gap-4 min-w-max px-2">
          {GENRES.map((genre) => (
            <button key={genre} onClick={() => setActiveGenre(genre)} className={`px-6 py-2 rounded-full font-bold text-sm transition-all border ${activeGenre === genre ? 'bg-red-600 border-red-600 text-white' : 'border-white/10 text-gray-500 hover:text-white'}`}>
              {genre}
            </button>
          ))}
        </div>
      </div>

      {/* Track Grid */}
      <section>
        {filteredTracks.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full border-2 border-dashed border-white/20 flex items-center justify-center">
              <Play size={24} className="text-gray-600" />
            </div>
            <p className="text-gray-500 font-bold uppercase tracking-widest">{t.noTracks}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
            {filteredTracks.map((track) => (
              <div key={track.id} className="group relative space-y-4">
                <div className="relative aspect-square overflow-hidden rounded-2xl border border-white/5 group-hover:border-red-600 transition-all shadow-2xl">
                  <img onClick={() => onSelectTrack(track)} src={track.coverUrl} alt={track.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 cursor-pointer" />
                  
                  <div className="absolute top-2 right-2 flex flex-col gap-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                    <TrackMenu 
                      track={track} 
                      isLiked={likedTrackIds.includes(track.id)} 
                      onToggleLike={onToggleLike} 
                      playlists={playlists}
                      onAddToPlaylist={onAddToPlaylist}
                      onCreatePlaylist={onCreatePlaylist}
                      lang={lang}
                    />
                    <button 
                      onClick={(e) => { e.stopPropagation(); setSelectedTrackForComments(track.id); }}
                      className="p-2 bg-black/60 backdrop-blur-md rounded-full border border-white/10 hover:border-red-600 transition-all"
                    >
                      <MessageCircle size={18} className="text-white" />
                    </button>
                  </div>

                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                    <Play size={40} fill="white" className="text-white transform translate-y-4 group-hover:translate-y-0 transition-all" />
                  </div>
                </div>
                <div onClick={() => onSelectTrack(track)} className="cursor-pointer">
                  <h4 className="font-bold text-lg truncate group-hover:text-red-600 transition-colors">{track.title}</h4>
                  <p className="text-sm text-gray-500 uppercase tracking-widest font-semibold">{track.artist}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Comments Sidebar/Modal */}
      {selectedTrackForComments && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setSelectedTrackForComments(null)}></div>
          <div className="relative w-full max-w-lg bg-zinc-900 border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[600px]">
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
              <h3 className="text-xl font-black uppercase italic tracking-tighter">{t.comments}</h3>
              <button onClick={() => setSelectedTrackForComments(null)} className="text-gray-500 hover:text-white">Close</button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {comments.map(c => (
                <div key={c.id} className="space-y-1">
                  <p className="text-xs font-black uppercase text-red-600">{c.userName}</p>
                  <div className="bg-white/5 p-3 rounded-xl rounded-tl-none border border-white/5">
                    <p className="text-sm text-gray-200">{c.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handlePostComment} className="p-6 border-t border-white/5 bg-black/40 flex gap-2">
              <input 
                type="text" 
                placeholder="Write a comment..." 
                className="flex-1 bg-white/5 border border-white/10 rounded-full py-2 px-4 outline-none focus:border-red-600 transition-all text-sm"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
              />
              <button type="submit" className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center hover:scale-110 transition-all">
                <Send size={18} />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
