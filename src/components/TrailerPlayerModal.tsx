import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
  Maximize2,
  Minimize2,
  ChevronRight,
  ChevronLeft,
  Film,
  Sparkles,
  Mic,
  MicOff,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import type { TrailerData, SceneShot } from '../types';
import { cinematicAudio } from '../utils/cinematicAudio';

interface TrailerPlayerModalProps {
  trailer: TrailerData;
  isOpen: boolean;
  onClose: () => void;
}

export const TrailerPlayerModal: React.FC<TrailerPlayerModalProps> = ({
  trailer,
  isOpen,
  onClose,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSceneIdx, setCurrentSceneIdx] = useState(-1); // -1 is countdown, scenes.length is ending title card
  const [countdown, setCountdown] = useState(3);
  const [isCountingDown, setIsCountingDown] = useState(true);
  const [voiceoverEnabled, setVoiceoverEnabled] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const scenes = trailer.scenes || [];
  const totalSteps = scenes.length + 1; // scenes + ending title card

  // Start playback & countdown
  useEffect(() => {
    if (isOpen) {
      startTrailer();
    } else {
      stopTrailer();
    }
    return () => {
      stopTrailer();
    };
  }, [isOpen]);

  const startTrailer = () => {
    setIsCountingDown(true);
    setCountdown(3);
    setCurrentSceneIdx(-1);
    setIsPlaying(true);
    cinematicAudio.playHeartbeat();
    cinematicAudio.startAmbientBed(trailer.genre);

    let count = 3;
    const countInterval = setInterval(() => {
      count -= 1;
      if (count > 0) {
        setCountdown(count);
        cinematicAudio.playHeartbeat();
      } else {
        clearInterval(countInterval);
        setIsCountingDown(false);
        playScene(0);
      }
    }, 900);
  };

  const stopTrailer = () => {
    setIsPlaying(false);
    cinematicAudio.stopAmbientBed();
    cinematicAudio.stopSpeech();
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const playScene = (idx: number) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setCurrentSceneIdx(idx);

    if (idx >= scenes.length) {
      // Ending Title Card
      cinematicAudio.playBraaam(1.4);
      confetti({
        particleCount: 70,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#f59e0b', '#d97706', '#ffffff', '#ef4444'],
      });

      if (voiceoverEnabled && trailer.endingTitleCard.stingerVoiceover) {
        cinematicAudio.speakVoiceover(trailer.endingTitleCard.stingerVoiceover, true);
      }

      timerRef.current = setTimeout(() => {
        setIsPlaying(false);
      }, 7000);
      return;
    }

    const scene = scenes[idx];
    // Trigger sound effects for scene
    cinematicAudio.triggerPacingCue(scene.pacing, scene.sfxCue);

    // Speak voiceover
    if (voiceoverEnabled && scene.voiceoverOrDialogue) {
      cinematicAudio.speakVoiceover(
        scene.voiceoverOrDialogue,
        scene.speaker.toUpperCase().includes('VOICEOVER') ||
          scene.speaker.toUpperCase().includes('NARRATOR')
      );
    }

    // Determine shot duration based on pacing
    let durationMs = 6000;
    if (scene.pacing === 'rapid_montage') durationMs = 3800;
    if (scene.pacing === 'silence_drop') durationMs = 5000;
    if (scene.pacing === 'climax') durationMs = 4500;
    if (scene.pacing === 'slow_build') durationMs = 6500;

    timerRef.current = setTimeout(() => {
      playScene(idx + 1);
    }, durationMs);
  };

  const handleNext = () => {
    if (currentSceneIdx < scenes.length) {
      playScene(currentSceneIdx + 1);
    }
  };

  const handlePrev = () => {
    if (currentSceneIdx > 0) {
      playScene(currentSceneIdx - 1);
    } else {
      playScene(0);
    }
  };

  const togglePlayPause = () => {
    if (isPlaying) {
      setIsPlaying(false);
      if (timerRef.current) clearTimeout(timerRef.current);
      cinematicAudio.stopSpeech();
    } else {
      setIsPlaying(true);
      if (currentSceneIdx >= scenes.length || currentSceneIdx < 0) {
        startTrailer();
      } else {
        playScene(currentSceneIdx);
      }
    }
  };

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    cinematicAudio.setMuted(next);
  };

  const toggleVoiceover = () => {
    const next = !voiceoverEnabled;
    setVoiceoverEnabled(next);
    if (!next) {
      cinematicAudio.stopSpeech();
    }
  };

  if (!isOpen) return null;

  const currentScene =
    currentSceneIdx >= 0 && currentSceneIdx < scenes.length ? scenes[currentSceneIdx] : null;
  const isEndingCard = currentSceneIdx === scenes.length;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center backdrop-blur-2xl select-none"
      id="trailer-player-modal"
    >
      {/* Top Bar HUD */}
      <div className="w-full max-w-6xl px-6 py-4 flex items-center justify-between z-20 text-zinc-400">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
          <span className="font-['Cinzel'] tracking-widest text-sm text-zinc-200 font-bold">
            THEATER PLAYBACK // {trailer.title}
          </span>
          <span className="text-xs px-2 py-0.5 rounded bg-zinc-800 text-amber-300 font-medium">
            2.39:1 ANAMORPHIC
          </span>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={toggleVoiceover}
            className={`p-2 rounded-lg text-xs font-semibold border transition-colors flex items-center gap-1.5 ${
              voiceoverEnabled
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                : 'bg-zinc-900 border-zinc-800 text-zinc-500'
            }`}
            title="Toggle AI Narrator Speech"
          >
            {voiceoverEnabled ? <Mic className="w-4 h-4 text-amber-400" /> : <MicOff className="w-4 h-4" />}
            <span className="hidden sm:inline">AI Voiceover</span>
          </button>

          <button
            onClick={toggleMute}
            className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white"
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-amber-400" />}
          </button>

          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white transition-colors"
            title="Exit Theater"
            id="close-player-modal-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main 2.39:1 Cinema Screen Container */}
      <div className="relative w-full max-w-6xl aspect-[21/9] bg-black border-y sm:border sm:rounded-2xl border-zinc-800/80 shadow-2xl overflow-hidden flex items-center justify-center film-grain">
        {/* Anamorphic Letterbox Black Bars */}
        <div className="absolute top-0 inset-x-0 h-6 sm:h-8 bg-black z-30 pointer-events-none" />
        <div className="absolute bottom-0 inset-x-0 h-6 sm:h-8 bg-black z-30 pointer-events-none" />

        {/* 1. Countdown Sequence */}
        {isCountingDown && (
          <div className="flex flex-col items-center justify-center space-y-4 animate-in fade-in duration-300">
            <div className="relative w-32 h-32 rounded-full border-4 border-amber-500/40 flex items-center justify-center">
              {/* Rotating crosshair */}
              <div className="absolute inset-0 rounded-full border-t-4 border-amber-400 animate-spin" />
              <div className="w-full h-[1px] bg-amber-500/30 absolute" />
              <div className="h-full w-[1px] bg-amber-500/30 absolute" />
              <span className="font-['Cinzel'] font-black text-6xl text-amber-400 animate-scale">
                {countdown}
              </span>
            </div>
            <p className="font-['Cinzel'] tracking-widest text-xs uppercase text-zinc-400">
              SOUNDSTAGE SYSTEM ENGAGED
            </p>
          </div>
        )}

        {/* 2. Active Scene Shot Display */}
        {!isCountingDown && currentScene && (
          <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
            {/* Background Visual with Ken Burns effect */}
            <div className="absolute inset-0 overflow-hidden">
              <img
                src={
                  currentScene.generatedImageUrl ||
                  trailer.posterImageUrl ||
                  `https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1600&q=80`
                }
                alt={currentScene.setting}
                className="w-full h-full object-cover scale-105 animate-[kenburns_10s_ease-out_infinite_alternate] brightness-75 contrast-125"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/70" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-black/60" />
            </div>

            {/* Scene HUD Overlays */}
            <div className="absolute top-8 left-8 z-20 space-y-1">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-black/70 border border-amber-500/30 text-amber-300 text-[11px] font-mono tracking-wider backdrop-blur-md">
                <span>SCENE {currentScene.sceneNumber} OF {scenes.length}</span>
                <span>•</span>
                <span className="text-zinc-300">{currentScene.timestamp}</span>
              </div>
              <div className="text-xs font-mono text-zinc-300 tracking-wide drop-shadow-md">
                {currentScene.shotType}
              </div>
            </div>

            {/* Sound & Music Live Cue Indicator */}
            <div className="absolute top-8 right-8 z-20 text-right space-y-1 hidden sm:block">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-black/70 border border-zinc-700 text-zinc-300 text-[11px] font-mono backdrop-blur-md">
                <Volume2 className="w-3 h-3 text-amber-400 animate-pulse" />
                <span className="text-amber-300">{currentScene.sfxCue}</span>
              </div>
              <div className="text-[10px] text-zinc-400 font-mono drop-shadow">
                SCORE: {currentScene.musicCue}
              </div>
            </div>

            {/* Dramatic Subtitles / Dialogue */}
            {showSubtitles && currentScene.voiceoverOrDialogue && (
              <div className="absolute bottom-12 inset-x-8 sm:inset-x-20 z-20 text-center space-y-2">
                <div className="inline-block px-4 py-2 rounded-xl bg-black/80 border border-zinc-700/60 backdrop-blur-md shadow-2xl">
                  <p className="font-['Montserrat'] font-semibold text-lg sm:text-2xl text-white tracking-wide leading-relaxed text-shadow-lg">
                    {currentScene.voiceoverOrDialogue}
                  </p>
                </div>
                <div className="text-xs font-mono uppercase tracking-widest text-amber-400 font-bold">
                  — {currentScene.speaker} —
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3. Ending Title Card & Stinger */}
        {!isCountingDown && isEndingCard && (
          <div className="relative w-full h-full flex flex-col items-center justify-center text-center p-8 bg-gradient-to-b from-black via-zinc-950 to-black z-20 animate-in fade-in zoom-in-95 duration-700">
            {/* Tagline */}
            <p className="text-xs sm:text-sm uppercase tracking-[0.3em] text-amber-400/90 font-semibold mb-3">
              {trailer.tagline}
            </p>

            {/* Grand Title */}
            <h1 className="font-['Cinzel'] text-4xl sm:text-7xl font-black text-gold-gradient tracking-widest leading-none drop-shadow-2xl">
              {trailer.endingTitleCard.mainText || trailer.title}
            </h1>

            {/* Release Window Subtext */}
            <p className="font-['Cinzel'] text-sm sm:text-lg text-zinc-300 tracking-[0.25em] mt-4 font-bold">
              {trailer.endingTitleCard.subText}
            </p>

            <div className="mt-6 flex items-center gap-3">
              <span className="px-3 py-1 rounded bg-amber-500 text-zinc-950 font-black text-xs tracking-widest uppercase">
                {trailer.endingTitleCard.releaseWindow || 'COMING SOON'}
              </span>
              <span className="px-3 py-1 rounded bg-zinc-900 border border-zinc-700 text-zinc-300 text-xs font-mono">
                IMAX 70MM EXPERIENCE
              </span>
            </div>

            {/* Stinger */}
            {trailer.endingTitleCard.stingerVoiceover && (
              <div className="mt-8 p-3 rounded-lg bg-zinc-900/60 border border-zinc-800 text-xs text-zinc-400 max-w-md italic">
                "{trailer.endingTitleCard.stingerVoiceover}"
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Playback Controls & Timeline Bar */}
      <div className="w-full max-w-6xl px-6 py-4 z-20 space-y-3">
        {/* Timeline Scrubber Markers */}
        <div className="flex items-center gap-1.5 w-full">
          {scenes.map((s, idx) => {
            const isPassed = currentSceneIdx > idx;
            const isCurrent = currentSceneIdx === idx;
            return (
              <button
                key={idx}
                onClick={() => playScene(idx)}
                className={`h-2 flex-1 rounded-full transition-all relative group ${
                  isCurrent
                    ? 'bg-amber-400 shadow-md shadow-amber-400/50 scale-y-125'
                    : isPassed
                    ? 'bg-amber-600/80'
                    : 'bg-zinc-800 hover:bg-zinc-700'
                }`}
                title={`Scene ${s.sceneNumber}: ${s.setting}`}
              >
                <div className="absolute -top-7 left-1/2 -translate-x-1/2 hidden group-hover:block bg-zinc-900 border border-zinc-700 text-white text-[10px] px-2 py-0.5 rounded whitespace-nowrap z-30">
                  {s.timestamp}
                </div>
              </button>
            );
          })}
          {/* Ending Card marker */}
          <button
            onClick={() => playScene(scenes.length)}
            className={`h-2 w-10 rounded-full transition-all relative group ${
              isEndingCard
                ? 'bg-amber-400 shadow-md shadow-amber-400/50 scale-y-125'
                : currentSceneIdx >= scenes.length
                ? 'bg-amber-600'
                : 'bg-zinc-800'
            }`}
            title="Title Card & Release"
          >
            <div className="absolute -top-7 right-0 hidden group-hover:block bg-zinc-900 border border-zinc-700 text-white text-[10px] px-2 py-0.5 rounded whitespace-nowrap z-30">
              Title Card
            </div>
          </button>
        </div>

        {/* Buttons Bar */}
        <div className="flex items-center justify-between text-xs text-zinc-300">
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrev}
              disabled={currentSceneIdx <= 0}
              className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 disabled:opacity-30 disabled:cursor-not-allowed"
              title="Previous Shot"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              onClick={togglePlayPause}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold transition-all shadow-lg shadow-amber-500/20"
              id="player-play-pause-btn"
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-zinc-950" /> : <Play className="w-4 h-4 fill-zinc-950" />}
              <span>{isPlaying ? 'PAUSE' : 'PLAY'}</span>
            </button>

            <button
              onClick={handleNext}
              disabled={currentSceneIdx >= scenes.length}
              className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 disabled:opacity-30 disabled:cursor-not-allowed"
              title="Next Shot"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              onClick={startTrailer}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300"
              title="Replay from Beginning"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Replay</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-zinc-400 font-mono text-xs">
              {currentSceneIdx >= 0 && currentSceneIdx < scenes.length
                ? `SHOT ${currentSceneIdx + 1} / ${scenes.length}`
                : isEndingCard
                ? 'FINALE CARD'
                : 'READY'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
