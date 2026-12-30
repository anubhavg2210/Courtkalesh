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
  const accentBorder = isP1 ? 'border-[#E8B84B]/45' : 'border-[#22E6FF]/45';
  const accentBadgeBg = isP1 ? 'bg-[#E8B84B] text-[#140B09]' : 'bg-[#22E6FF] text-[#140B09]';
  const accentText = isP1 ? 'text-[#F5D67B]' : 'text-[#8beeff]';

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

    let remaining = 30;
    const timerId = window.setInterval(() => {
      remaining -= 1;
      setSecondsLeft(remaining);
      if (remaining > 0) return;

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

  const remaining = MAX_CHARS - text.length;

  return (
    <form
      onSubmit={handleSubmit}
      className={`court-wood-panel rounded-2xl border-2 ${accentBorder} p-3.5 sm:p-4 space-y-2.5`}
    >
      {/* Top Witness Stand Header */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`inline-block rounded-full ${accentBadgeBg} px-2.5 py-0.5 font-mono-label text-[10px] font-bold uppercase tracking-wider shrink-0`}
          >
            {turnNumber === 1 ? 'OPENING' : `TURN #${turnNumber}`}
          </span>
          <label
            htmlFor="turn-transcript"
            className={`font-editorial text-sm sm:text-base font-extrabold ${accentText} truncate`}
          >
            {turnNumber === 1 ? `${playerName}: Make your opening statement` : copy.court.turnPrompt(playerName)}
          </label>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {voice.autoCorrected && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#6FFFB0]/50 bg-[#1B7F4B]/25 px-2 py-0.5 font-mono-label text-[10px] font-bold uppercase text-[#9effc7]">
              <Sparkles className="w-3 h-3" />
              <span>{copy.setup.voiceAutoCorrectedBadge}</span>
            </span>
          )}
          {voice.listening && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF6B8A]/60 bg-[#9B1D2C]/35 px-2 py-0.5 font-mono-label text-[10px] font-bold uppercase text-[#ffc4d0]">
              <span className="inline-flex items-end gap-0.5 h-3">
                <span className="w-0.5 h-full bg-[#FF6B8A] anim-eq-bar" style={{ animationDelay: '0ms' }} />
                <span className="w-0.5 h-full bg-[#FFD84D] anim-eq-bar" style={{ animationDelay: '150ms' }} />
                <span className="w-0.5 h-full bg-[#FF6B8A] anim-eq-bar" style={{ animationDelay: '300ms' }} />
              </span>
              <span>LIVE MIC</span>
            </span>
          )}
          <span
            className={`font-mono-label text-[11px] font-bold tabular-nums px-2 py-0.5 rounded-full border ${
              remaining <= 25
                ? 'border-[#FF6B8A] bg-[#9B1D2C] text-[#FAF4E8]'
                : 'border-white/15 bg-[#120B0A] text-[#CBB8AC]'
            }`}
          >
            {copy.court.charLimit(text.length, MAX_CHARS)}
          </span>
        </div>
      </div>

      <p className="text-[11px] text-[#CBB8AC] -mt-1">Tell the judge what happened.</p>

      {timedMode && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E8B84B]/40 bg-[#E8B84B]/10 px-3 py-1.5">
          <span className="font-mono-label text-xs font-extrabold text-[#F5D67B] tabular-nums" role="timer">
            {`00:${String(secondsLeft).padStart(2, '0')}`}
          </span>
          <span className="font-mono-label text-[11px] font-semibold uppercase tracking-wider text-[#FAF4E8]">
            {timerExpired ? copy.court.turnTimerExpired : copy.court.turnTimerLabel}
          </span>
        </div>
      )}

      {/* Rounded Input Box + Inline Mic matching Panel 5 */}
      <div className="relative rounded-xl border border-[#E8B84B]/35 bg-[#110908] focus-within:border-[#F3C65F] transition">
        <textarea
          id="turn-transcript"
          rows={2}
          maxLength={MAX_CHARS}
          value={text}
          disabled={isSubmitting}
          onChange={(e) => {
            voice.notifyManualEdit();
            setText(e.target.value.slice(0, MAX_CHARS));
            if (validationError) setValidationError(null);
          }}
          placeholder={copy.court.transcriptPlaceholder(playerName)}
          className="w-full rounded-xl bg-transparent pl-3.5 pr-12 py-2.5 text-sm sm:text-base font-semibold text-[#FAF4E8] placeholder:text-[#7D6C62] focus:outline-none resize-none disabled:opacity-60"
        />

        <button
          type="button"
          onClick={handleToggleMic}
          disabled={isSubmitting || !voice.speechSupported}
          title={voice.listening ? copy.court.micStop : copy.court.micStart}
          aria-label={voice.listening ? copy.court.micStop : copy.court.micStart}
          className={`absolute right-2.5 bottom-2.5 h-9 w-9 rounded-full border flex items-center justify-center transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
            voice.listening
              ? 'border-[#FF7BB0] bg-[#9B1D2C] text-[#FAF4E8] animate-pulse'
              : 'border-[#E8B84B]/40 bg-[#2A1B17] text-[#F5D67B] hover:border-[#F3C65F]'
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
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E8B84B]/40 bg-[#241613] px-3 py-2 text-xs font-bold text-[#FAF4E8]">
          <div className="flex items-center gap-2 text-[#F5D67B]">
            <Clock className="w-4 h-4 animate-pulse shrink-0" />
            <span>{copy.setup.autoSubmitCountdown(voice.secondsToAutoSubmit)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={voice.cancelAutoSubmit}
              className="rounded-full border border-white/25 bg-[#120B0A] px-2.5 py-1 font-mono-label text-[10px] font-bold uppercase text-[#FAF4E8] hover:border-[#F3C65F] cursor-pointer flex items-center gap-1"
            >
              <X className="w-3 h-3" />
              <span>{copy.setup.autoSubmitCancel}</span>
            </button>
            <button
              type="button"
              onClick={submitCurrent}
              className="rounded-full border border-[#F3C65F] bg-[#E8B84B] px-2.5 py-1 font-mono-label text-[10px] font-extrabold uppercase text-[#140B09] cursor-pointer"
            >
              {copy.setup.autoSubmitSendNow}
            </button>
          </div>
        </div>
      )}

      {voice.autoPausedByEdit && (
        <p className="text-[11px] font-semibold text-[#F5D67B]">
          {copy.setup.autoSubmitPausedByEdit}
        </p>
      )}

      {scriptMode === 'roman' && hasDevanagari(text) && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-[#E8B84B]/35 bg-[#241613] px-2.5 py-1.5 text-[11px] font-semibold text-[#FAF4E8]">
          <span>Hindi script detected — keep editing or convert to Roman Hinglish.</span>
          <button
            type="button"
            onClick={() => setText((prev) => transliterateDevanagariToRoman(prev).slice(0, MAX_CHARS))}
            className="shrink-0 rounded-full border border-[#F3C65F] bg-[#E8B84B] px-2.5 py-0.5 font-mono-label text-[10px] font-extrabold uppercase text-[#140B09] cursor-pointer"
          >
            Convert to Roman
          </button>
        </div>
      )}

      {!voice.speechSupported && !micMessage && (
        <p className="text-[11px] font-semibold text-[#BFB0A6] flex items-center gap-1.5">
          <MicOff className="w-3.5 h-3.5 text-[#F3C65F] shrink-0" />
          <span>{copy.court.micUnsupported}</span>
        </p>
      )}

      {micMessage && (
        <p className="text-xs font-bold text-[#F5D67B] bg-[#E8B84B]/10 border border-[#E8B84B]/35 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
          <MicOff className="w-3.5 h-3.5 shrink-0" />
          <span>{micMessage}</span>
        </p>
      )}

      {validationError && (
        <p className="text-xs font-bold text-[#ffc4d0] bg-[#9B1D2C]/35 border border-[#FF6B8A]/50 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{validationError}</span>
        </p>
      )}

      <div className="flex flex-col sm:flex-row gap-2.5">
        <button
          type="button"
          onClick={handleToggleMic}
          disabled={isSubmitting || !voice.speechSupported}
          className={`min-h-[44px] sm:w-44 rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-wide flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
            voice.listening
              ? 'border-[#FF7BB0] bg-[#9B1D2C] text-[#FAF4E8] animate-pulse'
              : 'border-[#E8B84B]/35 bg-[#2A1B17] text-[#F5E6C8] hover:border-[#F3C65F]'
          }`}
        >
          {voice.listening ? (
            <>
              <MicOff className="w-4 h-4" />
              <span>{copy.court.micStop}</span>
            </>
          ) : (
            <>
              <Mic className="w-4 h-4 text-[#F3C65F]" />
              <span>{copy.court.micStart}</span>
            </>
          )}
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="court-gold-btn group flex-1 min-h-[44px] rounded-full px-5 py-2 text-sm sm:text-base font-editorial font-extrabold uppercase tracking-wide text-[#1A0F0A] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{copy.court.submitting}</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>{copy.court.submitTurn}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
