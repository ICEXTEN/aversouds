
import React, { useState, useEffect } from 'react';
import { UserRole, Track, Playlist, Language, PlaybackSettings, Artist, Collective, CollectiveRequest, UserAccount } from './types';
import Sidebar from './components/Sidebar';
import Player from './components/Player';
import AuthFlow from './components/AuthFlow';
import Home from './views/Home';
import Search from './views/Search';
import Collectives from './views/Collectives';
import Upload from './views/Upload';
import LikedTracks from './views/LikedTracks';
import Profile from './views/Profile';
import Settings from './views/Settings';
import ArtistProfile from './views/ArtistProfile';
import Messenger from './components/Messenger';
import { MockServer } from './services/mockServer';
import { Search as SearchIcon, Bell, Menu, Check, X, Send, MessageSquare } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<UserAccount | null>(null);
  const [currentView, setView] = useState('home');
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMessengerOpen, setIsMessengerOpen] = useState(false);
  const [likedTrackIds, setLikedTrackIds] = useState<string[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [lang, setLang] = useState<Language>('uk');
  const [selectedArtist, setSelectedArtist] = useState<Artist | null>(null);
  const [showNotificationMenu, setShowNotificationMenu] = useState(false);
  const [requests, setRequests] = useState<CollectiveRequest[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [applyingTo, setApplyingTo] = useState<Collective | null>(null);
  const [applicationText, setApplicationText] = useState('');

  const [playbackSettings, setPlaybackSettings] = useState<PlaybackSettings>({
    crossfadeEnabled: false,
    crossfadeSeconds: 5,
    gaplessPlayback: true
  });

  const refreshData = () => {
    setTracks(MockServer.getTracks());
    setArtists(MockServer.getArtists());
    if (user) {
      setPlaylists(MockServer.getPlaylists(user.email));
      setRequests(MockServer.getRequestsForOwner(user.email));
      const accounts = MockServer.getAccounts();
      const freshUser = accounts.find(a => a.email === user.email);
      if (freshUser) setUser(freshUser);
    }
  };

  useEffect(() => {
    refreshData();
    setLang(MockServer.getLanguage());

    const savedSession = localStorage.getItem('aversound_session_v3');
    if (savedSession && savedSession !== "null") {
      try {
        const u = JSON.parse(savedSession);
        if (u && u.email) setUser(u);
      } catch (e) { console.error("Session error", e); }
    }

    const savedLikes = localStorage.getItem('aversound_likes_v3');
    if (savedLikes) {
      try { setLikedTrackIds(JSON.parse(savedLikes)); } catch (e) {}
    }

    const savedPlayback = localStorage.getItem('aversound_playback_v3');
    if (savedPlayback) {
      try { setPlaybackSettings(JSON.parse(savedPlayback)); } catch (e) {}
    }
  }, []);

  useEffect(() => {
    if (user) {
      refreshData();
      localStorage.setItem('aversound_session_v3', JSON.stringify(user));
    }
  }, [user?.email, user?.name, user?.followingIds, user?.avatar, user?.coverUrl]);

  useEffect(() => {
    localStorage.setItem('aversound_likes_v3', JSON.stringify(likedTrackIds));
  }, [likedTrackIds]);

  const handleLogin = (userAccount: UserAccount) => {
    setUser(userAccount);
    localStorage.setItem('aversound_session_v3', JSON.stringify(userAccount));
    setView('home');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('aversound_session_v3');
    setView('home');
    setIsMessengerOpen(false);
  };

  const navigateTo = (view: string) => {
    setView(view);
    setIsSidebarOpen(false);
    setSelectedArtist(null);
    if (view !== 'search') setSearchQuery('');
  };

  if (!user) {
    return <AuthFlow onLogin={handleLogin} />;
  }

  const handleHeaderSearch = (q: string) => {
    setSearchQuery(q);
    if (currentView !== 'search') setView('search');
    if (selectedArtist) setSelectedArtist(null);
  };

  const renderView = () => {
    const commonProps = {
      onSelectTrack: (t: Track) => { setCurrentTrack(t); setIsPlaying(true); },
      likedTrackIds,
      onToggleLike: (id: string) => setLikedTrackIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]),
      playlists,
      onAddToPlaylist: (pId: string, tId: string) => {
        const p = playlists.find(x => x.id === pId);
        if (p && !p.trackIds.includes(tId)) {
          const u = { ...p, trackIds: [...p.trackIds, tId] };
          MockServer.savePlaylist(u);
          setPlaylists(playlists.map(x => x.id === pId ? u : x));
        }
      },
      onCreatePlaylist: (name: string, trackId: string) => {
        const nP: Playlist = { id: Math.random().toString(36).substr(2, 9), name, ownerEmail: user.email, trackIds: trackId ? [trackId] : [] };
        MockServer.savePlaylist(nP);
        setPlaylists([...playlists, nP]);
      },
      lang
    };

    if (selectedArtist) {
      return (
        <ArtistProfile 
          artist={selectedArtist} 
          tracks={tracks} 
          isLiked={(id) => likedTrackIds.includes(id)} 
          currentUser={user}
          onUpdateUser={setUser}
          {...commonProps} 
        />
      );
    }

    switch (currentView) {
      case 'home': return <Home tracks={tracks} {...commonProps} />;
      case 'search': return (
        <Search 
          artists={artists} 
          tracks={tracks}
          lang={lang} 
          role={user.role} 
          initialQuery={searchQuery}
          onSelectArtist={(a) => setSelectedArtist(a)} 
          onSelectTrack={commonProps.onSelectTrack}
          onApplyToCollective={(c) => c.isClosed ? setApplyingTo(c) : alert('Приєднано до ' + c.name)} 
          onNavigateToTutor={(email) => { const a = artists.find(x => x.email === email); if (a) setSelectedArtist(a); }}
        />
      );
      case 'collectives': return <Collectives role={user.role} />;
      case 'upload': return user.role === 'artist' ? <Upload onUploadSuccess={(t) => { MockServer.saveTrack(t); setTracks([t, ...tracks]); setView('home'); }} artistName={user.name} /> : <Home tracks={tracks} {...commonProps} />;
      case 'liked': return <LikedTracks tracks={tracks.filter(t => likedTrackIds.includes(t.id))} {...commonProps} />;
      case 'profile': return <Profile user={user} lang={lang} playlists={playlists} onSelectPlaylist={(id) => {}} onGoToSettings={() => setView('settings')} onUpdateUser={setUser} artists={artists} onSelectArtist={setSelectedArtist} />;
      case 'settings': return <Settings user={user} lang={lang} onLanguageChange={(l) => { setLang(l); MockServer.setLanguage(l); }} playback={playbackSettings} onPlaybackChange={(p) => { setPlaybackSettings(p); localStorage.setItem('aversound_playback_v3', JSON.stringify(p)); }} onUpdateUser={setUser} />;
      default: return <Home tracks={tracks} {...commonProps} />;
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex selection:bg-red-600/30">
      <Sidebar currentView={currentView} setView={navigateTo} role={user.role} onLogout={handleLogout} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} lang={lang} />
      <main className="flex-1 lg:ml-64 pb-32">
        <header className="h-20 flex items-center justify-between px-4 md:px-8 border-b border-white/5 sticky top-0 bg-black/95 z-30 backdrop-blur-xl">
          <div className="flex items-center gap-4 lg:hidden">
            <button onClick={() => setIsSidebarOpen(true)} className="p-2 -ml-2 hover:bg-white/10 rounded-full transition-all"><Menu size={24} /></button>
            <h1 onClick={() => setView('home')} className="text-2xl font-black italic cursor-pointer">AVERSOUND</h1>
          </div>
          <div className="hidden md:flex flex-1 max-w-xl mx-8 relative group">
             <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-red-600 transition-colors" size={18} />
             <input 
              type="text" 
              placeholder="Шукай шедеври..." 
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-4 outline-none focus:border-red-600 focus:bg-white/10 transition-all text-sm" 
              value={searchQuery}
              onChange={(e) => handleHeaderSearch(e.target.value)}
              onClick={() => { if(currentView !== 'search') setView('search'); }}
             />
          </div>
          <div className="flex items-center gap-4 relative">
             <button onClick={() => setIsMessengerOpen(true)} className="p-2 text-gray-400 hover:text-white transition-colors"><MessageSquare size={22} /></button>
             <button onClick={() => setShowNotificationMenu(!showNotificationMenu)} className="p-2 text-gray-400 hover:text-white transition-colors relative">
                <Bell size={22} />
                {requests.length > 0 && <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-600 rounded-full animate-pulse shadow-lg" />}
             </button>
             <button onClick={() => setView('profile')} className="flex items-center gap-3 bg-zinc-900 pl-2 pr-4 py-2 rounded-2xl border border-white/5 hover:border-red-600 transition-all group">
                {user.avatar ? <img src={user.avatar} className="w-8 h-8 rounded-full border border-white/10 object-cover group-hover:scale-110 transition-transform" /> : <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center font-black text-xs">{user.name[0]}</div>}
                <span className="text-xs font-black text-gray-300 hidden sm:inline uppercase tracking-widest">{user.name}</span>
             </button>
          </div>
        </header>
        <div className="max-w-7xl mx-auto">{renderView()}</div>
      </main>
      {isMessengerOpen && <Messenger user={user} onClose={() => setIsMessengerOpen(false)} />}
      <Player track={currentTrack} isPlaying={isPlaying} onTogglePlay={() => setIsPlaying(!isPlaying)} isLiked={currentTrack ? likedTrackIds.includes(currentTrack.id) : false} onToggleLike={() => currentTrack && (likedTrackIds.includes(currentTrack.id) ? setLikedTrackIds(prev => prev.filter(x => x !== currentTrack.id)) : setLikedTrackIds(prev => [...prev, currentTrack.id]))} />
    </div>
  );
};

export default App;
