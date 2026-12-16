import React from "react";
import type { AudioMode, SubtitleCue, UILanguage } from "../types/dubbing";
import { UI_COPY } from "../i18n/labels";

interface TimelineTrackProps {
  durationMs: number;
  currentTimeMs: number;
  waveformPeaks: number[];
  cues: SubtitleCue[];
  audioMode: AudioMode;
  uiLanguage: UILanguage;
  onSeek: (ms: number) => void;
}

function formatShortClock(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

export const TimelineTrack: React.FC<TimelineTrackProps> = ({
  durationMs,
  currentTimeMs,
  waveformPeaks,
  cues,
  audioMode,
  uiLanguage,
  onSeek,
}) => {
  const t = UI_COPY[uiLanguage];
  const safeDuration = Math.max(1000, durationMs);
  const playheadPct = Math.min(100, Math.max(0, (currentTimeMs / safeDuration) * 100));

  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    onSeek(Math.round(ratio * safeDuration));
  };

  const ticks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="bg-[#121722] border border-slate-800 rounded-xl p-4 space-y-3">
      {/* Timecode Ruler */}
      <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-400">
        <span>{formatShortClock(currentTimeMs)}</span>
        <div className="hidden sm:flex items-center gap-6 text-[11px] text-slate-500">
          {ticks.map((tick) => (
            <span key={tick}>{formatShortClock(safeDuration * tick)}</span>
          ))}
        </div>
        <span>{formatShortClock(safeDuration)}</span>
      </div>

      {/* Interactive Timeline Canvas */}
      <div
        onClick={handleTrackClick}
        className="relative select-none cursor-pointer space-y-2.5 pt-1"
        title="Click anywhere to seek video"
      >
        {/* Playhead */}
        <div
          className="absolute top-0 bottom-0 w-px bg-amber-400 z-20 pointer-events-none"
          style={{ left: `${playheadPct}%` }}
        >
          <div className="w-2.5 h-2.5 -ml-[4.5px] -mt-1 bg-amber-400 rotate-45 rounded-[1px]" />
        </div>

        {/* Track 1: Background Music / Original Waveform */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>{t.trackOriginalBg}</span>
            <span className="text-slate-500">
              {audioMode === "preserve_bgm" ? t.bgmPreserved : t.bgmMuted}
            </span>
          </div>
          <div className="h-11 bg-[#0B0E14] border border-slate-800/90 rounded-lg px-2 flex items-center gap-[2px] overflow-hidden">
            {(waveformPeaks.length > 0 ? waveformPeaks : new Array(90).fill(0.15)).map(
              (peak, idx) => (
                <div
                  key={idx}
                  className={`flex-1 rounded-full transition-opacity ${
                    audioMode === "mute_original"
                      ? "bg-slate-700/40"
                      : "bg-emerald-500/55"
                  }`}
                  style={{ height: `${Math.max(12, Math.round(peak * 88))}%` }}
                />
              )
            )}
          </div>
        </div>

        {/* Track 2: Timed Dubbed Voice Cues */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>{t.trackDubbedVoice}</span>
            <span className="font-mono tabular-nums text-slate-500">
              {cues.length} cues
            </span>
          </div>
          <div className="relative h-10 bg-[#0B0E14] border border-slate-800/90 rounded-lg overflow-hidden">
            {cues.map((cue) => {
              const leftPct = (cue.startMs / safeDuration) * 100;
              const widthPct = Math.max(1.2, ((cue.endMs - cue.startMs) / safeDuration) * 100);
              const isActive = currentTimeMs >= cue.startMs && currentTimeMs <= cue.endMs;
              return (
                <button
                  key={cue.index}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSeek(cue.startMs);
                  }}
                  style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                  title={`#${cue.index} ${cue.startTime}: ${cue.translatedText || cue.originalText}`}
                  className={`absolute top-1.5 bottom-1.5 rounded text-[10px] font-mono px-1.5 truncate text-left transition-colors ${
                    isActive
                      ? "bg-blue-500 text-white"
                      : cue.audioReady
                      ? "bg-blue-600/40 hover:bg-blue-500/60 text-blue-100 border border-blue-500/40"
                      : "bg-slate-700/50 hover:bg-slate-600/60 text-slate-300 border border-slate-600/40"
                  }`}
                >
                  #{cue.index}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
