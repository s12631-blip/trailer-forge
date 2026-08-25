/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Navbar } from './components/Navbar';
import { StudioHomeScreen } from './components/StudioHomeScreen';
import { TrailerDashboard } from './components/TrailerDashboard';
import type { TrailerData, GenerateTrailerPayload, TweakTrailerPayload } from './types';
import { cinematicAudio } from './utils/cinematicAudio';

export default function App() {
  const [trailer, setTrailer] = useState<TrailerData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleGenerate = async (payload: GenerateTrailerPayload) => {
    setIsLoading(true);
    setErrorMessage(null);
    setLoadingStep('Consulting Hollywood Story Matrix...');

    // Progress animation steps
    const stepInterval = setInterval(() => {
      setLoadingStep((prev) => {
        if (prev.includes('Story Matrix')) return 'Forging 3-Act Trailer Structure...';
        if (prev.includes('3-Act')) return 'Composing Hans Zimmer Sound Design...';
        if (prev.includes('Sound Design')) return 'Writing Dramatic Character Dialogue...';
        if (prev.includes('Dialogue')) return 'Finalizing Theatrical Title Cards...';
        return 'Rendering Cinematic Beats...';
      });
    }, 1200);

    try {
      const res = await fetch('/api/generate-trailer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(`Server returned status ${res.status}`);
      }

      const data: TrailerData = await res.json();
      clearInterval(stepInterval);
      setTrailer(data);

      // Play impact hit and throw celebratory sparks
      cinematicAudio.playBraaam(0.9);
      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.4 },
        colors: ['#f59e0b', '#d97706', '#ffffff'],
      });

      // Optionally kick off image generation in background for the first 2 scenes
      if (data.scenes && data.scenes.length > 0) {
        generateInitialSceneImages(data);
      }
    } catch (err: any) {
      console.error('Error generating trailer:', err);
      setErrorMessage('Could not connect to generator. Please try again.');
    } finally {
      clearInterval(stepInterval);
      setIsLoading(false);
      setLoadingStep('');
    }
  };

  const generateInitialSceneImages = async (currentTrailer: TrailerData) => {
    try {
      // Generate for Scene 1 and Scene 3
      const firstScene = currentTrailer.scenes[0];
      if (firstScene && !firstScene.generatedImageUrl) {
        const res = await fetch('/api/generate-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: firstScene.imagePrompt, aspectRatio: '16:9' }),
        });
        const imgData = await res.json();
        if (imgData.imageUrl) {
          setTrailer((prev) => {
            if (!prev) return null;
            const updatedScenes = [...prev.scenes];
            if (updatedScenes[0]) {
              updatedScenes[0] = { ...updatedScenes[0], generatedImageUrl: imgData.imageUrl };
            }
            return { ...prev, scenes: updatedScenes };
          });
        }
      }
    } catch (e) {
      console.warn('Initial image generation background task completed with fallback.');
    }
  };

  const handleTweak = async (payload: TweakTrailerPayload) => {
    setIsLoading(true);
    setErrorMessage(null);
    setLoadingStep(`Applying Director's Cut (${payload.modifier})...`);

    try {
      const res = await fetch('/api/tweak-trailer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(`Server returned status ${res.status}`);
      }

      const data: TrailerData = await res.json();
      setTrailer(data);
      cinematicAudio.playImpact();
    } catch (err: any) {
      console.error('Error tweaking trailer:', err);
      setErrorMessage('Failed to apply modification. Please try again.');
    } finally {
      setIsLoading(false);
      setLoadingStep('');
    }
  };

  const handleGenerateSceneImage = async (sceneNumber: number, prompt: string) => {
    try {
      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, aspectRatio: '16:9' }),
      });
      const data = await res.json();
      if (data.imageUrl) {
        setTrailer((prev) => {
          if (!prev) return null;
          const updated = prev.scenes.map((s) =>
            s.sceneNumber === sceneNumber ? { ...s, generatedImageUrl: data.imageUrl } : s
          );
          return { ...prev, scenes: updated };
        });
      }
    } catch (e) {
      console.error('Failed to generate scene image:', e);
    }
  };

  const handleStartOver = () => {
    cinematicAudio.playHeartbeat();
    setTrailer(null);
    setErrorMessage(null);
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-zinc-100 flex flex-col font-['Plus_Jakarta_Sans'] antialiased">
      {/* Studio Header */}
      <Navbar onStartOver={handleStartOver} isDashboard={!!trailer} />

      {/* Error notification banner if any */}
      {errorMessage && (
        <div className="bg-red-950/80 border-b border-red-500/50 text-red-200 px-4 py-2 text-xs text-center font-medium">
          {errorMessage}
        </div>
      )}

      {/* Main Content View */}
      <main className="flex-1">
        {!trailer ? (
          <StudioHomeScreen
            onGenerate={handleGenerate}
            isLoading={isLoading}
            loadingStep={loadingStep}
          />
        ) : (
          <TrailerDashboard
            trailer={trailer}
            onTweak={handleTweak}
            onStartOver={handleStartOver}
            isLoading={isLoading}
            onGenerateSceneImage={handleGenerateSceneImage}
          />
        )}
      </main>

      {/* Persistent Studio Footer */}
      <footer className="border-t border-zinc-800/80 bg-[#05070a] py-6 text-center text-xs text-zinc-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-['Cinzel'] font-bold text-zinc-300">TRAILERFORGE AI</span>
            <span>•</span>
            <span>The Hollywood Movie Trailer Pitch Studio</span>
          </div>
          <div className="text-zinc-500">
            Powered by Gemini 3.7 & Real-Time Web Audio Synthesizer
          </div>
        </div>
      </footer>
    </div>
  );
}
