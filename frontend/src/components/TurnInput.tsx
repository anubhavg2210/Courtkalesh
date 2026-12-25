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
  const accentBorder = isP1 ? 'border-[#ff2e88]' : 'border-[#22e6ff]';
  const accentBg = isP1 ? 'bg-[#ff2e88]' : 'bg-[#22e6ff]';
  const accentText = isP1 ? 'text-[#ff70ae]' : 'text-[#5ceeff]';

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
      className={`rounded-3xl border-[3px] ${accentBorder} bg-[#1e0d28] p-3.5 sm:p-4 shadow-[5px_5px_0_#0b0410] space-y-3`}
    >
      <div className="flex items-center justify-between gap-2">
        <label htmlFor="turn-transcript" className={`text-sm font-extrabold ${accentText}`}>
          {copy.court.turnPrompt(playerName)}
        </label>
        <span
          className={`text-xs font-extrabold tabular-nums px-2 py-0.5 rounded-md border border-[#0b0410] ${
            remaining <= 25
              ? 'bg-[#ff2e88] text-[#120718]'
              : 'bg-[#120718] text-[#e0cef0]'
          }`}
        >
          {copy.court.charLimit(text.length, MAX_CHARS)}
        </span>
      </div>

      {timedMode && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#ffd21f]/50 bg-[#ffd21f]/10 px-2.5 py-1.5">
          <span className="text-xs font-extrabold text-[#ffd21f] tabular-nums" role="timer">
            {`00:${String(secondsLeft).padStart(2, '0')}`}
          </span>
          <span className="text-[11px] font-semibold text-[#e5d6ee]">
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
        className="w-full rounded-2xl border-2 border-[#0b0410] bg-[#120718] px-3.5 py-2.5 text-sm sm:text-base font-semibold text-[#fff6e5] placeholder:text-[#866e96] focus:outline-none focus:border-[#ffd21f] resize-none disabled:opacity-60"
      />

      {scriptMode === 'roman' && hasDevanagari(text) && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#22e6ff]/50 bg-[#22e6ff]/10 px-2.5 py-1.5 text-[11px] font-semibold text-[#b8f7ff]">
          <span>Hindi script detect hui — edit kar sakte ho ya Roman mein badal lo.</span>
          <button
            type="button"
            onClick={() => setText((prev) => transliterateDevanagariToRoman(prev).slice(0, MAX_CHARS))}
            className="shrink-0 rounded-lg border border-[#0b0410] bg-[#22e6ff] px-2 py-0.5 text-[11px] font-extrabold text-[#120718] cursor-pointer"
          >
            Roman mein badlo
          </button>
        </div>
      )}

      {!speechSupported && !micMessage && (
        <p className="text-[11px] font-semibold text-[#c7b3d6] flex items-center gap-1.5">
          <MicOff className="w-3.5 h-3.5 text-[#ff9f1c] shrink-0" />
          <span>{copy.court.micUnsupported}</span>
        </p>
      )}

      {micMessage && (
        <p className="text-xs font-bold text-[#ffd89b] bg-[#ff9f1c]/15 border border-[#ff9f1c]/50 rounded-xl px-2.5 py-1.5 flex items-center gap-1.5">
          <MicOff className="w-3.5 h-3.5 shrink-0" />
          <span>{micMessage}</span>
        </p>
      )}

      {validationError && (
        <p className="text-xs font-bold text-[#ffb0d0] bg-[#ff2e88]/15 border border-[#ff2e88]/50 rounded-xl px-2.5 py-1.5 flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{validationError}</span>
        </p>
      )}

      <div className="flex flex-col sm:flex-row gap-2.5">
        <button
          type="button"
          onClick={handleToggleMic}
          disabled={isSubmitting || !speechSupported}
          className={`min-h-[48px] sm:w-44 rounded-2xl border-2 border-[#0b0410] px-4 py-2.5 text-sm font-extrabold flex items-center justify-center gap-2 transition shadow-[3px_3px_0_#0b0410] active:translate-y-0.5 active:shadow-none cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
            listening
              ? 'bg-[#ff2e88] text-[#120718] animate-pulse'
              : 'bg-[#2c143a] text-[#fff6e5] hover:bg-[#3c1c4e]'
          }`}
        >
          {listening ? (
            <>
              <MicOff className="w-4 h-4" />
              <span>{copy.court.micStop}</span>
            </>
          ) : (
            <>
              <Mic className="w-4 h-4" />
              <span>{copy.court.micStart} (hi-IN)</span>
            </>
          )}
        </button>

        <button
          type="submit"
          disabled={isSubmitting || text.trim().length === 0}
          className={`flex-1 min-h-[48px] rounded-2xl border-2 border-[#0b0410] ${accentBg} px-5 py-2.5 text-base font-display font-extrabold text-[#120718] flex items-center justify-center gap-2 shadow-[3px_3px_0_#0b0410] hover:brightness-105 active:translate-y-0.5 active:shadow-none transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed`}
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
