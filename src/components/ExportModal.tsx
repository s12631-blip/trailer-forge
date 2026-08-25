import React, { useState } from 'react';
import { X, Copy, Check, Download, FileText, Code2 } from 'lucide-react';
import type { TrailerData } from '../types';

interface ExportModalProps {
  trailer: TrailerData;
  isOpen: boolean;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  trailer,
  isOpen,
  onClose,
}) => {
  const [format, setFormat] = useState<'screenplay' | 'markdown' | 'json'>('screenplay');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const generateScreenplayText = (): string => {
    let out = `=========================================================================\n`;
    out += `                        ${trailer.title.toUpperCase()}\n`;
    out += `               "${trailer.tagline.toUpperCase()}"\n`;
    out += `                  A ${trailer.genre.toUpperCase()} CONCEPT (${trailer.length})\n`;
    out += `=========================================================================\n\n`;
    out += `LOGLINE:\n${trailer.synopsis}\n\n`;
    out += `MARKETING HOOK:\n${trailer.marketingHook}\n\n`;
    out += `CAST & CHARACTERS:\n`;
    trailer.characters.forEach((c) => {
      out += `* ${c.name.toUpperCase()} (${c.role})\n  - Cast Archetype: ${c.suggestedCast}\n  - Quote: "${c.keyQuote}"\n\n`;
    });
    out += `\n========================= TRAILER SEQUENCE =========================\n\n`;
    trailer.scenes.forEach((s) => {
      out += `SCENE ${s.sceneNumber} [${s.timestamp}] - ${s.setting}\n`;
      out += `CAMERA: ${s.shotType.toUpperCase()} | PACING: ${s.pacing.toUpperCase()}\n\n`;
      out += `VISUAL:\n${s.visualDescription}\n\n`;
      out += `AUDIO CUES:\n* SFX: ${s.sfxCue}\n* MUSIC: ${s.musicCue}\n\n`;
      out += `                   ${s.speaker.toUpperCase()}\n`;
      out += `         ${s.voiceoverOrDialogue}\n\n`;
      out += `-------------------------------------------------------------------------\n\n`;
    });
    out += `FINALE TITLE CARD:\n`;
    out += `MAIN: ${trailer.endingTitleCard.mainText}\n`;
    out += `SUBTEXT: ${trailer.endingTitleCard.subText}\n`;
    out += `RELEASE: ${trailer.endingTitleCard.releaseWindow}\n`;
    if (trailer.endingTitleCard.stingerVoiceover) {
      out += `STINGER VOICEOVER: "${trailer.endingTitleCard.stingerVoiceover}"\n`;
    }
    return out;
  };

  const generateMarkdownText = (): string => {
    let md = `# 🎬 ${trailer.title}\n\n`;
    md += `> **"${trailer.tagline}"**\n\n`;
    md += `* **Genre**: ${trailer.genre} | **Tone**: ${trailer.tone} | **Length**: ${trailer.length}\n`;
    md += `* **Director Style**: ${trailer.directorStyle}\n\n`;
    md += `## 📖 Synopsis\n${trailer.synopsis}\n\n`;
    md += `## 👥 Characters\n`;
    trailer.characters.forEach((c) => {
      md += `### ${c.name} (${c.role})\n`;
      md += `* **Suggested Cast**: ${c.suggestedCast}\n`;
      md += `* **Description**: ${c.description}\n`;
      md += `* **Key Quote**: *"${c.keyQuote}"*\n\n`;
    });
    md += `## 🎥 Cinematic Scene Breakdown\n`;
    trailer.scenes.forEach((s) => {
      md += `### Scene ${s.sceneNumber} (${s.timestamp}) — \`${s.setting}\`\n`;
      md += `* **Shot Type**: ${s.shotType}\n`;
      md += `* **Visual**: ${s.visualDescription}\n`;
      md += `* **Dialogue/Narration**: **${s.speaker}**: *${s.voiceoverOrDialogue}*\n`;
      md += `* **Music**: ${s.musicCue}\n`;
      md += `* **SFX**: \`${s.sfxCue}\`\n\n`;
    });
    md += `## 🎵 Soundtrack Theme\n`;
    md += `* **Title**: ${trailer.musicTheme.trackTitle}\n`;
    md += `* **Style**: ${trailer.musicTheme.style} (${trailer.musicTheme.tempo})\n`;
    md += `* **Instruments**: ${trailer.musicTheme.instruments.join(', ')}\n\n`;
    md += `## 🏛️ Theatrical Ending Card\n`;
    md += `* **Title**: ${trailer.endingTitleCard.mainText}\n`;
    md += `* **Release**: ${trailer.endingTitleCard.releaseWindow}\n`;
    md += `* **Stinger**: *"${trailer.endingTitleCard.stingerVoiceover}"*\n`;
    return md;
  };

  const getContent = () => {
    if (format === 'screenplay') return generateScreenplayText();
    if (format === 'markdown') return generateMarkdownText();
    return JSON.stringify(trailer, null, 2);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getContent());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const ext = format === 'screenplay' ? 'txt' : format === 'markdown' ? 'md' : 'json';
    const blob = new Blob([getContent()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${trailer.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}-trailer-script.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-md">
      <div className="relative w-full max-w-3xl rounded-2xl bg-[#0c0f17] border border-zinc-700/80 p-6 shadow-2xl space-y-4 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-amber-400" />
            <h3 className="font-['Cinzel'] text-lg font-bold text-white">
              Export Trailer Script & Storyboard
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Format Selector tabs */}
        <div className="flex items-center gap-2 border-b border-zinc-800 pb-2">
          <button
            onClick={() => setFormat('screenplay')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              format === 'screenplay'
                ? 'bg-amber-500 text-zinc-950'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Screenplay Format (.txt)
          </button>
          <button
            onClick={() => setFormat('markdown')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              format === 'markdown'
                ? 'bg-amber-500 text-zinc-950'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Markdown Pitch (.md)
          </button>
          <button
            onClick={() => setFormat('json')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              format === 'json'
                ? 'bg-amber-500 text-zinc-950'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            JSON Raw Spec (.json)
          </button>
        </div>

        {/* Code / Text Area */}
        <div className="flex-1 min-h-0 bg-[#07090e] border border-zinc-800 rounded-xl p-4 overflow-y-auto font-mono text-xs text-zinc-300 leading-relaxed whitespace-pre-wrap selection:bg-amber-500/30">
          {getContent()}
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between pt-2 border-t border-zinc-800">
          <span className="text-xs text-zinc-500">
            Ready for production handoff or studio pitch decks.
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 flex items-center gap-1.5 border border-zinc-700"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy to Clipboard'}</span>
            </button>
            <button
              onClick={handleDownload}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-zinc-950 flex items-center gap-1.5 shadow-lg shadow-amber-500/20"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download File</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
