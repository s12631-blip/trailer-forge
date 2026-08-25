import React, { useState } from 'react';
import {
  Sparkles,
  Film,
  Zap,
  Clock,
  Palette,
  Compass,
  ArrowRight,
  Flame,
  Skull,
  Smile,
  Eye,
  Crosshair,
  Volume2,
  Wand2,
  Tv,
  CheckCircle2,
  Loader2,
  HelpCircle,
} from 'lucide-react';
import type { Genre, Tone, TrailerLength, GenerateTrailerPayload } from '../types';
import { cinematicAudio } from '../utils/cinematicAudio';

interface StudioHomeScreenProps {
  onGenerate: (payload: GenerateTrailerPayload) => void;
  isLoading: boolean;
  loadingStep: string;
}

const EXAMPLE_IDEAS = [
  {
    title: 'Subterranean Mars Metropolis',
    idea: 'An astronaut discovers a mysterious glowing ancient city hidden underneath Mars.',
    genre: 'Sci-Fi' as Genre,
    tone: 'Epic' as Tone,
    length: '60s' as TrailerLength,
    director: 'Denis Villeneuve',
    badge: 'Sci-Fi Epic',
    icon: '🚀',
  },
  {
    title: 'The Mimic Frequency',
    idea: 'Deep-sea researchers in the Mariana Trench realize the sonar signals they are tracking are mimicking their own heartbeats.',
    genre: 'Horror' as Genre,
    tone: 'Suspenseful' as Tone,
    length: '60s' as TrailerLength,
    director: 'Jordan Peele',
    badge: 'Psychological Horror',
    icon: '👁️',
  },
  {
    title: 'The Time Clockmaker',
    idea: 'A disgraced clockmaker is summoned to repair a giant celestial sphere that stops time across seven magical kingdoms.',
    genre: 'Fantasy' as Genre,
    tone: 'Epic' as Tone,
    length: '90s' as TrailerLength,
    director: 'Guillermo del Toro',
    badge: 'Epic Fantasy',
    icon: '⏳',
  },
  {
    title: 'Memory Noir 2099',
    idea: 'In 2099 Neo-Tokyo, a cybernetic detective is hired to solve a murder where the only suspect is his own future self.',
    genre: 'Cyberpunk' as Genre,
    tone: 'Mind-Bending' as Tone,
    length: '60s' as TrailerLength,
    director: 'Christopher Nolan',
    badge: 'Sci-Fi Mystery',
    icon: '🏙️',
  },
  {
    title: 'Five Stars & Garlic',
    idea: 'A grumpy retired Michelin-star chef must defend his luxury mountain resort from a vampire syndicate using only gourmet kitchen utensils.',
    genre: 'Comedy' as Genre,
    tone: 'Funny' as Tone,
    length: '60s' as TrailerLength,
    director: 'Quentin Tarantino',
    badge: 'Action Comedy',
    icon: '🍳',
  },
  {
    title: 'The Tomorrow Frequency',
    idea: 'A solitary park ranger in an endless national forest finds a shortwave radio that broadcasts tomorrow morning’s fatal disasters.',
    genre: 'Mystery' as Genre,
    tone: 'Dark' as Tone,
    length: '60s' as TrailerLength,
    director: 'David Fincher',
    badge: 'Dark Thriller',
    icon: '📻',
  },
];

const GENRES: { id: Genre; label: string; icon: string }[] = [
  { id: 'Sci-Fi', label: 'Sci-Fi', icon: '🚀' },
  { id: 'Action', label: 'Action', icon: '💥' },
  { id: 'Horror', label: 'Horror', icon: '💀' },
  { id: 'Thriller', label: 'Thriller', icon: '⚡' },
  { id: 'Mystery', label: 'Mystery', icon: '🔍' },
  { id: 'Fantasy', label: 'Fantasy', icon: '⚔️' },
  { id: 'Comedy', label: 'Comedy', icon: '😂' },
  { id: 'Cyberpunk', label: 'Cyberpunk', icon: '🌆' },
  { id: 'Romance', label: 'Romance', icon: '🥀' },
  { id: 'Animation', label: 'Animation', icon: '🎨' },
];

const TONES: { id: Tone; label: string; desc: string; color: string }[] = [
  { id: 'Epic', label: 'Epic', desc: 'Towering stakes, massive scale & soaring orchestral crescendos', color: 'from-amber-500/20 to-orange-500/10 border-amber-500/40 text-amber-300' },
  { id: 'Dark', label: 'Dark', desc: 'Gritty, ominous atmosphere with chilling undertones', color: 'from-zinc-800 to-zinc-950 border-zinc-700 text-zinc-300' },
  { id: 'Suspenseful', label: 'Suspenseful', desc: 'Heart-pounding tension, ticking clocks & sudden silence drops', color: 'from-red-950/40 to-black border-red-500/40 text-red-300' },
  { id: 'Mind-Bending', label: 'Mind-Bending', desc: 'Inception-style paradoxes, reality shifts & psychological twists', color: 'from-purple-950/40 to-black border-purple-500/40 text-purple-300' },
  { id: 'Funny', label: 'Funny', desc: 'Sharp comedic timing, witty banter & unexpected situational irony', color: 'from-yellow-950/40 to-black border-yellow-500/40 text-yellow-300' },
  { id: 'Emotional', label: 'Emotional', desc: 'Heartfelt human stakes, intimate character arcs & moving strings', color: 'from-blue-950/40 to-black border-blue-500/40 text-blue-300' },
  { id: 'Gritty', label: 'Gritty', desc: 'Raw, visceral realism with bone-crunching impact', color: 'from-stone-900 to-black border-stone-700 text-stone-300' },
];

const LENGTHS: { id: TrailerLength; label: string; desc: string; badge: string }[] = [
  { id: '30s', label: '30 Seconds', desc: 'Teaser Cut (4 Punchy Shots)', badge: 'Teaser' },
  { id: '60s', label: '60 Seconds', desc: 'Theatrical Cut (6 Cinematic Beats)', badge: 'Standard' },
  { id: '90s', label: '90 Seconds', desc: 'Epic Extended Cut (8 Full-Scale Acts + Stinger)', badge: 'Director Cut' },
];

const DIRECTORS = [
  'Christopher Nolan (High Stakes & Time Tension)',
  'Denis Villeneuve (Monumental Scale & Deep Atmosphere)',
  'Jordan Peele (Unsettling Social & Psychological Dread)',
  'Guillermo del Toro (Dark Gothic Fantasy & Creature Lore)',
  'Quentin Tarantino (Gritty Dialogue & Sudden Kinetic Action)',
  'Wes Anderson (Symmetrical Aesthetics & Whimsical Irony)',
  'Hollywood Summer Blockbuster (Universal IMAX Appeal)',
];

export const StudioHomeScreen: React.FC<StudioHomeScreenProps> = ({
  onGenerate,
  isLoading,
  loadingStep,
}) => {
  const [idea, setIdea] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<Genre>('Sci-Fi');
  const [selectedTone, setSelectedTone] = useState<Tone>('Epic');
  const [selectedLength, setSelectedLength] = useState<TrailerLength>('60s');
  const [directorStyle, setDirectorStyle] = useState(DIRECTORS[0]);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea.trim() || isLoading) return;
    cinematicAudio.playImpact();
    onGenerate({
      idea: idea.trim(),
      genre: selectedGenre,
      tone: selectedTone,
      length: selectedLength,
      directorStyle,
    });
  };

  const handleSelectExample = (ex: (typeof EXAMPLE_IDEAS)[0]) => {
    setIdea(ex.idea);
    setSelectedGenre(ex.genre);
    setSelectedTone(ex.tone);
    setSelectedLength(ex.length);
    setDirectorStyle(
      DIRECTORS.find((d) => d.toLowerCase().includes(ex.director.toLowerCase())) || DIRECTORS[0]
    );
    cinematicAudio.playHeartbeat();
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] pb-24 overflow-hidden">
      {/* Cinematic Background Spotlights & Grid */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Top center golden flare */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-gradient-to-b from-amber-500/15 via-amber-600/5 to-transparent blur-3xl opacity-60" />
        {/* Ambient side spotlights */}
        <div className="absolute -top-32 -left-40 w-96 h-96 bg-red-600/10 rounded-full blur-3xl" />
        <div className="absolute top-48 -right-40 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl" />
        {/* Subtle grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #fff 1px, transparent 0)`,
            backgroundSize: '32px 32px',
          }}
        />
      </div>

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-14">
        {/* Hero Studio Banner */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold uppercase tracking-widest backdrop-blur-sm shadow-inner shadow-amber-500/20">
            <Sparkles className="w-3.5 h-3.5 animate-pulse text-amber-400" />
            <span>AI Hollywood Production Studio</span>
          </div>

          <h1 className="font-['Cinzel'] text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white leading-none">
            TRAILER<span className="text-gold-gradient">FORGE</span>
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-zinc-400 font-normal leading-relaxed">
            Type any one-sentence movie idea. Our AI director will forge a complete Hollywood
            trailer concept with scene storyboards, dramatic voiceover scripts, Hans Zimmer sound cues, and interactive theater playback.
          </p>
        </div>

        {/* Main Input Form */}
        <form onSubmit={handleSubmit} className="mt-8 sm:mt-12 space-y-8" id="trailer-forge-form">
          <div className="relative rounded-2xl bg-gradient-to-b from-zinc-900/90 to-zinc-950/90 border border-zinc-800 p-4 sm:p-6 shadow-2xl backdrop-blur-xl cinematic-glow">
            {/* Input Header */}
            <div className="flex items-center justify-between mb-3">
              <label
                htmlFor="movie-idea-input"
                className="text-sm font-semibold tracking-wide text-zinc-200 flex items-center gap-2 font-['Cinzel']"
              >
                <Film className="w-4 h-4 text-amber-400" />
                What movie should we make?
              </label>
              <span className="text-xs text-zinc-400">
                {idea.length}/300 chars
              </span>
            </div>

            {/* Main Textarea */}
            <div className="relative">
              <textarea
                id="movie-idea-input"
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                maxLength={300}
                placeholder="e.g. An astronaut discovers a mysterious city underneath Mars..."
                rows={3}
                className="w-full bg-[#0c0f17] border border-zinc-700/80 rounded-xl p-4 text-base sm:text-lg text-white placeholder-zinc-400 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all resize-none shadow-inner"
              />
              {idea.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIdea('')}
                  className="absolute top-3 right-3 text-xs text-zinc-400 hover:text-zinc-200 px-2 py-1 rounded bg-zinc-800/80 hover:bg-zinc-700"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Quick Genre & Tone Selectors */}
            <div className="mt-6 space-y-5 pt-5 border-t border-zinc-800/80">
              {/* Genre Pills */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                    <Palette className="w-3.5 h-3.5 text-amber-400" /> Choose Genre
                  </span>
                  <span className="text-xs text-amber-400 font-medium">{selectedGenre}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {GENRES.map((g) => {
                    const isSelected = selectedGenre === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => {
                          setSelectedGenre(g.id);
                          cinematicAudio.playHeartbeat();
                        }}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          isSelected
                            ? 'bg-amber-500 text-zinc-950 font-bold shadow-lg shadow-amber-500/30 scale-105'
                            : 'bg-zinc-800/60 hover:bg-zinc-800 text-zinc-300 border border-zinc-700/60 hover:border-zinc-600'
                        }`}
                        id={`genre-pill-${g.id.toLowerCase()}`}
                      >
                        <span>{g.icon}</span>
                        <span>{g.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tone Grid */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-amber-400" /> Cinematic Tone
                  </span>
                  <span className="text-xs text-amber-400 font-medium">{selectedTone}</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
                  {TONES.map((t) => {
                    const isSelected = selectedTone === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setSelectedTone(t.id);
                          cinematicAudio.playHeartbeat();
                        }}
                        className={`p-2.5 rounded-xl border text-left transition-all relative overflow-hidden group ${
                          isSelected
                            ? 'bg-gradient-to-b from-amber-500/20 to-amber-950/40 border-amber-400 text-white shadow-lg shadow-amber-500/10 ring-1 ring-amber-400'
                            : 'bg-zinc-900/60 hover:bg-zinc-800/60 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                        }`}
                        id={`tone-pill-${t.id.toLowerCase()}`}
                      >
                        <div className="font-semibold text-xs text-white">{t.label}</div>
                        <div className="text-[10px] text-zinc-400 line-clamp-1 mt-0.5 group-hover:text-zinc-300">
                          {t.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Runtime Length & Director Style Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {/* Trailer Length */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-400" /> Trailer Length
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {LENGTHS.map((len) => {
                      const isSelected = selectedLength === len.id;
                      return (
                        <button
                          key={len.id}
                          type="button"
                          onClick={() => {
                            setSelectedLength(len.id);
                            cinematicAudio.playHeartbeat();
                          }}
                          className={`p-2 rounded-xl border text-center transition-all ${
                            isSelected
                              ? 'bg-amber-500/20 border-amber-400 text-amber-300 ring-1 ring-amber-400'
                              : 'bg-zinc-900/50 hover:bg-zinc-800/50 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                          }`}
                          id={`length-btn-${len.id}`}
                        >
                          <div className="font-bold text-xs">{len.label}</div>
                          <div className="text-[10px] text-zinc-400 mt-0.5">{len.badge}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Director Style */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                      <Compass className="w-3.5 h-3.5 text-amber-400" /> Director Influence
                    </span>
                  </div>
                  <select
                    value={directorStyle}
                    onChange={(e) => setDirectorStyle(e.target.value)}
                    className="w-full bg-[#0c0f17] border border-zinc-700/80 rounded-xl px-3 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-amber-500"
                    id="director-style-select"
                  >
                    {DIRECTORS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Glowing Action Button */}
            <div className="mt-8">
              <button
                type="submit"
                disabled={!idea.trim() || isLoading}
                className={`w-full py-4 rounded-xl font-['Cinzel'] font-black tracking-widest text-base sm:text-lg uppercase flex items-center justify-center gap-3 transition-all relative overflow-hidden group ${
                  !idea.trim() || isLoading
                    ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700/50'
                    : 'bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-zinc-950 shadow-xl shadow-amber-500/25 hover:shadow-amber-500/40 hover:scale-[1.01] active:scale-[0.99]'
                }`}
                id="create-trailer-submit-btn"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin text-zinc-400" />
                    <span>{loadingStep || 'FORGING CINEMATIC TRAILER...'}</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-5 h-5 text-zinc-950 group-hover:rotate-12 transition-transform stroke-[2.5]" />
                    <span>CREATE TRAILER</span>
                    <ArrowRight className="w-5 h-5 text-zinc-950 group-hover:translate-x-1 transition-transform stroke-[2.5]" />
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* One-Click Inspiration Ideas */}
        <div className="mt-14 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-400" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-300 font-['Cinzel']">
                Instant Movie Pitches (Click to Try)
              </h2>
            </div>
            <span className="text-xs text-zinc-400 hidden sm:inline">
              Pre-crafted blockbuster prompts
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {EXAMPLE_IDEAS.map((ex, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectExample(ex)}
                className="text-left p-4 rounded-xl bg-zinc-900/60 hover:bg-zinc-900 border border-zinc-800 hover:border-amber-500/50 transition-all group relative overflow-hidden cinematic-glow-card"
                id={`example-card-${idx}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-lg">{ex.icon}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-400/10 text-amber-300 border border-amber-500/20">
                    {ex.badge}
                  </span>
                </div>
                <h3 className="font-semibold text-sm text-zinc-200 group-hover:text-amber-300 transition-colors font-['Cinzel']">
                  {ex.title}
                </h3>
                <p className="text-xs text-zinc-400 mt-1.5 line-clamp-2 leading-relaxed">
                  "{ex.idea}"
                </p>
                <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-400 pt-2 border-t border-zinc-800/80">
                  <span>Dir. {ex.director.split(' ')[0]}</span>
                  <span className="text-amber-400/80 group-hover:text-amber-300 flex items-center gap-1">
                    Load Pitch &rarr;
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Studio Specs Footer Highlights */}
        <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-4 p-6 rounded-2xl bg-zinc-950/60 border border-zinc-800/80 text-center">
          <div className="space-y-1">
            <div className="font-['Cinzel'] font-bold text-amber-400 text-lg">3-ACT STRUCTURE</div>
            <div className="text-xs text-zinc-400">Cold open to climax stinger</div>
          </div>
          <div className="space-y-1">
            <div className="font-['Cinzel'] font-bold text-amber-400 text-lg">HANS ZIMMER SFX</div>
            <div className="text-xs text-zinc-400">Synthesized BRAAAMs & risers</div>
          </div>
          <div className="space-y-1">
            <div className="font-['Cinzel'] font-bold text-amber-400 text-lg">AI VOICE NARRATOR</div>
            <div className="text-xs text-zinc-400">Dramatic speech playback</div>
          </div>
          <div className="space-y-1">
            <div className="font-['Cinzel'] font-bold text-amber-400 text-lg">THEATER MODE</div>
            <div className="text-xs text-zinc-400">2.39:1 Anamorphic player</div>
          </div>
        </div>
      </div>
    </div>
  );
};
