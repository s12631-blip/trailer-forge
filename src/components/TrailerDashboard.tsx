import React, { useState } from 'react';
import {
  Play,
  Flame,
  Skull,
  Smile,
  Heart,
  Sliders,
  RotateCcw,
  Download,
  Share2,
  Sparkles,
  Volume2,
  Image as ImageIcon,
  Users,
  Music,
  Film,
  FileText,
  Clock,
  Zap,
  Camera,
  Check,
  Wand2,
  Loader2,
  Radio,
  Layers,
} from 'lucide-react';
import type { TrailerData, SceneShot, TweakTrailerPayload } from '../types';
import { cinematicAudio } from '../utils/cinematicAudio';
import { TrailerPlayerModal } from './TrailerPlayerModal';
import { CustomTweakModal } from './CustomTweakModal';
import { ExportModal } from './ExportModal';

interface TrailerDashboardProps {
  trailer: TrailerData;
  onTweak: (payload: TweakTrailerPayload) => void;
  onStartOver: () => void;
  isLoading: boolean;
  onGenerateSceneImage?: (sceneNumber: number, prompt: string) => Promise<void>;
}

type ActiveTab = 'storyboard' | 'script' | 'characters' | 'audio' | 'poster';

export const TrailerDashboard: React.FC<TrailerDashboardProps> = ({
  trailer,
  onTweak,
  onStartOver,
  isLoading,
  onGenerateSceneImage,
}) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('storyboard');
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);
  const [isCustomTweakOpen, setIsCustomTweakOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [generatingImageForScene, setGeneratingImageForScene] = useState<number | null>(null);

  const handleOpenPlayer = () => {
    cinematicAudio.playBraaam(0.8);
    setIsPlayerOpen(true);
  };

  const handleTweak = (modifier: TweakTrailerPayload['modifier']) => {
    cinematicAudio.playImpact();
    onTweak({
      trailer,
      modifier,
    });
  };

  const handleCustomTweakSubmit = (customInstructions: string) => {
    setIsCustomTweakOpen(false);
    cinematicAudio.playImpact();
    onTweak({
      trailer,
      modifier: 'custom',
      customInstructions,
    });
  };

  const handleSceneImageGen = async (sceneNumber: number, prompt: string) => {
    if (!onGenerateSceneImage) return;
    setGeneratingImageForScene(sceneNumber);
    cinematicAudio.playRiser(1.5);
    try {
      await onGenerateSceneImage(sceneNumber, prompt);
    } finally {
      setGeneratingImageForScene(null);
    }
  };

  return (
    <div className="min-h-screen pb-24 text-zinc-100 selection:bg-amber-500/30">
      {/* Modals */}
      <TrailerPlayerModal
        trailer={trailer}
        isOpen={isPlayerOpen}
        onClose={() => setIsPlayerOpen(false)}
      />

      <CustomTweakModal
        isOpen={isCustomTweakOpen}
        onClose={() => setIsCustomTweakOpen(false)}
        onSubmit={handleCustomTweakSubmit}
        isLoading={isLoading}
      />

      <ExportModal
        trailer={trailer}
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
      />

      {/* Cinematic Top Hero Header */}
      <div className="relative border-b border-zinc-800/80 bg-gradient-to-b from-zinc-950 via-[#0a0d14] to-[#07090e] pt-8 pb-10 overflow-hidden">
        {/* Background ambient lighting */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[280px] bg-gradient-to-b from-amber-500/10 via-amber-600/5 to-transparent blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Metadata Badges Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                {trailer.genre}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-zinc-800 text-zinc-300 border border-zinc-700">
                {trailer.tone} Tone
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-zinc-800/80 text-zinc-400 border border-zinc-700/60 flex items-center gap-1">
                <Clock className="w-3 h-3 text-amber-400" />
                {trailer.length} Runtime
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-zinc-900 text-zinc-400 border border-zinc-800 hidden sm:inline">
                Style: {trailer.directorStyle.split('(')[0]}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsExportOpen(true)}
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-700/80 flex items-center gap-1.5 transition-colors shadow-sm"
                id="export-script-btn"
              >
                <Download className="w-3.5 h-3.5 text-amber-400" />
                <span>Export Pitch</span>
              </button>
              <button
                onClick={onStartOver}
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-700/80 flex items-center gap-1.5 transition-colors shadow-sm"
                id="start-over-btn"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Start Over</span>
              </button>
            </div>
          </div>

          {/* Title & Tagline */}
          <div className="space-y-3">
            <h1 className="font-['Cinzel'] text-3xl sm:text-5xl md:text-6xl font-black tracking-wider text-white leading-tight drop-shadow-md">
              {trailer.title}
            </h1>
            <p className="font-['Cinzel'] text-sm sm:text-lg text-gold-gradient font-bold tracking-widest uppercase">
              "{trailer.tagline}"
            </p>
            <p className="max-w-4xl text-sm sm:text-base text-zinc-300 leading-relaxed font-normal">
              {trailer.synopsis}
            </p>
          </div>

          {/* Quick Modifier Action Toolbar */}
          <div className="pt-4 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-3">
            {/* Primary Watch Trailer CTA */}
            <button
              onClick={handleOpenPlayer}
              className="px-6 py-3.5 rounded-xl font-['Cinzel'] font-black tracking-widest text-sm sm:text-base uppercase bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-zinc-950 flex items-center gap-2.5 shadow-xl shadow-amber-500/25 hover:scale-105 active:scale-95 transition-all"
              id="watch-full-trailer-btn"
            >
              <Play className="w-5 h-5 fill-zinc-950" />
              <span>PLAY TRAILER (THEATER MODE)</span>
            </button>

            {/* Quick Director Tweaks */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => handleTweak('scarier')}
                disabled={isLoading}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700/70 hover:border-red-500/50 text-zinc-300 hover:text-red-400 flex items-center gap-1.5 transition-all disabled:opacity-50"
                title="Make trailer scarier with darker tone and dread"
                id="tweak-scarier-btn"
              >
                <Skull className="w-3.5 h-3.5 text-red-400" />
                <span>Make It Scarier</span>
              </button>

              <button
                onClick={() => handleTweak('more_epic')}
                disabled={isLoading}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700/70 hover:border-amber-500/50 text-zinc-300 hover:text-amber-400 flex items-center gap-1.5 transition-all disabled:opacity-50"
                title="Amplify stakes and massive scale"
                id="tweak-epic-btn"
              >
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>Make It More Epic</span>
              </button>

              <button
                onClick={() => handleTweak('funnier')}
                disabled={isLoading}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700/70 hover:border-yellow-500/50 text-zinc-300 hover:text-yellow-400 flex items-center gap-1.5 transition-all disabled:opacity-50"
                title="Infuse comedic dialogue and ironies"
                id="tweak-funnier-btn"
              >
                <Smile className="w-3.5 h-3.5 text-yellow-400" />
                <span>Make It Funnier</span>
              </button>

              <button
                onClick={() => setIsCustomTweakOpen(true)}
                disabled={isLoading}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 flex items-center gap-1.5 transition-all disabled:opacity-50"
                id="custom-tweak-btn"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Custom Tweak...</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Studio Workspace */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {/* Navigation Tabs Bar */}
        <div className="flex items-center gap-2 border-b border-zinc-800 pb-3 overflow-x-auto">
          <button
            onClick={() => setActiveTab('storyboard')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
              activeTab === 'storyboard'
                ? 'bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/20'
                : 'bg-zinc-900/60 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 border border-zinc-800'
            }`}
            id="tab-storyboard"
          >
            <Film className="w-4 h-4" />
            <span>Storyboard & Scenes ({trailer.scenes?.length || 0})</span>
          </button>

          <button
            onClick={() => setActiveTab('script')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
              activeTab === 'script'
                ? 'bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/20'
                : 'bg-zinc-900/60 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 border border-zinc-800'
            }`}
            id="tab-script"
          >
            <FileText className="w-4 h-4" />
            <span>Screenplay & Narration</span>
          </button>

          <button
            onClick={() => setActiveTab('characters')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
              activeTab === 'characters'
                ? 'bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/20'
                : 'bg-zinc-900/60 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 border border-zinc-800'
            }`}
            id="tab-characters"
          >
            <Users className="w-4 h-4" />
            <span>Cast & Characters ({trailer.characters?.length || 0})</span>
          </button>

          <button
            onClick={() => setActiveTab('audio')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
              activeTab === 'audio'
                ? 'bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/20'
                : 'bg-zinc-900/60 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 border border-zinc-800'
            }`}
            id="tab-audio"
          >
            <Music className="w-4 h-4" />
            <span>Soundtrack & SFX Soundstage</span>
          </button>

          <button
            onClick={() => setActiveTab('poster')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
              activeTab === 'poster'
                ? 'bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/20'
                : 'bg-zinc-900/60 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 border border-zinc-800'
            }`}
            id="tab-poster"
          >
            <ImageIcon className="w-4 h-4" />
            <span>Theatrical Poster</span>
          </button>
        </div>

        {/* Tab 1: Storyboard & Scenes */}
        {activeTab === 'storyboard' && (
          <div className="mt-6 space-y-6">
            {/* Timeline Progress Bar */}
            <div className="p-4 rounded-2xl bg-zinc-950/70 border border-zinc-800 space-y-2">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span className="font-semibold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> 3-Act Trailer Progression Timeline
                </span>
                <span className="font-mono">{trailer.length} Theatrical Arc</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-1.5 pt-1">
                {trailer.scenes.map((s, idx) => (
                  <div
                    key={idx}
                    className="p-2 rounded-lg bg-zinc-900/80 border border-zinc-800 text-[11px] space-y-0.5"
                  >
                    <div className="flex items-center justify-between font-mono text-zinc-400">
                      <span>BEAT {s.sceneNumber}</span>
                      <span className="text-amber-400/90">{s.timestamp.split('-')[0].trim()}</span>
                    </div>
                    <div className="text-white font-medium truncate">{s.pacing.replace('_', ' ').toUpperCase()}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Scene Cards Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {trailer.scenes.map((scene) => (
                <div
                  key={scene.sceneNumber}
                  className="rounded-2xl bg-gradient-to-b from-zinc-900/90 to-zinc-950/90 border border-zinc-800 p-5 shadow-xl space-y-4 hover:border-amber-500/40 transition-all cinematic-glow-card flex flex-col justify-between"
                  id={`scene-card-${scene.sceneNumber}`}
                >
                  {/* Top Scene Bar */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 font-bold text-xs flex items-center justify-center font-mono">
                          {scene.sceneNumber}
                        </span>
                        <span className="text-xs font-mono text-zinc-400">
                          {scene.timestamp}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-zinc-800 text-zinc-300 border border-zinc-700">
                          {scene.pacing.replace('_', ' ')}
                        </span>
                      </div>
                    </div>

                    <div className="font-mono text-xs font-bold text-amber-300 tracking-wide">
                      {scene.setting}
                    </div>
                    <div className="text-xs text-zinc-400 italic">
                      Camera: {scene.shotType}
                    </div>
                  </div>

                  {/* Visual Scene Canvas / Image */}
                  <div className="relative rounded-xl aspect-[16/9] bg-black/80 border border-zinc-800 overflow-hidden group">
                    <img
                      src={
                        scene.generatedImageUrl ||
                        `https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80`
                      }
                      alt={scene.setting}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 brightness-85"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                    <div className="absolute bottom-3 inset-x-3 text-xs text-zinc-300 font-medium line-clamp-2 leading-relaxed drop-shadow-md">
                      {scene.visualDescription}
                    </div>

                    {/* Generate Visual Action */}
                    <button
                      onClick={() => handleSceneImageGen(scene.sceneNumber, scene.imagePrompt)}
                      disabled={generatingImageForScene === scene.sceneNumber}
                      className="absolute top-3 right-3 px-2.5 py-1.5 rounded-lg bg-black/70 hover:bg-black/90 text-amber-300 border border-amber-500/40 text-xs font-semibold backdrop-blur-md flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-100"
                    >
                      {generatingImageForScene === scene.sceneNumber ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" />
                          <span>Generating...</span>
                        </>
                      ) : (
                        <>
                          <Camera className="w-3 h-3" />
                          <span>Render Visual</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Dialogue / Voiceover Block */}
                  <div className="p-3.5 rounded-xl bg-black/50 border border-zinc-800/80 space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-widest text-amber-400 font-bold">
                      <span>{scene.speaker}</span>
                      <button
                        onClick={() =>
                          cinematicAudio.speakVoiceover(
                            scene.voiceoverOrDialogue,
                            scene.speaker.includes('VOICEOVER') || scene.speaker.includes('NARRATOR')
                          )
                        }
                        className="text-zinc-400 hover:text-amber-300 flex items-center gap-1 text-[10px]"
                        title="Play Voiceover"
                      >
                        <Volume2 className="w-3 h-3" />
                        <span>Speak Line</span>
                      </button>
                    </div>
                    <p className="text-sm text-zinc-100 italic font-medium leading-relaxed">
                      {scene.voiceoverOrDialogue}
                    </p>
                  </div>

                  {/* Audio Cues Box */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-lg bg-zinc-900/60 border border-zinc-800/80 space-y-1">
                      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                        <span>🔊 SFX Cue</span>
                        <button
                          onClick={() =>
                            cinematicAudio.triggerPacingCue(scene.pacing, scene.sfxCue)
                          }
                          className="text-amber-400 hover:underline"
                        >
                          Trigger SFX
                        </button>
                      </div>
                      <p className="text-zinc-300 font-mono text-[11px]">{scene.sfxCue}</p>
                    </div>

                    <div className="p-2.5 rounded-lg bg-zinc-900/60 border border-zinc-800/80 space-y-1">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                        🎻 Music Cue
                      </div>
                      <p className="text-zinc-300 text-[11px] line-clamp-2">{scene.musicCue}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Ending Title Card Preview */}
            <div className="rounded-2xl bg-gradient-to-b from-zinc-950 to-black border border-amber-500/30 p-6 sm:p-8 text-center space-y-4 shadow-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30 text-xs font-semibold uppercase">
                <Sparkles className="w-3.5 h-3.5" /> Climax Ending Title Card
              </div>
              <h2 className="font-['Cinzel'] text-3xl sm:text-5xl font-black text-gold-gradient tracking-widest uppercase">
                {trailer.endingTitleCard.mainText}
              </h2>
              <p className="font-['Cinzel'] text-sm sm:text-base text-zinc-300 font-bold tracking-widest">
                {trailer.endingTitleCard.subText}
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <span className="px-3.5 py-1 rounded bg-amber-500 text-zinc-950 font-black text-xs uppercase tracking-widest">
                  {trailer.endingTitleCard.releaseWindow}
                </span>
                <span className="px-3.5 py-1 rounded bg-zinc-900 border border-zinc-700 text-zinc-300 text-xs font-mono">
                  IMAX 70MM
                </span>
              </div>
              {trailer.endingTitleCard.stingerVoiceover && (
                <div className="max-w-md mx-auto p-3 rounded-lg bg-zinc-900/60 border border-zinc-800 text-xs text-zinc-400 italic">
                  Post-Credits Stinger: "{trailer.endingTitleCard.stingerVoiceover}"
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Screenplay Format */}
        {activeTab === 'script' && (
          <div className="mt-6 rounded-2xl bg-[#090c12] border border-zinc-800 p-6 sm:p-10 shadow-2xl space-y-6 font-mono text-xs sm:text-sm text-zinc-300 leading-relaxed selection:bg-amber-500/30">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div>
                <span className="text-amber-400 font-bold uppercase tracking-widest text-xs">
                  INDUSTRY SCREENPLAY SPEC // TRAILER DRAFT
                </span>
                <div className="text-zinc-500 text-xs mt-0.5">Written & Directed by AI Studio</div>
              </div>
              <button
                onClick={() => setIsExportOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Script</span>
              </button>
            </div>

            {/* Script Body */}
            <div className="max-w-3xl mx-auto space-y-6 font-mono">
              <div className="text-center space-y-1 pb-6 border-b border-zinc-800">
                <div className="font-bold text-lg text-white font-['Cinzel'] tracking-widest">
                  {trailer.title.toUpperCase()}
                </div>
                <div className="text-amber-400 uppercase tracking-widest text-xs">
                  "{trailer.tagline}"
                </div>
                <div className="text-zinc-500 text-xs">
                  {trailer.genre.toUpperCase()} / {trailer.tone.toUpperCase()} ({trailer.length})
                </div>
              </div>

              {/* Synopsis Logline */}
              <div className="space-y-1">
                <div className="text-amber-400 font-bold text-xs uppercase">LOGLINE:</div>
                <p className="text-zinc-300">{trailer.synopsis}</p>
              </div>

              {/* Scene by scene script layout */}
              {trailer.scenes.map((s) => (
                <div key={s.sceneNumber} className="space-y-3 pt-4 border-t border-zinc-800/60">
                  <div className="font-bold text-white tracking-wider">
                    SCENE {s.sceneNumber} - {s.setting} - [{s.timestamp}]
                  </div>
                  <p className="text-zinc-400 uppercase text-xs">
                    {s.shotType}. {s.visualDescription}
                  </p>
                  <div className="p-2.5 rounded bg-zinc-950 border border-zinc-800 text-[11px] text-zinc-400">
                    <span className="text-amber-400 font-bold">[AUDIO FX]:</span> {s.sfxCue} //{' '}
                    <span className="text-amber-400 font-bold">[SCORE]:</span> {s.musicCue}
                  </div>
                  <div className="text-center sm:w-2/3 mx-auto space-y-1 pt-1">
                    <div className="font-bold text-zinc-200 tracking-widest">
                      {s.speaker.toUpperCase()}
                    </div>
                    <div className="text-zinc-100 italic">"{s.voiceoverOrDialogue}"</div>
                  </div>
                </div>
              ))}

              {/* Title Card */}
              <div className="pt-6 border-t border-zinc-800 text-center space-y-2">
                <div className="text-zinc-500 text-xs uppercase">FADE TO BLACK:</div>
                <div className="font-bold text-xl text-amber-400 font-['Cinzel'] tracking-widest">
                  {trailer.endingTitleCard.mainText}
                </div>
                <div className="text-zinc-300 text-xs tracking-widest">
                  {trailer.endingTitleCard.subText}
                </div>
                <div className="text-zinc-400 text-xs">
                  RELEASE: {trailer.endingTitleCard.releaseWindow}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Cast & Characters */}
        {activeTab === 'characters' && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trailer.characters.map((c, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-zinc-900/80 border border-zinc-800 p-6 shadow-xl space-y-4 hover:border-amber-500/40 transition-all cinematic-glow-card flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-400/10 text-amber-300 border border-amber-500/20">
                      {c.role}
                    </span>
                    <Users className="w-4 h-4 text-zinc-500" />
                  </div>
                  <h3 className="font-['Cinzel'] text-xl font-bold text-white">
                    {c.name}
                  </h3>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    {c.description}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-zinc-800">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
                      Suggested Casting Archetype:
                    </span>
                    <span className="text-xs font-semibold text-amber-300">
                      ⭐ {c.suggestedCast}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-black/60 border border-zinc-800/80">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
                      Pivotal Line:
                    </span>
                    <p className="text-xs italic text-zinc-200">
                      "{c.keyQuote}"
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 4: Soundtrack & SFX Soundstage */}
        {activeTab === 'audio' && (
          <div className="mt-6 space-y-6">
            {/* Soundtrack Composition Overview */}
            <div className="rounded-2xl bg-gradient-to-b from-zinc-900 to-zinc-950 border border-zinc-800 p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
                  <Music className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <h3 className="font-['Cinzel'] text-lg sm:text-xl font-bold text-white">
                    Original Soundtrack Suite: "{trailer.musicTheme.trackTitle}"
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Style: {trailer.musicTheme.style} • Tempo: {trailer.musicTheme.tempo}
                  </p>
                </div>
              </div>

              <p className="text-sm text-zinc-300 leading-relaxed">
                {trailer.musicTheme.audioVibeDescription}
              </p>

              {/* Instrumentation Badges */}
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 block mb-2">
                  Featured Orchestral & Synthetic Instruments:
                </span>
                <div className="flex flex-wrap gap-2">
                  {trailer.musicTheme.instruments.map((inst, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-lg bg-zinc-800 border border-zinc-700 text-xs font-medium text-amber-300"
                    >
                      🎻 {inst}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-black/60 border border-zinc-800 text-xs text-zinc-300 space-y-1">
                <span className="font-bold text-amber-400 uppercase tracking-wider">
                  Climax Musical Moment:
                </span>
                <p>{trailer.musicTheme.climaxMoment}</p>
              </div>
            </div>

            {/* Interactive Soundboard */}
            <div className="rounded-2xl bg-[#090c12] border border-zinc-800 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-amber-400" />
                  <h4 className="font-['Cinzel'] text-sm font-bold uppercase tracking-wider text-white">
                    Interactive Hollywood Sound FX Board
                  </h4>
                </div>
                <span className="text-xs text-zinc-400">
                  Click to preview real-time synthesized trailer audio cues
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <button
                  onClick={() => cinematicAudio.playBraaam(1.2)}
                  className="p-4 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 border border-amber-500/40 text-left space-y-1.5 transition-all group hover:scale-105 active:scale-95"
                >
                  <div className="text-lg">🎺</div>
                  <div className="font-bold text-xs text-white group-hover:text-amber-300">
                    DUNE BRAAAM
                  </div>
                  <div className="text-[10px] text-zinc-400">Massive low horn blast</div>
                </button>

                <button
                  onClick={() => cinematicAudio.playSubDrop()}
                  className="p-4 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 border border-red-500/40 text-left space-y-1.5 transition-all group hover:scale-105 active:scale-95"
                >
                  <div className="text-lg">🔊</div>
                  <div className="font-bold text-xs text-white group-hover:text-red-300">
                    SUB-BASS DROP
                  </div>
                  <div className="text-[10px] text-zinc-400">140Hz &rarr; 30Hz plunge</div>
                </button>

                <button
                  onClick={() => cinematicAudio.playHeartbeat()}
                  className="p-4 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700 text-left space-y-1.5 transition-all group hover:scale-105 active:scale-95"
                >
                  <div className="text-lg">⏱️</div>
                  <div className="font-bold text-xs text-white group-hover:text-amber-300">
                    TENSION PULSE
                  </div>
                  <div className="text-[10px] text-zinc-400">Heartbeat / clock pulse</div>
                </button>

                <button
                  onClick={() => cinematicAudio.playImpact()}
                  className="p-4 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700 text-left space-y-1.5 transition-all group hover:scale-105 active:scale-95"
                >
                  <div className="text-lg">💥</div>
                  <div className="font-bold text-xs text-white group-hover:text-amber-300">
                    ANVIL HIT
                  </div>
                  <div className="text-[10px] text-zinc-400">Metallic impact transient</div>
                </button>

                <button
                  onClick={() => cinematicAudio.playRiser(2.5)}
                  className="p-4 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 border border-purple-500/40 text-left space-y-1.5 transition-all group hover:scale-105 active:scale-95"
                >
                  <div className="text-lg">🌪️</div>
                  <div className="font-bold text-xs text-white group-hover:text-purple-300">
                    TENSION RISER
                  </div>
                  <div className="text-[10px] text-zinc-400">Rising frequency sweep</div>
                </button>

                <button
                  onClick={() => cinematicAudio.startAmbientBed(trailer.genre)}
                  className="p-4 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 border border-emerald-500/40 text-left space-y-1.5 transition-all group hover:scale-105 active:scale-95"
                >
                  <div className="text-lg">📻</div>
                  <div className="font-bold text-xs text-white group-hover:text-emerald-300">
                    AMBIENT BED
                  </div>
                  <div className="text-[10px] text-zinc-400">Sustained chord drone</div>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Theatrical Poster */}
        {activeTab === 'poster' && (
          <div className="mt-6 flex flex-col lg:flex-row gap-8 items-center justify-center">
            {/* Poster Mockup Card */}
            <div className="w-full max-w-md aspect-[2/3] rounded-2xl bg-black border-2 border-zinc-800 p-6 shadow-2xl flex flex-col justify-between relative overflow-hidden cinematic-glow">
              {/* Background Art */}
              <img
                src={
                  trailer.posterImageUrl ||
                  `https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80`
                }
                alt={trailer.title}
                className="absolute inset-0 w-full h-full object-cover brightness-60 contrast-125"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/70" />

              {/* Top Laurel & Studio */}
              <div className="relative z-10 text-center space-y-1">
                <div className="text-[10px] uppercase tracking-[0.25em] text-zinc-300 font-bold">
                  A FILM BY {trailer.directorStyle.split('(')[0].toUpperCase()}
                </div>
                <div className="text-[11px] text-amber-400 font-semibold uppercase tracking-widest">
                  ★ OFFICIAL SELECTION CANNES & VENICE 2026 ★
                </div>
              </div>

              {/* Bottom Title & Billing Block */}
              <div className="relative z-10 text-center space-y-3">
                <p className="text-xs uppercase tracking-[0.25em] text-amber-300 font-bold">
                  {trailer.tagline}
                </p>
                <h2 className="font-['Cinzel'] text-3xl sm:text-4xl font-black text-white tracking-widest leading-none drop-shadow-2xl">
                  {trailer.title}
                </h2>

                {/* Billing Block */}
                <div className="text-[8px] font-mono text-zinc-400 tracking-tight leading-tight uppercase max-w-xs mx-auto border-t border-zinc-800/80 pt-2">
                  STARRING {trailer.characters.map((c) => c.name.toUpperCase()).join(' • ')} • MUSIC BY{' '}
                  {trailer.musicTheme.trackTitle.toUpperCase()} • CINEMATOGRAPHY 70MM IMAX • EXECUTIVE PRODUCER TRAILERFORGE
                </div>

                <div className="pt-1 flex items-center justify-center gap-3">
                  <span className="px-2.5 py-0.5 rounded bg-amber-500 text-zinc-950 font-black text-[10px] uppercase tracking-wider">
                    {trailer.endingTitleCard.releaseWindow}
                  </span>
                  <span className="text-[10px] font-bold text-zinc-300 tracking-wider">
                    EXPERIENCE IN IMAX 70MM
                  </span>
                </div>
              </div>
            </div>

            {/* Poster Details and Actions */}
            <div className="max-w-md space-y-4">
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Theatrical Key Art Specification
                </span>
                <h3 className="font-['Cinzel'] text-2xl font-bold text-white">
                  {trailer.title} Poster Asset
                </h3>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Generated with custom lighting and compositional hierarchy tailored to {trailer.genre} cinematic marketing standards.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                  AI Key Art Prompt:
                </span>
                <p className="text-xs font-mono text-zinc-300 leading-relaxed">
                  {trailer.posterPrompt}
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setIsExportOpen(true)}
                  className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-amber-500/20"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Poster Pitch Package</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
