
import { Track, UserRole, Playlist, Comment, Language, CollectiveRequest, UserAccount, Artist, ChatMessage } from '../types';
import { db } from './database';

export const MockServer = {
  getTracks: () => db.getTracks(),
  saveTrack: (track: Track) => db.saveTrack(track),
  
  getAccounts: () => db.getAccounts(),
  updateAccount: (email: string, updates: Partial<UserAccount>) => db.updateAccount(email, updates),
  findAccount: (id: string) => db.findAccount(id),
  saveAccount: (acc: UserAccount) => db.saveAccount(acc),
  isNicknameAvailable: (name: string, currentEmail: string) => db.isNicknameAvailable(name, currentEmail),

  getArtists: () => db.getArtists(),

  getMessages: () => db.getMessages(),
  saveMessage: (msg: ChatMessage) => db.saveMessage(msg),

  getPlaylists: (email: string) => db.getPlaylists(email),
  savePlaylist: (p: Playlist) => db.savePlaylist(p),

  getComments: (trackId: string) => db.getComments(trackId),
  saveComment: (c: Comment) => db.saveComment(c),

  getLanguage: () => db.getLanguage(),
  setLanguage: (lang: Language) => db.setLanguage(lang),

  getRequestsForOwner: (ownerEmail: string): CollectiveRequest[] => {
    const saved = localStorage.getItem('aver_db_requests');
    const all: CollectiveRequest[] = saved ? JSON.parse(saved) : [];
    return all.filter(r => r.status === 'pending');
  },

  saveRequest: (req: CollectiveRequest): void => {
    const saved = localStorage.getItem('aver_db_requests');
    const all: CollectiveRequest[] = saved ? JSON.parse(saved) : [];
    all.push(req);
    localStorage.setItem('aver_db_requests', JSON.stringify(all));
  },

  updateRequestStatus: (id: string, status: 'accepted' | 'rejected'): void => {
    const saved = localStorage.getItem('aver_db_requests');
    const all: CollectiveRequest[] = saved ? JSON.parse(saved) : [];
    const index = all.findIndex(r => r.id === id);
    if (index > -1) {
      all[index].status = status;
      localStorage.setItem('aver_db_requests', JSON.stringify(all));
    }
  }
};
