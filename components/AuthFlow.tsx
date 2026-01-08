
import React, { useState } from 'react';
import { UserRole, UserAccount } from '../types';
import { User, Mic2, Chrome, ArrowRight, ShieldCheck, Mail, Lock, UserPlus, LogIn, AlertCircle, Tag } from 'lucide-react';
import { MockServer } from '../services/mockServer';

interface AuthFlowProps {
  onLogin: (user: UserAccount) => void;
}

const AuthFlow: React.FC<AuthFlowProps> = ({ onLogin }) => {
  const [view, setView] = useState<'selection' | 'login' | 'register'>('selection');
  const [role, setRole] = useState<UserRole | null>(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form States
  const [formData, setFormData] = useState({
    identifier: '', // Email or Name
    password: '',
    email: '',
    name: '',
    artistTag: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSelection = (selectedRole: UserRole) => {
    setRole(selectedRole);
    setView('login');
  };

  const validateArtistTag = (tag: string) => {
    const regex = /^[a-z0-9_-]+$/;
    return regex.test(tag);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      setError('Будь ласка, заповніть всі поля.');
      return;
    }

    if (role === 'artist') {
      if (!formData.artistTag) {
        setError('Тег виконавця обов’язковий.');
        return;
      }
      if (!validateArtistTag(formData.artistTag)) {
        setError('Тег може містити лише малі латинські літери, цифри, "_" та "-".');
        return;
      }
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const newAccount: UserAccount = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: role!,
        artistTag: role === 'artist' ? formData.artistTag : undefined
      };

      const result = MockServer.saveAccount(newAccount);
      if (result.success) {
        onLogin(newAccount);
      } else {
        setError(result.message || 'Сталася помилка при реєстрації.');
        setIsSubmitting(false);
      }
    }, 1000);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.identifier || !formData.password) {
      setError('Введіть дані для входу.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const account = MockServer.findAccount(formData.identifier);
      if (account && account.password === formData.password) {
        onLogin(account);
      } else {
        setError('Неправильний логін або пароль.');
        setIsSubmitting(false);
      }
    }, 80000000); // Very fast for mock, but let's keep it realistic
    // Wait, let's fix the timeout to be short
    setTimeout(() => {
       const account = MockServer.findAccount(formData.identifier);
       if (account && account.password === formData.password) {
         onLogin(account);
       } else {
         setError('Неправильний логін або пароль.');
         setIsSubmitting(false);
       }
    }, 1000);
  };

  const handleGoogleAuth = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      const googleUser: UserAccount = {
        name: 'Google User',
        email: 'google_user@gmail.com',
        role: role || 'listener'
      };
      // Check if exists, if not create
      if (!MockServer.findAccount(googleUser.email)) {
        MockServer.saveAccount(googleUser);
      }
      onLogin(googleUser);
    }, 1500);
  };

  // 1. Role Selection
  if (view === 'selection') {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black p-4 overflow-y-auto">
        <div className="w-full max-w-4xl space-y-12 py-10">
          <div className="text-center space-y-4 animate-in fade-in slide-in-from-top-4 duration-700">
             <div className="flex items-center justify-center gap-3 mb-6">
                <div className="w-12 h-12 bg-red-600 rounded-full shadow-[0_0_20px_rgba(220,38,38,0.5)]"></div>
                <h1 className="text-5xl font-black tracking-tighter italic uppercase">Aver<span className="text-red-600">Sound</span></h1>
             </div>
             <p className="text-gray-400 text-lg uppercase tracking-[0.3em]">Оберіть свій профіль</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <button 
              onClick={() => handleSelection('listener')}
              className="group relative h-[350px] bg-zinc-950 border border-white/10 hover:border-red-600 p-10 flex flex-col items-center justify-center text-center transition-all rounded-3xl"
            >
              <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6 border border-white/10 group-hover:border-red-600 transition-all">
                <User size={40} className="text-white group-hover:text-red-600 transition-colors" />
              </div>
              <h3 className="text-3xl font-black uppercase mb-3 italic tracking-tighter">Слухач</h3>
              <p className="text-gray-500 text-sm max-w-xs">Відкривай музику та створюй свої колекції.</p>
              <div className="mt-8 px-8 py-3 bg-white text-black font-bold uppercase text-[10px] tracking-widest group-hover:bg-red-600 group-hover:text-white transition-all rounded-full flex items-center gap-2">
                Увійти <ArrowRight size={14} />
              </div>
            </button>

            <button 
              onClick={() => handleSelection('artist')}
              className="group relative h-[350px] bg-zinc-950 border border-white/10 hover:border-red-600 p-10 flex flex-col items-center justify-center text-center transition-all rounded-3xl"
            >
              <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6 border border-white/10 group-hover:border-red-600 transition-all">
                <Mic2 size={40} className="text-white group-hover:text-red-600 transition-colors" />
              </div>
              <h3 className="text-3xl font-black uppercase mb-3 italic tracking-tighter">Виконавець</h3>
              <p className="text-gray-500 text-sm max-w-xs">Завантажуй творчість та знаходь об’єднання.</p>
              <div className="mt-8 px-8 py-3 bg-white text-black font-bold uppercase text-[10px] tracking-widest group-hover:bg-red-600 group-hover:text-white transition-all rounded-full flex items-center gap-2">
                Увійти <ArrowRight size={14} />
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. Login or Register Form
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black p-4">
      <div className="w-full max-w-md bg-zinc-950 border border-white/10 p-8 md:p-10 rounded-3xl space-y-8 animate-in zoom-in duration-500">
        
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-red-600 rounded-full mx-auto mb-4 shadow-lg flex items-center justify-center">
             {view === 'login' ? <LogIn size={20} /> : <UserPlus size={20} />}
          </div>
          <h2 className="text-3xl font-black uppercase italic tracking-tight">
            {view === 'login' ? 'З поверненням!' : 'Створити акаунт'}
          </h2>
          <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">
            {role === 'artist' ? 'Профіль виконавця' : 'Профіль слухача'}
          </p>
        </div>

        {error && (
          <div className="bg-red-600/10 border border-red-600/20 p-4 rounded-xl flex items-center gap-3 text-red-500 text-xs font-bold animate-in shake-in">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        <form onSubmit={view === 'login' ? handleLogin : handleRegister} className="space-y-4">
          {view === 'register' && (
            <>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-gray-500 px-2">Нікнейм</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600" size={16} />
                  <input name="name" type="text" placeholder="GeniusProducer" className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-4 outline-none focus:border-red-600 transition-all text-sm" value={formData.name} onChange={handleInputChange} />
                </div>
              </div>
              
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-gray-500 px-2">Електронна пошта</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600" size={16} />
                  <input name="email" type="email" placeholder="example@gmail.com" className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-4 outline-none focus:border-red-600 transition-all text-sm" value={formData.email} onChange={handleInputChange} />
                </div>
              </div>

              {role === 'artist' && (
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-gray-500 px-2">Тег виконавця (тільки a-z, 0-9, _, -)</label>
                  <div className="relative">
                    <Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600" size={16} />
                    <input name="artistTag" type="text" placeholder="dvrst_music" className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-4 outline-none focus:border-red-600 transition-all text-sm" value={formData.artistTag} onChange={handleInputChange} />
                  </div>
                </div>
              )}
            </>
          )}

          {view === 'login' && (
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-gray-500 px-2">Нікнейм або Електронна пошта</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600" size={16} />
                <input name="identifier" type="text" placeholder="Логін..." className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-4 outline-none focus:border-red-600 transition-all text-sm" value={formData.identifier} onChange={handleInputChange} />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-gray-500 px-2">Пароль</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600" size={16} />
              <input name="password" type="password" placeholder="••••••••" className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-4 outline-none focus:border-red-600 transition-all text-sm" value={formData.password} onChange={handleInputChange} />
            </div>
          </div>

          <button 
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 bg-red-600 text-white font-black uppercase tracking-widest rounded-2xl hover:bg-white hover:text-black transition-all shadow-xl flex items-center justify-center gap-3 mt-4"
          >
            {isSubmitting ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              view === 'login' ? 'Увійти' : 'Зареєструватися'
            )}
          </button>
        </form>

        <div className="relative py-4">
           <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10"></div></div>
           <div className="relative flex justify-center text-[10px] uppercase font-black tracking-widest"><span className="bg-zinc-950 px-4 text-gray-600">АБО</span></div>
        </div>

        <button 
          onClick={handleGoogleAuth}
          className="w-full py-4 bg-white/5 border border-white/10 text-white font-bold uppercase text-xs tracking-widest rounded-2xl hover:bg-white hover:text-black transition-all flex items-center justify-center gap-3"
        >
          <Chrome size={18} /> Увійти через Google
        </button>

        <div className="text-center">
          <button 
            onClick={() => setView(view === 'login' ? 'register' : 'login')}
            className="text-xs font-bold text-gray-500 uppercase hover:text-red-600 transition-colors"
          >
            {view === 'login' ? 'Немає акаунту? Створити' : 'Вже є акаунт? Увійти'}
          </button>
        </div>

        <div className="pt-4 border-t border-white/5 text-center">
           <button onClick={() => setView('selection')} className="text-[10px] font-black uppercase text-gray-700 hover:text-white transition-colors">Змінити роль (Слухач/Виконавець)</button>
        </div>
      </div>
    </div>
  );
};

export default AuthFlow;
