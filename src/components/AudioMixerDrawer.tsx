import React, { useEffect } from "react";
import {
  X,
  Music2,
  AudioWaveform,
  Mic,
  VolumeX,
  Volume2,
  RotateCcw,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import { DEFAULT_SETTINGS, type DubbingSettings } from "../types/dubbing";
import { UI_COPY } from "../i18n/labels";

interface AudioMixerDrawerProps {
  open: boolean;
  settings: DubbingSettings;
  canInstantRemix: boolean;
  isBusy: boolean;
  onChange: (next: DubbingSettings) => void;
  onApplyMix: () => void;
  onClose: () => void;
}

function gainToDb(gain: number, muted: boolean): string {
  if (muted || gain <= 0.001) return "-∞ dB";
  const db = 20 * Math.log10(gain);
  const sign = db > 0.05 ? "+" : "";
  return `${sign}${db.toFixed(1)} dB`;
}

const MIX_PRESETS: Array<{
  id: string;
  labelEn: string;
  labelKm: string;
  patch: Partial<DubbingSettings>;
}> = [
  {
    id: "balanced",
    labelEn: "Balanced",
    labelKm: "លំនឹងស្តង់ដារ",
    patch: {
      audioMode: "preserve_bgm",
      bgVolume: 0.72,
      sfxVolume: 0.85,
      voiceVolume: 1.08,
      bgmMuted: false,
      sfxMuted: false,
      voiceMuted: false,
      duckingRatio: 5.0,
    },
  },
  {
    id: "voice_focus",
    labelEn: "Voice Focus",
    labelKm: "សង្កត់សំឡេងនិយាយ",
    patch: {
      audioMode: "preserve_bgm",
      bgVolume: 0.4,
      sfxVolume: 0.55,
      voiceVolume: 1.25,
      bgmMuted: false,
      sfxMuted: false,
      voiceMuted: false,
      duckingRatio: 7.0,
    },
  },
  {
    id: "cinema",
    labelEn: "Cinema SFX",
    labelKm: "ភាពយន្ត & SFX",
    patch: {
      audioMode: "preserve_bgm",
      bgVolume: 0.9,
      sfxVolume: 1.15,
      voiceVolume: 1.12,
      bgmMuted: false,
      sfxMuted: false,
      voiceMuted: false,
      duckingRatio: 4.0,
    },
  },
  {
    id: "voice_only",
    labelEn: "Voice Only",
    labelKm: "តែសំឡេងនិយាយ",
    patch: {
      audioMode: "mute_original",
      bgVolume: 0.0,
      sfxVolume: 0.0,
      voiceVolume: 1.1,
      bgmMuted: true,
      sfxMuted: true,
      voiceMuted: false,
      duckingRatio: 1.0,
    },
  },
];

interface ChannelStripProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  gain: number;
  muted: boolean;
  disabled?: boolean;
  accentColor: "emerald" | "amber" | "blue";
  onGainChange: (val: number) => void;
  onToggleMute: () => void;
  onSolo: () => void;
  isSoloed: boolean;
}

const ChannelStrip: React.FC<ChannelStripProps> = ({
  title,
  description,
  icon,
  gain,
  muted,
  disabled = false,
  accentColor,
  onGainChange,
  onToggleMute,
  onSolo,
  isSoloed,
}) => {
  const effectiveGain = disabled || muted ? 0 : gain;
  const pct = Math.round(gain * 100);
  const segments = 20;
  const activeSegments = Math.round((effectiveGain / 1.5) * segments);

  const barColor = (idx: number) => {
    if (idx >= activeSegments) return "bg-slate-800/90";
    if (idx >= 16) return "bg-red-500";
    if (idx >= 13) return "bg-amber-400";
    if (accentColor === "emerald") return "bg-emerald-500";
    if (accentColor === "amber") return "bg-amber-400";
    return "bg-blue-500";
  };

  const accentText =
    accentColor === "emerald"
      ? "text-emerald-400"
      : accentColor === "amber"
      ? "text-amber-400"
      : "text-blue-400";

  return (
    <div
      className={`p-4 rounded-xl bg-[#0B0E14] border transition-colors ${
        disabled
          ? "border-slate-800/50 opacity-50"
          : muted
          ? "border-slate-800/70"
          : "border-slate-800"
      }`}
    >
      {/* Top Row: Channel Name + Mute / Solo Controls */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className={`mt-0.5 shrink-0 ${accentText}`}>{icon}</div>
          <div className="min-w-0">
            <div className="text-sm font-medium text-slate-100 truncate">{title}</div>
            <div className="text-xs text-slate-400 mt-0.5 leading-snug">{description}</div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={disabled}
            onClick={onSolo}
            title="Solo track"
            className={`w-7 h-7 rounded-md border text-[11px] font-mono font-semibold transition-colors flex items-center justify-center ${
              isSoloed && !disabled
                ? "bg-amber-500/20 border-amber-500 text-amber-300"
                : "bg-[#121722] border-slate-700/80 text-slate-400 hover:text-slate-100 hover:border-slate-500"
            }`}
          >
            S
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={onToggleMute}
            title={muted ? "Unmute track" : "Mute track"}
            className={`w-7 h-7 rounded-md border transition-colors flex items-center justify-center ${
              muted || disabled
                ? "bg-red-500/20 border-red-500/70 text-red-300"
                : "bg-[#121722] border-slate-700/80 text-slate-300 hover:text-white hover:border-slate-500"
            }`}
          >
            {muted || disabled ? (
              <VolumeX className="w-3.5 h-3.5" />
            ) : (
              <Volume2 className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Segmented Hardware Gain Meter */}
      <div className="flex items-center gap-1 mt-3.5 mb-2.5" aria-hidden="true">
        {Array.from({ length: segments }).map((_, idx) => (
          <div
            key={idx}
            className={`h-1.5 flex-1 rounded-[2px] transition-colors ${barColor(idx)}`}
          />
        ))}
      </div>

      {/* Slider & Tabular dB / % Readout */}
      <div className="space-y-1.5">
        <input
          type="range"
          aria-label={title}
          disabled={disabled}
          min="0"
          max="1.5"
          step="0.02"
          value={gain}
          onChange={(e) => onGainChange(Number(e.target.value))}
          className="w-full accent-blue-500 cursor-pointer disabled:cursor-not-allowed"
        />
        <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
          <span className="text-slate-500">0%</span>
          <span className={muted || disabled ? "text-slate-500" : "text-slate-200 font-medium"}>
            {muted || disabled ? "MUTED" : `${pct}%`} · {gainToDb(gain, muted || disabled)}
          </span>
          <span className="text-slate-500">150%</span>
        </div>
      </div>
    </div>
  );
};

export const AudioMixerDrawer: React.FC<AudioMixerDrawerProps> = ({
  open,
  settings,
  canInstantRemix,
  isBusy,
  onChange,
  onApplyMix,
  onClose,
}) => {
  const t = UI_COPY[settings.uiLanguage];

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isOriginalMuted = settings.audioMode === "mute_original";

  const handleSolo = (channel: "bgm" | "sfx" | "voice") => {
    const alreadySoloed =
      (channel === "bgm" && !settings.bgmMuted && settings.sfxMuted && settings.voiceMuted) ||
      (channel === "sfx" && settings.bgmMuted && !settings.sfxMuted && settings.voiceMuted) ||
      (channel === "voice" && settings.bgmMuted && settings.sfxMuted && !settings.voiceMuted);

    if (alreadySoloed) {
      onChange({ ...settings, bgmMuted: false, sfxMuted: false, voiceMuted: false });
    } else {
      onChange({
        ...settings,
        bgmMuted: channel !== "bgm",
        sfxMuted: channel !== "sfx",
        voiceMuted: channel !== "voice",
      });
    }
  };

  const handleResetAll = () => {
    onChange({
      ...settings,
      audioMode: DEFAULT_SETTINGS.audioMode,
      bgVolume: DEFAULT_SETTINGS.bgVolume,
      sfxVolume: DEFAULT_SETTINGS.sfxVolume,
      voiceVolume: DEFAULT_SETTINGS.voiceVolume,
      bgmMuted: false,
      sfxMuted: false,
      voiceMuted: false,
      duckingRatio: DEFAULT_SETTINGS.duckingRatio,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="audio-mixer-drawer-title"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-[#121722] border-l border-slate-800 shadow-2xl flex flex-col"
      >
        {/* Drawer Header */}
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-800">
          <div className="min-w-0">
            <h2
              id="audio-mixer-drawer-title"
              className="text-base font-semibold text-slate-100 flex items-center gap-2"
            >
              <SlidersHorizontal className="w-4 h-4 text-blue-400 shrink-0" />
              <span className="truncate">{t.mixerTitle}</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">{t.mixerSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/70 transition-colors shrink-0"
            aria-label="Close audio mixer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Mixer Console Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Audio Stem Mode Segmented Control */}
          <div className="flex items-center gap-1 p-1 bg-[#0B0E14] border border-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...settings,
                  audioMode: "preserve_bgm",
                  bgmMuted: false,
                  sfxMuted: false,
                })
              }
              className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                settings.audioMode === "preserve_bgm"
                  ? "bg-blue-600 text-white"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {settings.uiLanguage === "km" ? "រក្សា BGM & SFX" : "Keep BGM & SFX"}
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...settings, audioMode: "mute_original" })}
              className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                settings.audioMode === "mute_original"
                  ? "bg-slate-800 text-slate-100"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {settings.uiLanguage === "km" ? "បិទសំឡេងដើម (Mute)" : "Mute Original"}
            </button>
          </div>

          {/* Quick Mix Presets + Reset */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-300">{t.mixerPresetsLabel}</span>
              <button
                type="button"
                onClick={handleResetAll}
                className="flex items-center gap-1 text-slate-400 hover:text-slate-100 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                {t.resetVoiceTuning}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {MIX_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onChange({ ...settings, ...preset.patch })}
                  className="px-3 py-2 text-xs font-medium text-left bg-[#0B0E14] hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 text-slate-200 rounded-lg transition-colors truncate"
                >
                  {settings.uiLanguage === "km" ? preset.labelKm : preset.labelEn}
                </button>
              ))}
            </div>
          </div>

          {isOriginalMuted && (
            <p className="text-xs text-amber-300/90 bg-amber-950/30 border border-amber-800/50 rounded-lg px-3.5 py-2.5 leading-relaxed">
              {t.mixerMutedHint}
            </p>
          )}

          {/* Individual Gain Channel Strips */}
          <div className="space-y-3">
            {/* 1. Original Background Music */}
            <ChannelStrip
              title={t.mixerChannelBgm}
              description={t.mixerChannelBgmDesc}
              icon={<Music2 className="w-4 h-4" />}
              gain={settings.bgVolume}
              muted={settings.bgmMuted}
              disabled={isOriginalMuted}
              accentColor="emerald"
              isSoloed={!settings.bgmMuted && settings.sfxMuted && settings.voiceMuted}
              onGainChange={(val) =>
                onChange({ ...settings, bgVolume: val, bgmMuted: val === 0 ? true : false })
              }
              onToggleMute={() => onChange({ ...settings, bgmMuted: !settings.bgmMuted })}
              onSolo={() => handleSolo("bgm")}
            />

            {/* 2. Original Sound Effects (SFX) */}
            <ChannelStrip
              title={t.mixerChannelSfx}
              description={t.mixerChannelSfxDesc}
              icon={<AudioWaveform className="w-4 h-4" />}
              gain={settings.sfxVolume}
              muted={settings.sfxMuted}
              disabled={isOriginalMuted}
              accentColor="amber"
              isSoloed={settings.bgmMuted && !settings.sfxMuted && settings.voiceMuted}
              onGainChange={(val) =>
                onChange({ ...settings, sfxVolume: val, sfxMuted: val === 0 ? true : false })
              }
              onToggleMute={() => onChange({ ...settings, sfxMuted: !settings.sfxMuted })}
              onSolo={() => handleSolo("sfx")}
            />

            {/* 3. Newly Synthesized Voiceover */}
            <ChannelStrip
              title={t.mixerChannelVoice}
              description={t.mixerChannelVoiceDesc}
              icon={<Mic className="w-4 h-4" />}
              gain={settings.voiceVolume}
              muted={settings.voiceMuted}
              accentColor="blue"
              isSoloed={settings.bgmMuted && settings.sfxMuted && !settings.voiceMuted}
              onGainChange={(val) =>
                onChange({ ...settings, voiceVolume: val, voiceMuted: val === 0 ? true : false })
              }
              onToggleMute={() => onChange({ ...settings, voiceMuted: !settings.voiceMuted })}
              onSolo={() => handleSolo("voice")}
            />
          </div>

          {/* Sidechain Auto-Ducking Control */}
          <div
            className={`p-4 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-2 ${
              isOriginalMuted ? "opacity-50" : ""
            }`}
          >
            <div className="flex items-center justify-between text-xs font-medium text-slate-200">
              <span>{t.mixerDuckingLabel}</span>
              <span className="font-mono tabular-nums text-blue-400">
                {settings.duckingRatio <= 1.1 ? "Off" : `${settings.duckingRatio.toFixed(1)}:1`}
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">{t.mixerDuckingDesc}</p>
            <input
              type="range"
              aria-label={t.mixerDuckingLabel}
              disabled={isOriginalMuted}
              min="1.0"
              max="8.0"
              step="0.5"
              value={settings.duckingRatio}
              onChange={(e) =>
                onChange({ ...settings, duckingRatio: Number(e.target.value) })
              }
              className="w-full accent-blue-500 cursor-pointer disabled:cursor-not-allowed pt-1"
            />
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500">
              <span>Off</span>
              <span>Balanced (5:1)</span>
              <span>Deep (8:1)</span>
            </div>
          </div>
        </div>

        {/* Drawer Footer Actions */}
        <div className="px-5 py-4 border-t border-slate-800 bg-[#0E131D] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium bg-[#161C28] hover:bg-slate-800 border border-slate-700/80 text-slate-200 rounded-lg transition-colors whitespace-nowrap"
          >
            {t.mixerDone}
          </button>

          {canInstantRemix && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => {
                onApplyMix();
                onClose();
              }}
              className="px-4 py-2 text-sm font-semibold bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-lg transition-colors whitespace-nowrap flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              {t.mixerApplyRender}
            </button>
          )}
        </div>
      </aside>
    </div>
  );
};
