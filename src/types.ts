export type Genre =
  | 'Action'
  | 'Horror'
  | 'Comedy'
  | 'Sci-Fi'
  | 'Fantasy'
  | 'Mystery'
  | 'Romance'
  | 'Thriller'
  | 'Cyberpunk'
  | 'Adventure'
  | 'Animation';

export type Tone =
  | 'Dark'
  | 'Epic'
  | 'Funny'
  | 'Emotional'
  | 'Suspenseful'
  | 'Mind-Bending'
  | 'Gritty'
  | 'Whimsical'
  | 'Action-Packed';

export type TrailerLength = '30s' | '60s' | '90s';

export interface Character {
  name: string;
  role: string;
  description: string;
  suggestedCast: string;
  keyQuote: string;
}

export type ScenePacing =
  | 'slow_build'
  | 'rising_tension'
  | 'rapid_montage'
  | 'climax'
  | 'silence_drop'
  | 'stinger';

export interface SceneShot {
  sceneNumber: number;
  timestamp: string; // e.g. "0:00 - 0:08"
  shotType: string; // e.g. "Extreme Wide Aerial", "Macro Extreme Close-Up", "Dutch Angle Tracking Shot"
  setting: string; // e.g. "INT. SUBTERRANEAN MARS METROPOLIS - DUST STORM"
  visualDescription: string;
  voiceoverOrDialogue: string;
  speaker: string; // e.g. "NARRATOR / VOICEOVER", "DR. ELENA VANCE", "RADIO STATIC"
  musicCue: string;
  sfxCue: string;
  imagePrompt: string;
  generatedImageUrl?: string;
  pacing: ScenePacing;
}

export interface MusicTheme {
  trackTitle: string;
  style: string;
  tempo: string;
  instruments: string[];
  climaxMoment: string;
  audioVibeDescription: string;
}

export interface EndingTitleCard {
  mainText: string;
  subText: string;
  releaseWindow: string;
  stingerVoiceover: string;
  stingerShot: string;
}

export interface TrailerData {
  id: string;
  title: string;
  tagline: string;
  genre: Genre;
  tone: Tone;
  length: TrailerLength;
  directorStyle: string;
  synopsis: string;
  marketingHook: string;
  characters: Character[];
  scenes: SceneShot[];
  musicTheme: MusicTheme;
  endingTitleCard: EndingTitleCard;
  posterPrompt: string;
  posterImageUrl?: string;
  createdAt: string;
  originalIdea: string;
}

export interface GenerateTrailerPayload {
  idea: string;
  genre?: Genre;
  tone?: Tone;
  length?: TrailerLength;
  directorStyle?: string;
}

export interface TweakTrailerPayload {
  trailer: TrailerData;
  modifier: 'scarier' | 'more_epic' | 'funnier' | 'more_emotional' | 'more_suspenseful' | 'custom';
  customInstructions?: string;
}
