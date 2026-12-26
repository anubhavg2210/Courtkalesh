import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Send, Loader2, AlertCircle } from 'lucide-react';
import type { PlayerSlot } from '../../../shared/types';
import {
  hasDevanagari,
  isSpeechRecognitionSupported,
  startHindiRecognition,
  transliterateDevanagariToRoman,
  type SpeechSession,
} from '../lib/speech';
import type { AppCopy, ScriptMode } from '../lib/copy';
import { logJudgeTiming } from '../lib/performance';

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
  const [listening, setListening] = useState(false);
  const [micMessage, setMicMessage] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [timerExpired, setTimerExpired] = useState(false);
  const sessionRef = useRef<SpeechSession | null>(null);
  const baseTextRef = useRef('');
  const speechStartedAtRef = useRef<number | null>(null);
  const firstSpeechResultLoggedRef = useRef(false);
  const voiceInputRef = useRef(false);
  const voiceAlternativesRef = useRef<string[]>([]);

  const speechSupported = isSpeechRecognitionSupported();
  const isP1 = playerSlot === 'player1';
  const accentBorder = isP1 ? 'border-[#FF3F91]' : 'border-[#22E6FF]';
  const accentBadgeBg = isP1 ? 'bg-[#FF3F91]' : 'bg-[#22E6FF]';
  const accentText = isP1 ? 'text-[#FF3F91]' : 'text-[#22E6FF]';

  const stopMic = () => {
    if (sessionRef.current) {
      sessionRef.current.stop();
      sessionRef.current = null;
    }
    setListening(false);
    onListeningChange?.(false);
  };

  // Reset input & kill mic cleanly whenever player turn changes or component unmounts
  useEffect(() => {
    setText('');
    voiceInputRef.current = false;
    voiceAlternativesRef.current = [];
    setMicMessage(null);
    setValidationError(null);
    stopMic();
    return () => {
      if (sessionRef.current) {
        sessionRef.current.abort();
        sessionRef.current = null;
      }
      onListeningChange?.(false);
    };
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
      sessionRef.current?.stop();
      sessionRef.current = null;
      setListening(false);
      onListeningChange?.(false);
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [timedMode, isSubmitting, playerSlot, turnNumber, onListeningChange]);

  useEffect(() => {
    if (isSubmitting) {
      stopMic();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSubmitting]);

  const handleToggleMic = () => {
    if (isSubmitting) return;
    if (listening) {
      stopMic();
      return;
    }
    if (!speechSupported) {
      setMicMessage(copy.court.micUnsupported);
      return;
    }
    setMicMessage(null);
    setValidationError(null);
    baseTextRef.current = text.trim();
    speechStartedAtRef.current = performance.now();
    firstSpeechResultLoggedRef.current = false;

    const session = startHindiRecognition({
      onTranscript: (spoken, isFinal, alternatives = []) => {
        voiceInputRef.current = true;
        if (!firstSpeechResultLoggedRef.current && speechStartedAtRef.current !== null) {
          firstSpeechResultLoggedRef.current = true;
          logJudgeTiming('speech-first-result', performance.now() - speechStartedAtRef.current);
        }
        if (isFinal && speechStartedAtRef.current !== null) {
          logJudgeTiming('speech-final-result', performance.now() - speechStartedAtRef.current);
        }
        const normalizedSpoken =
          scriptMode === 'roman' ? transliterateDevanagariToRoman(spoken) : spoken;
        const prefix = baseTextRef.current ? `${baseTextRef.current} ` : '';
        const merged = `${prefix}${normalizedSpoken}`.slice(0, MAX_CHARS);
        voiceAlternativesRef.current = alternatives
          .map((candidate) => `${prefix}${scriptMode === 'roman' ? transliterateDevanagariToRoman(candidate) : candidate}`.slice(0, MAX_CHARS))
          .filter((candidate, index, all) => candidate && all.indexOf(candidate) === index)
          .slice(0, 3);
        setText(merged);
      },
      onError: (code) => {
        sessionRef.current = null;
        setListening(false);
        onListeningChange?.(false);
        if (code === 'unsupported') {
          setMicMessage(copy.court.micUnsupported);
        } else if (code === 'denied') {
          setMicMessage(copy.court.micDenied);
        } else {
          setMicMessage(copy.court.micError);
        }
      },
      onEnd: () => {
        sessionRef.current = null;
        setListening(false);
        onListeningChange?.(false);
      },
    });

    if (session) {
      sessionRef.current = session;
      setListening(true);
      onListeningChange?.(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    stopMic();
    const cleaned = text.trim();
    if (!cleaned) {
      setValidationError(copy.court.emptyTranscript);
      return;
    }
    setValidationError(null);
    onSubmit(cleaned.slice(0, MAX_CHARS), voiceInputRef.current, voiceAlternativesRef.current);
  };

  const remaining = MAX_CHARS - text.length;

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-xl border-2 ${accentBorder} bg-[#141119] p-4 sm:p-5 shadow-[6px_6px_0_#0A080D] space-y-3`}
    >
      {/* Top Witness Stand Header */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`inline-block rounded border border-[#0A080D] ${accentBadgeBg} px-2 py-0.5 font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#0A080D]`}
          >
            WITNESS STAND // #{turnNumber}
          </span>
          <label
            htmlFor="turn-transcript"
            className={`font-editorial text-sm sm:text-base font-bold ${accentText} truncate`}
          >
            {copy.court.turnPrompt(playerName)}
          </label>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {listening && (
            <span className="inline-flex items-center gap-1.5 rounded border border-[#FF3F91]/60 bg-[#FF3F91]/15 px-2 py-0.5 font-mono-label text-[10px] font-bold uppercase text-[#FF3F91]">
              <span className="inline-flex items-end gap-0.5 h-3">
                <span className="w-0.5 h-full bg-[#FF3F91] anim-eq-bar" style={{ animationDelay: '0ms' }} />
                <span className="w-0.5 h-full bg-[#FFD84D] anim-eq-bar" style={{ animationDelay: '150ms' }} />
                <span className="w-0.5 h-full bg-[#FF3F91] anim-eq-bar" style={{ animationDelay: '300ms' }} />
              </span>
              <span>LIVE MIC</span>
            </span>
          )}
          <span
            className={`font-mono-label text-xs font-bold tabular-nums px-2 py-0.5 rounded border ${
              remaining <= 25
                ? 'border-[#FF3F91] bg-[#FF3F91] text-[#0A080D]'
                : 'border-white/15 bg-[#0A080D] text-[#AAA2B0]'
            }`}
          >
            {copy.court.charLimit(text.length, MAX_CHARS)}
          </span>
        </div>
      </div>

      {timedMode && (
        <div className="flex items-center justify-between gap-2 rounded-md border border-[#FFD84D]/50 bg-[#FFD84D]/10 px-3 py-1.5">
          <span className="font-mono-label text-xs font-extrabold text-[#FFD84D] tabular-nums" role="timer">
            {`00:${String(secondsLeft).padStart(2, '0')}`}
          </span>
          <span className="font-mono-label text-[11px] font-semibold uppercase tracking-wider text-[#F8F5F0]">
            {timerExpired ? copy.court.turnTimerExpired : copy.court.turnTimerLabel}
          </span>
        </div>
      )}

      <textarea
        id="turn-transcript"
        rows={3}
        maxLength={MAX_CHARS}
        value={text}
        disabled={isSubmitting}
        onChange={(e) => {
          if (voiceInputRef.current) voiceAlternativesRef.current = [];
          setText(e.target.value.slice(0, MAX_CHARS));
          if (validationError) setValidationError(null);
        }}
        placeholder={copy.court.transcriptPlaceholder(playerName)}
        className="w-full rounded-lg border border-white/20 bg-[#0A080D] px-3.5 py-2.5 text-sm sm:text-base font-semibold text-[#F8F5F0] placeholder:text-[#6e6675] focus:outline-none focus:border-[#FFD84D] resize-none disabled:opacity-60"
      />

      {scriptMode === 'roman' && hasDevanagari(text) && (
        <div className="flex items-center justify-between gap-2 rounded-md border border-[#22E6FF]/45 bg-[#22E6FF]/10 px-2.5 py-1.5 text-[11px] font-semibold text-[#b8f7ff]">
          <span>Hindi script detect hui — edit kar sakte ho ya Roman mein badal lo.</span>
          <button
            type="button"
            onClick={() => setText((prev) => transliterateDevanagariToRoman(prev).slice(0, MAX_CHARS))}
            className="shrink-0 rounded border border-[#0A080D] bg-[#22E6FF] px-2 py-0.5 font-mono-label text-[10px] font-extrabold uppercase text-[#0A080D] cursor-pointer"
          >
            Roman mein badlo
          </button>
        </div>
      )}

      {!speechSupported && !micMessage && (
        <p className="text-[11px] font-semibold text-[#AAA2B0] flex items-center gap-1.5">
          <MicOff className="w-3.5 h-3.5 text-[#FFD84D] shrink-0" />
          <span>{copy.court.micUnsupported}</span>
        </p>
      )}

      {micMessage && (
        <p className="text-xs font-bold text-[#FFD84D] bg-[#FFD84D]/10 border border-[#FFD84D]/40 rounded-md px-2.5 py-1.5 flex items-center gap-1.5">
          <MicOff className="w-3.5 h-3.5 shrink-0" />
          <span>{micMessage}</span>
        </p>
      )}

      {validationError && (
        <p className="text-xs font-bold text-[#ffb0d0] bg-[#FF3F91]/15 border border-[#FF3F91]/50 rounded-md px-2.5 py-1.5 flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{validationError}</span>
        </p>
      )}

      <div className="flex flex-col sm:flex-row gap-2.5">
        <button
          type="button"
          onClick={handleToggleMic}
          disabled={isSubmitting || !speechSupported}
          className={`min-h-[48px] sm:w-48 rounded-md border-2 border-[#0A080D] px-4 py-2.5 text-sm font-bold uppercase tracking-wide flex items-center justify-center gap-2 transition shadow-[3px_3px_0_#0A080D] active:translate-y-0.5 active:shadow-none cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
            listening
              ? 'bg-[#FF3F91] text-[#0A080D] animate-pulse'
              : 'bg-[#1C1721] text-[#F8F5F0] border-white/20 hover:border-[#FFD84D] hover:text-[#FFD84D]'
          }`}
        >
          {listening ? (
            <>
              <MicOff className="w-4 h-4" />
              <span>{copy.court.micStop}</span>
            </>
          ) : (
            <>
              <Mic className="w-4 h-4 text-[#FFD84D]" />
              <span>{copy.court.micStart} (hi-IN)</span>
            </>
          )}
        </button>

        <button
          type="submit"
          disabled={isSubmitting || text.trim().length === 0}
          className="group flex-1 min-h-[48px] rounded-md bg-[#FFD84D] px-5 py-2.5 text-sm sm:text-base font-editorial font-extrabold uppercase tracking-wide text-[#0A080D] border-2 border-[#0A080D] shadow-[4px_4px_0_#FF3F91] hover:-translate-y-0.5 hover:bg-[#ffe170] hover:shadow-[6px_6px_0_#FF3F91] active:translate-y-0.5 active:shadow-none transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:translate-y-0"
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
              <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                →
              </span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
