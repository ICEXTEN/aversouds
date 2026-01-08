
import React, { useState } from 'react';
import { Upload as UploadIcon, Music, Image as ImageIcon, CheckCircle } from 'lucide-react';
import { GENRES } from '../constants';
import { Track } from '../types';

interface UploadProps {
  onUploadSuccess: (track: Track) => void;
  artistName: string;
}

const Upload: React.FC<UploadProps> = ({ onUploadSuccess, artistName }) => {
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState(GENRES[1]);
  const [coverUrl, setCoverUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !coverUrl) {
      setError('Будь ласка, заповніть всі обов\'язкові поля.');
      return;
    }

    setIsUploading(true);
    
    // Simulate upload delay
    setTimeout(() => {
      const newTrack: Track = {
        id: Math.random().toString(36).substr(2, 9),
        title,
        artist: artistName,
        genre,
        coverUrl,
        duration: '3:45' // Mock duration
      };
      
      onUploadSuccess(newTrack);
      setIsUploading(false);
    }, 1500);
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-black uppercase tracking-tighter italic border-b-2 border-red-600 inline-block">Завантажити Трек</h2>
        <p className="text-gray-400 mt-2">Поділіться своїм новим шедевром зі світом.</p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Col: Cover Upload Area */}
        <div className="space-y-4">
          <p className="text-xs uppercase font-bold text-gray-500 tracking-widest">Обкладинка</p>
          <div className="aspect-square w-full bg-white/5 border-2 border-dashed border-white/20 rounded-xl flex flex-col items-center justify-center relative group hover:border-red-600 transition-colors cursor-pointer overflow-hidden">
            {coverUrl ? (
              <img src={coverUrl} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <>
                <ImageIcon size={48} className="text-gray-600 group-hover:text-red-600 transition-colors mb-4" />
                <p className="text-xs text-gray-500 text-center px-4">Вставте посилання або оберіть файл</p>
              </>
            )}
            <input 
              type="text" 
              placeholder="URL зображення..."
              className="absolute bottom-0 left-0 right-0 bg-black/80 text-[10px] p-2 outline-none border-t border-white/10"
              value={coverUrl}
              onChange={(e) => setCoverUrl(e.target.value)}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
          <p className="text-[10px] text-gray-500">Рекомендовано: 1000x1000px, JPG або PNG.</p>
        </div>

        {/* Right Col: Metadata */}
        <div className="md:col-span-2 space-y-6">
          <div className="space-y-2">
            <label className="text-xs uppercase font-bold text-gray-500 tracking-widest block">Назва треку *</label>
            <input 
              type="text" 
              placeholder="Введіть назву..." 
              className="w-full bg-white/5 border border-white/10 rounded-lg py-3 px-4 focus:border-red-600 outline-none transition-all"
              value={title}
              onChange={(e) => { setTitle(e.target.value); setError(''); }}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase font-bold text-gray-500 tracking-widest block">Жанр *</label>
            <select 
              className="w-full bg-white/5 border border-white/10 rounded-lg py-3 px-4 focus:border-red-600 outline-none transition-all appearance-none cursor-pointer"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
            >
              {GENRES.filter(g => g !== 'Всі').map(g => (
                <option key={g} value={g} className="bg-black">{g}</option>
              ))}
            </select>
          </div>

          <div className="space-y-4">
             <label className="text-xs uppercase font-bold text-gray-500 tracking-widest block">Аудіофайл</label>
             <div className="border border-white/10 bg-white/5 rounded-xl p-8 flex flex-col items-center justify-center gap-4 hover:border-red-600 transition-all border-dashed border-2 cursor-not-allowed">
                <Music size={32} className="text-gray-600" />
                <p className="text-sm font-semibold text-gray-400">Перетягніть трек сюди (Simulated)</p>
             </div>
          </div>

          {error && <p className="text-red-500 text-xs font-bold">{error}</p>}

          <div className="pt-4">
            <button 
              type="submit"
              disabled={isUploading}
              className={`w-full py-4 bg-red-600 text-white font-black uppercase tracking-[0.2em] rounded shadow-[0_0_20px_rgba(220,38,38,0.3)] hover:shadow-[0_0_30px_rgba(220,38,38,0.5)] transition-all flex items-center justify-center gap-3 ${isUploading ? 'opacity-50 cursor-wait' : ''}`}
            >
              {isUploading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Завантаження...
                </>
              ) : (
                <>
                  <UploadIcon size={20} />
                  Опублікувати
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Upload Tips */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-6 flex gap-4 items-start">
        <CheckCircle className="text-green-500 shrink-0 mt-1" size={20} />
        <div>
           <h4 className="font-bold text-sm mb-1">Порада для успіху</h4>
           <p className="text-xs text-gray-400">Якісні обкладинки та правильно вибрані жанри збільшують шанси потрапити в рекомендації нашої AI-системи.</p>
        </div>
      </div>
    </div>
  );
};

export default Upload;
