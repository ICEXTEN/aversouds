
import React, { useRef, useState, useEffect } from 'react';
import { Play, SkipBack, SkipForward, Pause, Volume2, Repeat, Shuffle, Heart } from 'lucide-react';
import { Track } from '../types';

interface PlayerProps {
  track: Track | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  isLiked: boolean;
  onToggleLike: () => void;
}

const Player: React.FC<PlayerProps> = ({ track, isPlaying, onTogglePlay, isLiked, onToggleLike }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);

  useEffect(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.play().catch(e => console.error("Playback failed", e));
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying, track]);

  const onTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const onLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const width = rect.width;
    const percentage = x / width;
    audioRef.current.currentTime = percentage * duration;
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (audioRef.current) {
      audioRef.current.volume = val;
    }
  };

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!track) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 h-24 bg-black border-t border-red-600 z-[120] flex items-center px-4 md:px-8 gap-4 md:gap-8 backdrop-blur-md bg-black/95">
      <audio 
        ref={audioRef} 
        src={track.audioUrl} 
        onTimeUpdate={onTimeUpdate}
        onLoadedMetadata={onLoadedMetadata}
        onEnded={onTogglePlay} // Simple loop for demo
      />

      {/* Track Info */}
      <div className="flex items-center gap-3 w-1/4">
        <img src={track.coverUrl} alt={track.title} className="w-14 h-14 rounded border border-white/20 object-cover" />
        <div className="hidden md:block overflow-hidden">
          <p className="font-bold text-white text-sm truncate">{track.title}</p>
          <p className="text-gray-400 text-xs truncate uppercase tracking-widest">{track.artist}</p>
        </div>
        <button 
          onClick={onToggleLike}
          className="ml-2 text-gray-400 hover:text-red-600 transition-colors"
        >
          <Heart size={20} className={isLiked ? "fill-red-600 text-red-600" : ""} />
        </button>
      </div>

      {/* Controls */}
      <div className="flex-1 flex flex-col items-center max-w-2xl">
        <div className="flex items-center gap-6 mb-2">
          <button className="text-gray-400 hover:text-red-600 transition-colors"><Shuffle size={18} /></button>
          <button className="text-white hover:text-red-600 transition-colors"><SkipBack size={24} fill="currentColor" /></button>
          <button 
            onClick={onTogglePlay}
            className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center hover:scale-110 transition-transform shadow-[0_0_15px_rgba(220,38,38,0.5)] border border-white/10"
          >
            {isPlaying ? <Pause size={24} fill="white" /> : <Play size={24} fill="white" className="ml-1" />}
          </button>
          <button className="text-white hover:text-red-600 transition-colors"><SkipForward size={24} fill="currentColor" /></button>
          <button className="text-gray-400 hover:text-red-600 transition-colors"><Repeat size={18} /></button>
        </div>
        
        <div className="w-full flex items-center gap-3 group">
          <span className="text-[10px] text-gray-500 font-mono">{formatTime(currentTime)}</span>
          <div 
            onClick={handleSeek}
            className="flex-1 h-1 bg-white/5 rounded-full relative overflow-hidden cursor-pointer border border-white/5"
          >
            <div 
              className="absolute left-0 top-0 h-full bg-red-600 transition-all duration-100" 
              style={{ width: `${(currentTime / duration) * 100}%` }} 
            />
          </div>
          <span className="text-[10px] text-gray-500 font-mono">{track.duration || formatTime(duration)}</span>
        </div>
      </div>

      {/* Volume / Extra */}
      <div className="w-1/4 flex justify-end items-center gap-4">
        <div className="flex items-center gap-2 group">
          <Volume2 size={20} className="text-gray-400" />
          <input 
            type="range" 
            min="0" 
            max="1" 
            step="0.01" 
            value={volume} 
            onChange={handleVolumeChange}
            className="w-24 h-1 bg-white/5 rounded-full appearance-none cursor-pointer accent-red-600"
          />
        </div>
      </div>
    </div>
  );
};

export default Player;
