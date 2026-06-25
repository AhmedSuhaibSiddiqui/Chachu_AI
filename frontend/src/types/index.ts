// ── Enums matching backend exactly ──────────────────────────────────────────

/** Backend tone values stored in DB session */
export type ToneMode = 'casual' | 'ustaad' | 'sarcastic' | 'professional';

/** Domains detected by domain_detector.py */
export type SkillDomain =
  | 'cooking' | 'coding' | 'video' | 'design' | 'study' | 'finance' | 'general';

/** Moods detected by mood_detector.py — includes new states from upgrade */
export type MoodCategory =
  | 'sad' | 'happy' | 'romantic' | 'motivational' | 'chill'
  | 'nostalgic' | 'party' | 'stressed' | 'angry' | 'tired'
  | 'confused' | 'excited' | 'struggling' | 'default';

/** Reactions returned by reaction_detector.py */
export type ReactionType = 'rizz' | 'sarcastic' | 'funny' | 'professional' | 'hype' | 'comfort' | 'neutral';


// ── Data models ──────────────────────────────────────────────────────────────

export interface YoutubeVideo {
  video_id:  string;
  title:     string;
  channel:   string;
  thumbnail: string;
}

export interface Message {
  id:        string;
  sender:    'user' | 'bot';
  text:      string;
  image?:    string;
  file?:     { data: string; name: string };
  reaction?: ReactionType;
  tracks?:   YoutubeVideo[];
  timestamp: number;
  isAborted?: boolean;
}

export interface Settings {
  tone:     ToneMode;
  nickname: string;
}

export interface ChatResponse {
  reply:    string;
  reaction: ReactionType;
  domain:   SkillDomain;
  song?: {
    mood:   MoodCategory;
    tracks: YoutubeVideo[];
  };
  new_preferences?: Record<string, any>;
}

export interface Conversation {
  id:        string;
  title:     string;
  createdAt: number;
}

export interface User {
  id: string;
  username: string;
  email: string;
  preferences?: Record<string, any>;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface SpotifyTrack {
  spotify_id: string;
  name: string;
  artist: string;
}


