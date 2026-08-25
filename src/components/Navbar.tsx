import React from 'react';
import { Clapperboard, Sparkles, Film, Volume2, VolumeX, ShieldCheck } from 'lucide-react';
import { cinematicAudio } from '../utils/cinematicAudio';

interface NavbarProps {
  onStartOver?: () => void;
  isDashboard?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ onStartOver, isDashboard }) => {
  const [muted, setMuted] = React.useState(false);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    cinematicAudio.setMuted(next);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800/80 bg-[#07090e]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div
          onClick={onStartOver}
          className="flex items-center gap-3 cursor-pointer group"
          id="navbar-brand-logo"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
            <Clapperboard className="w-5 h-5 text-zinc-950 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-['Cinzel'] tracking-wider text-lg font-bold text-white group-hover:text-amber-300 transition-colors">
                TRAILER<span className="text-amber-400">FORGE</span>
              </span>
              <span className="px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-amber-400/10 text-amber-300 border border-amber-500/30 rounded">
                AI Studio
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 hidden sm:block">
              Hollywood Movie Trailer Concept Engine
            </p>
          </div>
        </div>

        {/* Center / Right controls */}
        <div className="flex items-center gap-3">
          {/* Audio Engine Status button */}
          <button
            onClick={toggleMute}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              muted
                ? 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:text-zinc-200'
                : 'bg-amber-950/40 border-amber-500/40 text-amber-300 hover:bg-amber-900/40'
            }`}
            title={muted ? 'Unmute Sound Effects & Narration' : 'Mute Audio'}
            id="navbar-audio-toggle"
          >
            {muted ? <VolumeX className="w-4 h-4 text-zinc-400" /> : <Volume2 className="w-4 h-4 text-amber-400 animate-pulse" />}
            <span className="hidden md:inline">{muted ? 'Audio Muted' : 'Cinematic FX On'}</span>
          </button>

          {isDashboard && (
            <button
              onClick={onStartOver}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition-colors"
              id="navbar-new-pitch-btn"
            >
              <Film className="w-3.5 h-3.5 text-amber-400" />
              <span>New Pitch</span>
            </button>
          )}

          <div className="hidden lg:flex items-center gap-1.5 pl-2 border-l border-zinc-800 text-zinc-400 text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span>Gemini 3.7 Pro Ready</span>
          </div>
        </div>
      </div>
    </header>
  );
};
