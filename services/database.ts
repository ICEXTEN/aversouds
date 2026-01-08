
import { 
  UserAccount, 
  Artist, 
  Track, 
  Playlist, 
  Comment, 
  ChatMessage, 
  CollectiveRequest,
  Language 
} from '../types';
import { MOCK_ARTISTS, MOCK_TRACKS, MOCK_ALBUMS } from '../constants';

const KEYS = {
  ACCOUNTS: 'aver_db_accounts',
  TRACKS: 'aver_db_tracks',
  PLAYLISTS: 'aver_db_playlists',
  COMMENTS: 'aver_db_comments',
  MESSAGES: 'aver_db_messages',
  REQUESTS: 'aver_db_requests',
  SETTINGS: 'aver_db_settings'
};

class AverDatabase {
  private static instance: AverDatabase;

  private constructor() {
    this.init();
  }

  public static getInstance(): AverDatabase {
    if (!AverDatabase.instance) {
      AverDatabase.instance = new AverDatabase();
    }
    return AverDatabase.instance;
  }

  private init() {
    if (!localStorage.getItem(KEYS.ACCOUNTS)) {
      localStorage.setItem(KEYS.ACCOUNTS, JSON.stringify([]));
    }
    if (!localStorage.getItem(KEYS.TRACKS)) {
      localStorage.setItem(KEYS.TRACKS, JSON.stringify([]));
    }
  }

  public getAccounts(): UserAccount[] {
    const data = localStorage.getItem(KEYS.ACCOUNTS);
    return data ? JSON.parse(data) : [];
  }

  public isNicknameAvailable(name: string, currentEmail: string): boolean {
    const accounts = this.getAccounts();
    return !accounts.some(a => a.name.toLowerCase() === name.toLowerCase() && a.email !== currentEmail);
  }

  public saveAccount(acc: UserAccount): { success: boolean; message?: string } {
    const accounts = this.getAccounts();
    if (accounts.find(a => a.email === acc.email)) return { success: false, message: 'Email already exists' };
    if (accounts.find(a => a.name === acc.name)) return { success: false, message: 'Username already exists' };
    
    acc.avatar = acc.avatar || ''; 
    acc.coverUrl = acc.coverUrl || '';
    acc.followingIds = acc.followingIds || [];
    acc.friends = acc.friends || ['AverSound Support'];

    accounts.push(acc);
    localStorage.setItem(KEYS.ACCOUNTS, JSON.stringify(accounts));
    return { success: true };
  }

  public updateAccount(email: string, updates: Partial<UserAccount>): UserAccount | null {
    const accounts = this.getAccounts();
    const idx = accounts.findIndex(a => a.email === email);
    if (idx > -1) {
      accounts[idx] = { ...accounts[idx], ...updates };
      localStorage.setItem(KEYS.ACCOUNTS, JSON.stringify(accounts));
      return accounts[idx];
    }
    return null;
  }

  public findAccount(id: string): UserAccount | undefined {
    return this.getAccounts().find(a => a.email === id || a.name === id || a.artistTag === id);
  }

  public getArtists(): Artist[] {
    const accounts = this.getAccounts();
    const registeredArtists: Artist[] = accounts
      .filter(acc => acc.role === 'artist')
      .map(acc => {
        // REAL follower count: how many users have THIS artist's email in their followingIds
        const realFollowers = accounts.filter(u => u.followingIds?.includes(acc.email)).length;
        
        return {
          id: acc.email,
          name: acc.name,
          artistTag: acc.artistTag,
          email: acc.email,
          avatar: acc.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${acc.name}`,
          coverUrl: acc.coverUrl || 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=2070',
          followers: realFollowers,
          bio: acc.role === 'artist' ? 'Verified Artist on AverSound.' : 'Listener'
        };
      });

    // For mock artists, we should also try to find if they have real followers in our local DB
    const mocks: Artist[] = MOCK_ARTISTS.map(ma => ({
      ...ma,
      followers: accounts.filter(u => u.followingIds?.includes(ma.email)).length + (ma.followers / 10000) // Keep some legacy for mocks but add real ones
    }));

    const all = [...mocks, ...registeredArtists];
    return Array.from(new Map(all.map(a => [a.email, a])).values());
  }

  public getTracks(): Track[] {
    const saved = localStorage.getItem(KEYS.TRACKS);
    const userTracks: Track[] = saved ? JSON.parse(saved) : [];
    const all = [...userTracks, ...MOCK_TRACKS];
    return Array.from(new Map(all.map(t => [t.id, t])).values());
  }

  public saveTrack(track: Track): void {
    const userTracks = JSON.parse(localStorage.getItem(KEYS.TRACKS) || '[]');
    userTracks.unshift(track);
    localStorage.setItem(KEYS.TRACKS, JSON.stringify(userTracks));
  }

  public getMessages(): ChatMessage[] {
    const saved = localStorage.getItem(KEYS.MESSAGES);
    return saved ? JSON.parse(saved) : [
      { id: 'initial', sender: 'AverSound Support', text: 'Welcome to AverSound! Customize your profile in Settings.', timestamp: Date.now() }
    ];
  }

  public saveMessage(msg: ChatMessage): void {
    const msgs = this.getMessages();
    msgs.push(msg);
    localStorage.setItem(KEYS.MESSAGES, JSON.stringify(msgs));
  }

  public getPlaylists(email: string): Playlist[] {
    const saved = JSON.parse(localStorage.getItem(KEYS.PLAYLISTS) || '[]');
    return saved.filter((p: Playlist) => p.ownerEmail === email);
  }

  public savePlaylist(playlist: Playlist): void {
    const all = JSON.parse(localStorage.getItem(KEYS.PLAYLISTS) || '[]');
    const idx = all.findIndex((p: Playlist) => p.id === playlist.id);
    if (idx > -1) all[idx] = playlist; else all.push(playlist);
    localStorage.setItem(KEYS.PLAYLISTS, JSON.stringify(all));
  }

  public getComments(trackId: string): Comment[] {
    const all = JSON.parse(localStorage.getItem(KEYS.COMMENTS) || '[]');
    return all.filter((c: Comment) => c.trackId === trackId);
  }

  public saveComment(comment: Comment): void {
    const all = JSON.parse(localStorage.getItem(KEYS.COMMENTS) || '[]');
    all.push(comment);
    localStorage.setItem(KEYS.COMMENTS, JSON.stringify(all));
  }

  public getLanguage(): Language {
    return (localStorage.getItem(KEYS.SETTINGS) as Language) || 'uk';
  }

  public setLanguage(lang: Language): void {
    localStorage.setItem(KEYS.SETTINGS, lang);
  }
}

export const db = AverDatabase.getInstance();
