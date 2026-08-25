import React, { useState } from 'react';
import { X, Sparkles, Wand2, Sliders, ArrowRight } from 'lucide-react';

interface CustomTweakModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (instructions: string) => void;
  isLoading: boolean;
}

const TWEAK_PRESETS = [
  'Add a shocking third-act plot twist where the protagonist is actually the villain',
  'Set the aesthetic in a 1980s retro-synthwave cyberpunk universe with neon rain',
  'Make the trailer faster paced like a Zack Snyder / Michael Bay action montage',
  'Shift the tone into a dark psychological gothic mystery with unexplainable occurrences',
  'Focus the dialogue on an emotional estranged father-daughter reunion amidst the apocalypse',
];

export const CustomTweakModal: React.FC<CustomTweakModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  isLoading,
}) => {
  const [instruction, setInstruction] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!instruction.trim() || isLoading) return;
    onSubmit(instruction.trim());
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-md">
      <div className="relative w-full max-w-lg rounded-2xl bg-[#0c0f17] border border-zinc-700/80 p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" />
            <h3 className="font-['Cinzel'] text-lg font-bold text-white">
              Director's Custom Cut
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-zinc-400">
          Provide specific instructions to rewrite the trailer script, re-order scene beats, change the aesthetic, or introduce new plot twists.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <textarea
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            rows={3}
            placeholder="e.g. Add a massive robot battle in scene 3 and end with a cliffhanger..."
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-3 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
          />

          {/* Quick presets */}
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 block mb-2">
              Quick Director Adjustments:
            </span>
            <div className="flex flex-col gap-1.5">
              {TWEAK_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setInstruction(preset)}
                  className="text-left text-xs p-2 rounded-lg bg-zinc-900/60 hover:bg-zinc-800 border border-zinc-800/80 text-zinc-300 hover:text-amber-300 transition-colors"
                >
                  ⚡ {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!instruction.trim() || isLoading}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-zinc-950 flex items-center gap-1.5 shadow-lg shadow-amber-500/20 disabled:opacity-50"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>{isLoading ? 'Applying...' : 'Apply Adjustments'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
