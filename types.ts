
export type UserRole = 'listener' | 'artist';
export type Language = 'uk' | 'ru' | 'en' | 'de';

export interface PlaybackSettings {
  crossfadeEnabled: boolean;
  crossfadeSeconds: number;
  gaplessPlayback: boolean;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  genre: string;
  coverUrl: string;
  audioUrl?: string;
  duration: string;
  ownerEmail?: string;
  albumId?: string;
}

export interface Album {
  id: string;
  title: string;
  artist: string;
  coverUrl: string;
  year: string;
}

export interface UserAccount {
  email: string;
  password?: string;
  role: UserRole;
  name: string;
  artistTag?: string; 
  avatar?: string;
  coverUrl?: string;
  followingIds?: string[]; // IDs/Emails of artists they follow
  friends?: string[]; // Names of friends
}

export interface Artist {
  id: string;
  name: string;
  artistTag?: string;
  avatar: string;
  coverUrl: string;
  followers: number;
  bio: string;
  email: string;
}

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  timestamp: number;
}

export interface Comment {
  id: string;
  trackId: string;
  userName: string;
  text: string;
  timestamp: number;
}

export interface Playlist {
  id: string;
  name: string;
  trackIds: string[];
  ownerEmail: string;
}

export interface Collective {
  id: string;
  name: string;
  logo: string;
  description: string;
  genre: string;
  membersCount: number;
  isClosed: boolean;
  ownerEmail: string;
}

export interface CollectiveRequest {
  id: string;
  collectiveId: string;
  userEmail: string;
  userName: string;
  message: string;
  status: 'pending' | 'accepted' | 'rejected';
}

export interface Course {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  price: string;
  tutor: string;
  tutorEmail: string;
  genre: string;
}
