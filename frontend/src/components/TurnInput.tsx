import { useEffect, useState } from 'react';
import { Mic, MicOff, Send, Loader2, AlertCircle, Sparkles, Clock, X } from 'lucide-react';
import type { PlayerSlot } from '../../../shared/types';
import { hasDevanagari, transliterateDevanagariToRoman } from '../lib/speech';
import type { AppCopy, ScriptMode } from '../lib/copy';
import { logJudgeTiming } from '../lib/performance';
import { useVoiceAutoSubmit } from '../lib/useVoiceAutoSubmit';

const MAX_CHARS = 220;

interface TurnInputProps {
  playerSlot: PlayerSlot;
  playerName: string;
  turnNumber?: number;
  timedMode?: boolean;
  isSubmitting: boolean;
  scriptMode: ScriptMode;
  copy: AppCopy;
  onSubmit: (transcript: string, voiceInput: boolean, voiceAlternatives: string[]) => void;
  onListeningChange?: (listening: boolean) => void;
}

export function TurnInput({
  playerSlot,
  playerName,
  turnNumber = 1,
  timedMode = false,
  isSubmitting,
  scriptMode,
  copy,
  onSubmit,
  onListeningChange,
}: TurnInputProps) {
  const [text, setText] = useState('');
  const [micMessage, setMicMessage] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [timerExpired, setTimerExpired] = useState(false);

  const isP1 = playerSlot === 'player1';
  const accentBorder = isP1 ? 'border-[#E8B84B]/55' : 'border-[#22E6FF]/55';
  const remaining = MAX_CHARS - text.length;

  const voice = useVoiceAutoSubmit({
    value: text,
    onChange: (next) => {
      setText(next);
      if (validationError) setValidationError(null);
    },
    maxLength: MAX_CHARS,
    scriptMode,
    kind: 'turn',
    disabled: isSubmitting,
    canAutoSubmit: !isSubmitting,
    countdownSeconds: 12,
    onAutoSubmit: (finalText, isVoice, alts) => {
      setValidationError(null);
      onSubmit(finalText, isVoice, alts);
    },
    onListeningChange,
    onMicError: (code) => {
      if (code === 'unsupported') setMicMessage(copy.court.micUnsupported);
      else if (code === 'denied') setMicMessage(copy.court.micDenied);
      else setMicMessage(copy.court.micError);
    },
    onFirstResultTiming: (ms) => logJudgeTiming('speech-first-result', ms),
    onFinalResultTiming: (ms) => logJudgeTiming('speech-final-result', ms),
  });

  // Reset input & kill mic/countdown cleanly whenever player turn changes
  useEffect(() => {
    setText('');
    setMicMessage(null);
    setValidationError(null);
    voice.resetVoiceState();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playerSlot, turnNumber]);

  useEffect(() => {
    setSecondsLeft(30);
    setTimerExpired(false);
  }, [playerSlot, turnNumber, timedMode]);

  useEffect(() => {
    if (!timedMode || isSubmitting) return;

    let remainingSec = 30;
    const timerId = window.setInterval(() => {
      remainingSec -= 1;
      setSecondsLeft(remainingSec);
      if (remainingSec > 0) return;

      window.clearInterval(timerId);
      setTimerExpired(true);
      voice.stopMic();
    }, 1000);

    return () => window.clearInterval(timerId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timedMode, isSubmitting, playerSlot, turnNumber]);

  useEffect(() => {
    if (isSubmitting) {
      voice.resetVoiceState();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSubmitting]);

  const handleToggleMic = () => {
    setMicMessage(null);
    setValidationError(null);
    voice.toggleMic();
  };

  const submitCurrent = () => {
    if (isSubmitting) return;
    voice.cancelAutoSubmit();
    voice.stopMic();
    const cleaned = text.trim();
    if (!cleaned) {
      setValidationError(copy.court.emptyTranscript);
      return;
    }
    setValidationError(null);
    onSubmit(
      cleaned.slice(0, MAX_CHARS),
      voice.voiceInputRef.current,
      voice.voiceAlternativesRef.current,
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitCurrent();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-2xl border-2 ${accentBorder} bg-[#1A0F0C]/92 backdrop-blur-sm px-4 py-3.5 sm:px-5 sm:py-4 shadow-[0_16px_40px_rgba(0,0,0,0.62)] space-y-2.5`}
    >
      {/* Clean centered prompt matching reference */}
      <div className="relative text-center space-y-0.5">
        <label
          htmlFor="turn-transcript"
          className="block font-editorial text-base sm:text-lg font-extrabold text-[#FFF8EA] leading-tight"
        >
          {turnNumber === 1 ? 'Make your opening statement' : copy.court.turnPrompt(playerName)}
        </label>
        <p className="text-[11px] sm:text-xs text-[#CBB8AC]">Tell the judge what happened.</p>

        <div className="sm:absolute sm:right-0 sm:top-0.5 flex items-center justify-center gap-1.5 mt-1 sm:mt-0">
          {voice.autoCorrected && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#6FFFB0]/50 bg-[#1B7F4B]/25 px-2 py-0.5 font-mono-label text-[9px] font-bold uppercase text-[#9effc7]">
              <Sparkles className="w-2.5 h-2.5" />
              <span>{copy.setup.voiceAutoCorrectedBadge}</span>
            </span>
          )}
          {voice.listening && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#FF6B8A]/60 bg-[#9B1D2C]/35 px-2 py-0.5 font-mono-label text-[9px] font-bold uppercase text-[#ffc4d0]">
              <span className="inline-flex items-end gap-0.5 h-2.5">
                <span className="w-0.5 h-full bg-[#FF6B8A] anim-eq-bar" style={{ animationDelay: '0ms' }} />
                <span className="w-0.5 h-full bg-[#FFD84D] anim-eq-bar" style={{ animationDelay: '150ms' }} />
              </span>
              <span>LIVE</span>
            </span>
          )}
          <span
            className={`font-mono-label text-[10px] font-bold tabular-nums ${
              remaining <= 25 ? 'text-[#FF8AA3]' : 'text-[#A69288]'
            }`}
          >
            {copy.court.charLimit(text.length, MAX_CHARS)}
          </span>
        </div>
      </div>

      {timedMode && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-[#E8B84B]/40 bg-[#E8B84B]/10 px-3 py-1">
          <span className="font-mono-label text-xs font-extrabold text-[#F5D67B] tabular-nums" role="timer">
            {`00:${String(secondsLeft).padStart(2, '0')}`}
          </span>
          <span className="font-mono-label text-[10px] font-semibold uppercase tracking-wider text-[#FAF4E8]">
            {timerExpired ? copy.court.turnTimerExpired : copy.court.turnTimerLabel}
          </span>
        </div>
      )}

      {/* Single rounded input bar with inline Mic (no duplicate Speak button!) */}
      <div className="relative rounded-xl border border-[#E8B84B]/35 bg-[#110908]/95 focus-within:border-[#F3C65F] transition flex items-center">
        <textarea
          id="turn-transcript"
          rows={1}
          maxLength={MAX_CHARS}
          value={text}
          disabled={isSubmitting}
          onChange={(e) => {
            voice.notifyManualEdit();
            setText(e.target.value.slice(0, MAX_CHARS));
            if (validationError) setValidationError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              submitCurrent();
            }
          }}
          placeholder="Type your statement..."
          className="w-full min-h-[46px] max-h-[84px] rounded-xl bg-transparent pl-3.5 pr-12 py-3 text-sm sm:text-[15px] font-semibold text-[#FAF4E8] placeholder:text-[#847267] focus:outline-none resize-none disabled:opacity-60"
        />

        <button
          type="button"
          onClick={handleToggleMic}
          disabled={isSubmitting || !voice.speechSupported}
          title={voice.listening ? copy.court.micStop : copy.court.micStart}
          aria-label={voice.listening ? copy.court.micStop : copy.court.micStart}
          className={`absolute right-2 h-8 w-8 rounded-lg border flex items-center justify-center transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
            voice.listening
              ? 'border-[#FF7BB0] bg-[#9B1D2C] text-[#FAF4E8] animate-pulse'
              : 'border-[#E8B84B]/35 bg-[#2A1B17] text-[#F5D67B] hover:border-[#F3C65F]'
          }`}
        >
          {voice.listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>
      </div>

      {voice.isPolishing && (
        <div className="flex items-center gap-2 rounded-lg border border-[#E8B84B]/40 bg-[#E8B84B]/10 px-3 py-1.5 text-xs font-bold text-[#F5D67B]">
          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
          <span>{copy.setup.voicePolishingLabel}</span>
        </div>
      )}

      {voice.secondsToAutoSubmit !== null && !voice.isPolishing && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E8B84B]/40 bg-[#241613] px-3 py-1.5 text-xs font-bold text-[#FAF4E8]">
          <div className="flex items-center gap-1.5 text-[#F5D67B]">
            <Clock className="w-3.5 h-3.5 animate-pulse shrink-0" />
            <span>{copy.setup.autoSubmitCountdown(voice.secondsToAutoSubmit)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={voice.cancelAutoSubmit}
              className="rounded-full border border-white/25 bg-[#120B0A] px-2.5 py-0.5 font-mono-label text-[10px] font-bold uppercase text-[#FAF4E8] hover:border-[#F3C65F] cursor-pointer flex items-center gap-1"
            >
              <X className="w-3 h-3" />
              <span>{copy.setup.autoSubmitCancel}</span>
            </button>
            <button
              type="button"
              onClick={submitCurrent}
              className="rounded-full border border-[#F3C65F] bg-[#E8B84B] px-2.5 py-0.5 font-mono-label text-[10px] font-extrabold uppercase text-[#140B09] cursor-pointer"
            >
              {copy.setup.autoSubmitSendNow}
            </button>
          </div>
        </div>
      )}

      {voice.autoPausedByEdit && (
        <p className="text-[11px] font-semibold text-[#F5D67B] text-center">
          {copy.setup.autoSubmitPausedByEdit}
        </p>
      )}

      {scriptMode === 'roman' && hasDevanagari(text) && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-[#E8B84B]/35 bg-[#241613] px-2.5 py-1 text-[11px] font-semibold text-[#FAF4E8]">
          <span>Hindi script detected — convert to Roman Hinglish?</span>
          <button
            type="button"
            onClick={() => setText((prev) => transliterateDevanagariToRoman(prev).slice(0, MAX_CHARS))}
            className="shrink-0 rounded-full border border-[#F3C65F] bg-[#E8B84B] px-2.5 py-0.5 font-mono-label text-[10px] font-extrabold uppercase text-[#140B09] cursor-pointer"
          >
            Convert
          </button>
        </div>
      )}

      {micMessage && (
        <p className="text-xs font-bold text-[#F5D67B] bg-[#E8B84B]/10 border border-[#E8B84B]/35 rounded-lg px-2.5 py-1 flex items-center gap-1.5">
          <MicOff className="w-3.5 h-3.5 shrink-0" />
          <span>{micMessage}</span>
        </p>
      )}

      {validationError && (
        <p className="text-xs font-bold text-[#ffc4d0] bg-[#9B1D2C]/35 border border-[#FF6B8A]/50 rounded-lg px-2.5 py-1 flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{validationError}</span>
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="hero-pill-gold w-full min-h-[42px] rounded-full px-5 py-2 text-sm font-editorial font-extrabold uppercase tracking-wide flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>{copy.court.submitting}</span>
          </>
        ) : (
          <>
            <Send className="w-3.5 h-3.5" />
            <span>{copy.court.submitTurn}</span>
          </>
        )}
      </button>
    </form>
  );
}
