import { useEffect, useRef, useState } from 'react';
import { cleanSpokenHinglishSentence } from '../../../shared/hinglishSpeech';
import { polishVoiceSentence } from './judgeClient';
import {
  isSpeechRecognitionSupported,
  startHindiRecognition,
  transliterateDevanagariToRoman,
  type SpeechSession,
} from './speech';
import type { ScriptMode } from './copy';

export const VOICE_AUTO_SUBMIT_DELAY_SECONDS = 12;

interface UseVoiceAutoSubmitOptions {
  value: string;
  onChange: (nextValue: string) => void;
  maxLength: number;
  scriptMode: ScriptMode;
  kind: 'case' | 'turn';
  disabled?: boolean;
  canAutoSubmit?: boolean;
  countdownSeconds?: number;
  onAutoSubmit: (finalText: string, voiceInput: boolean, alternatives: string[]) => void;
  onListeningChange?: (listening: boolean) => void;
  onMicError?: (code: 'unsupported' | 'denied' | 'error') => void;
  onFirstResultTiming?: (ms: number) => void;
  onFinalResultTiming?: (ms: number) => void;
}

export function useVoiceAutoSubmit({
  value,
  onChange,
  maxLength,
  scriptMode,
  kind,
  disabled = false,
  canAutoSubmit = true,
  countdownSeconds = VOICE_AUTO_SUBMIT_DELAY_SECONDS,
  onAutoSubmit,
  onListeningChange,
  onMicError,
  onFirstResultTiming,
  onFinalResultTiming,
}: UseVoiceAutoSubmitOptions) {
  const [listening, setListening] = useState(false);
  const [isPolishing, setIsPolishing] = useState(false);
  const [autoCorrected, setAutoCorrected] = useState(false);
  const [secondsToAutoSubmit, setSecondsToAutoSubmit] = useState<number | null>(null);
  const [autoPausedByEdit, setAutoPausedByEdit] = useState(false);

  const sessionRef = useRef<SpeechSession | null>(null);
  const baseTextRef = useRef('');
  const latestTextRef = useRef(value);
  const latestOnChangeRef = useRef(onChange);
  const latestOnAutoSubmitRef = useRef(onAutoSubmit);
  const latestCanAutoSubmitRef = useRef(canAutoSubmit);
  const speechStartedAtRef = useRef<number | null>(null);
  const firstResultLoggedRef = useRef(false);
  const gotFinalResultRef = useRef(false);
  const spokenSinceMicStartRef = useRef(false);
  const voiceInputRef = useRef(false);
  const voiceAlternativesRef = useRef<string[]>([]);
  const editEpochRef = useRef(0);
  const countdownTimerRef = useRef<number | null>(null);

  latestTextRef.current = value;
  latestOnChangeRef.current = onChange;
  latestOnAutoSubmitRef.current = onAutoSubmit;
  latestCanAutoSubmitRef.current = canAutoSubmit;

  const speechSupported = isSpeechRecognitionSupported();

  const clearCountdownTimer = () => {
    if (countdownTimerRef.current !== null) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    setSecondsToAutoSubmit(null);
  };

  const stopMicOnly = () => {
    if (sessionRef.current) {
      sessionRef.current.stop();
      sessionRef.current = null;
    }
    setListening(false);
    onListeningChange?.(false);
  };

  const startAutoSubmitCountdown = () => {
    clearCountdownTimer();
    if (!latestCanAutoSubmitRef.current) return;
    const clean = latestTextRef.current.trim();
    if (!clean) return;

    let remaining = Math.max(10, Math.min(15, countdownSeconds));
    setSecondsToAutoSubmit(remaining);
    setAutoPausedByEdit(false);

    countdownTimerRef.current = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        clearCountdownTimer();
        const finalText = latestTextRef.current.trim().slice(0, maxLength);
        if (finalText && latestCanAutoSubmitRef.current) {
          latestOnAutoSubmitRef.current(
            finalText,
            voiceInputRef.current,
            voiceAlternativesRef.current,
          );
        }
        return;
      }
      setSecondsToAutoSubmit(remaining);
    }, 1000);
  };

  const finalizeDictatedSentence = () => {
    if (!spokenSinceMicStartRef.current) return;
    spokenSinceMicStartRef.current = false;
    const rawCurrent = latestTextRef.current.trim();
    if (!rawCurrent) return;

    const myEpoch = editEpochRef.current;
    const immediateClean =
      cleanSpokenHinglishSentence(rawCurrent, scriptMode, maxLength) || rawCurrent.slice(0, maxLength);
    if (immediateClean !== rawCurrent) {
      latestTextRef.current = immediateClean;
      latestOnChangeRef.current(immediateClean);
      setAutoCorrected(true);
    }

    setIsPolishing(true);
    const altsSnapshot = [...voiceAlternativesRef.current];
    void polishVoiceSentence(immediateClean, {
      alternatives: altsSnapshot,
      scriptMode,
      kind,
      maxLength,
    })
      .then((polished) => {
        if (editEpochRef.current !== myEpoch) return;
        const nextText = polished.trim().slice(0, maxLength);
        if (nextText && nextText !== latestTextRef.current) {
          latestTextRef.current = nextText;
          latestOnChangeRef.current(nextText);
          setAutoCorrected(true);
        } else if (immediateClean !== rawCurrent) {
          setAutoCorrected(true);
        }
        startAutoSubmitCountdown();
      })
      .finally(() => {
        if (editEpochRef.current === myEpoch) {
          setIsPolishing(false);
        }
      });
  };

  const toggleMic = () => {
    if (disabled) return;
    if (listening) {
      stopMicOnly();
      if (spokenSinceMicStartRef.current && !gotFinalResultRef.current) {
        gotFinalResultRef.current = true;
        finalizeDictatedSentence();
      }
      return;
    }

    if (!speechSupported) {
      onMicError?.('unsupported');
      return;
    }

    clearCountdownTimer();
    setAutoCorrected(false);
    setAutoPausedByEdit(false);
    editEpochRef.current += 1;
    baseTextRef.current = latestTextRef.current.trim();
    speechStartedAtRef.current = performance.now();
    firstResultLoggedRef.current = false;
    gotFinalResultRef.current = false;
    spokenSinceMicStartRef.current = false;

    const session = startHindiRecognition({
      onTranscript: (spoken, isFinal, alternatives = []) => {
        voiceInputRef.current = true;
        spokenSinceMicStartRef.current = Boolean(spoken.trim());
        editEpochRef.current += 1;

        if (!firstResultLoggedRef.current && speechStartedAtRef.current !== null) {
          firstResultLoggedRef.current = true;
          onFirstResultTiming?.(performance.now() - speechStartedAtRef.current);
        }
        if (isFinal && speechStartedAtRef.current !== null) {
          onFinalResultTiming?.(performance.now() - speechStartedAtRef.current);
        }

        const normalizedSpoken =
          scriptMode === 'roman' ? transliterateDevanagariToRoman(spoken) : spoken;
        const prefix = baseTextRef.current ? `${baseTextRef.current} ` : '';
        const merged = `${prefix}${normalizedSpoken}`.slice(0, maxLength);
        voiceAlternativesRef.current = alternatives
          .map((candidate) =>
            `${prefix}${scriptMode === 'roman' ? transliterateDevanagariToRoman(candidate) : candidate}`.slice(
              0,
              maxLength,
            ),
          )
          .filter((candidate, idx, all) => candidate && all.indexOf(candidate) === idx)
          .slice(0, 3);

        latestTextRef.current = merged;
        latestOnChangeRef.current(merged);

        if (isFinal) {
          gotFinalResultRef.current = true;
        }
      },
      onError: (code) => {
        sessionRef.current = null;
        setListening(false);
        onListeningChange?.(false);
        onMicError?.(code);
      },
      onEnd: () => {
        sessionRef.current = null;
        setListening(false);
        onListeningChange?.(false);
        if (spokenSinceMicStartRef.current) {
          finalizeDictatedSentence();
        }
      },
    });

    if (session) {
      sessionRef.current = session;
      setListening(true);
      onListeningChange?.(true);
    }
  };

  const notifyManualEdit = () => {
    editEpochRef.current += 1;
    setIsPolishing(false);
    if (voiceInputRef.current) {
      voiceAlternativesRef.current = [];
    }
    if (secondsToAutoSubmit !== null) {
      clearCountdownTimer();
      setAutoPausedByEdit(true);
    }
  };

  const cancelAutoSubmit = () => {
    clearCountdownTimer();
    setAutoPausedByEdit(false);
  };

  const resetVoiceState = () => {
    editEpochRef.current += 1;
    clearCountdownTimer();
    setIsPolishing(false);
    setAutoCorrected(false);
    setAutoPausedByEdit(false);
    voiceInputRef.current = false;
    voiceAlternativesRef.current = [];
    stopMicOnly();
  };

  useEffect(() => {
    return () => {
      if (countdownTimerRef.current !== null) {
        window.clearInterval(countdownTimerRef.current);
      }
      if (sessionRef.current) {
        sessionRef.current.abort();
        sessionRef.current = null;
      }
    };
  }, []);

  return {
    speechSupported,
    listening,
    isPolishing,
    autoCorrected,
    secondsToAutoSubmit,
    autoPausedByEdit,
    voiceInputRef,
    voiceAlternativesRef,
    toggleMic,
    stopMic: stopMicOnly,
    notifyManualEdit,
    cancelAutoSubmit,
    resetVoiceState,
  };
}
