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
const RECOGNITION_RESTART_DELAY_MS = 150;
const MANUAL_STOP_FLUSH_MS = 350;
const RAPID_END_THRESHOLD_MS = 500;
const MAX_EMPTY_RESTARTS = 8;
const MAX_RAPID_RESTARTS = 4;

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
  const restartTimerRef = useRef<number | null>(null);
  const finalizeTimerRef = useRef<number | null>(null);
  const userWantsListeningRef = useRef(false);
  const activeSessionIdRef = useRef(0);
  const sessionStartedAtRef = useRef(0);
  const spokeInCurrentSessionRef = useRef(false);
  const emptyRestartsRef = useRef(0);
  const rapidRestartsRef = useRef(0);
  const latestDisabledRef = useRef(disabled);
  const latestOnListeningChangeRef = useRef(onListeningChange);
  const latestOnMicErrorRef = useRef(onMicError);
  const latestOnFirstResultTimingRef = useRef(onFirstResultTiming);
  const latestOnFinalResultTimingRef = useRef(onFinalResultTiming);

  latestTextRef.current = value;
  latestOnChangeRef.current = onChange;
  latestOnAutoSubmitRef.current = onAutoSubmit;
  latestCanAutoSubmitRef.current = canAutoSubmit;
  latestDisabledRef.current = disabled;
  latestOnListeningChangeRef.current = onListeningChange;
  latestOnMicErrorRef.current = onMicError;
  latestOnFirstResultTimingRef.current = onFirstResultTiming;
  latestOnFinalResultTimingRef.current = onFinalResultTiming;

  const speechSupported = isSpeechRecognitionSupported();

  const clearRestartTimer = () => {
    if (restartTimerRef.current !== null) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
  };

  const clearFinalizeTimer = () => {
    if (finalizeTimerRef.current !== null) {
      window.clearTimeout(finalizeTimerRef.current);
      finalizeTimerRef.current = null;
    }
  };

  const clearCountdownTimer = () => {
    if (countdownTimerRef.current !== null) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    setSecondsToAutoSubmit(null);
  };

  const stopMicOnly = () => {
    userWantsListeningRef.current = false;
    activeSessionIdRef.current += 1;
    clearRestartTimer();
    clearFinalizeTimer();
    if (sessionRef.current) {
      sessionRef.current.abort();
      sessionRef.current = null;
    }
    setListening(false);
    latestOnListeningChangeRef.current?.(false);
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

  const startRecognitionSegment = (): boolean => {
    if (!userWantsListeningRef.current || latestDisabledRef.current) {
      return false;
    }

    const sessionId = activeSessionIdRef.current + 1;
    activeSessionIdRef.current = sessionId;
    sessionStartedAtRef.current = performance.now();
    spokeInCurrentSessionRef.current = false;
    baseTextRef.current = latestTextRef.current.trim();

    const session = startHindiRecognition(
      {
        onTranscript: (spoken, isFinal, alternatives = []) => {
          if (sessionId !== activeSessionIdRef.current) return;
          const hasText = Boolean(spoken.trim());
          voiceInputRef.current = true;
          if (hasText) {
            spokenSinceMicStartRef.current = true;
            spokeInCurrentSessionRef.current = true;
            emptyRestartsRef.current = 0;
            rapidRestartsRef.current = 0;
          }
          editEpochRef.current += 1;

          if (!firstResultLoggedRef.current && speechStartedAtRef.current !== null) {
            firstResultLoggedRef.current = true;
            latestOnFirstResultTimingRef.current?.(performance.now() - speechStartedAtRef.current);
          }
          if (isFinal && speechStartedAtRef.current !== null) {
            latestOnFinalResultTimingRef.current?.(performance.now() - speechStartedAtRef.current);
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
          if (sessionId !== activeSessionIdRef.current) return;
          userWantsListeningRef.current = false;
          clearRestartTimer();
          clearFinalizeTimer();
          sessionRef.current = null;
          setListening(false);
          latestOnListeningChangeRef.current?.(false);
          latestOnMicErrorRef.current?.(code);
        },
        onEnd: () => {
          if (sessionId !== activeSessionIdRef.current) return;
          sessionRef.current = null;

          // If user manually clicked Stop, finalize now (flush any trailing word delivered before onEnd).
          if (!userWantsListeningRef.current) {
            clearFinalizeTimer();
            setListening(false);
            latestOnListeningChangeRef.current?.(false);
            if (spokenSinceMicStartRef.current) {
              finalizeDictatedSentence();
            }
            return;
          }

          // Browser dropped the segment while the user still wants to speak — restart seamlessly
          // unless disabled, at max character limit, or hitting repeated empty/rapid failures.
          const elapsed = performance.now() - sessionStartedAtRef.current;
          const atMaxLength = latestTextRef.current.length >= maxLength;
          if (!spokeInCurrentSessionRef.current) {
            emptyRestartsRef.current += 1;
            if (elapsed < RAPID_END_THRESHOLD_MS) {
              rapidRestartsRef.current += 1;
            }
          } else {
            emptyRestartsRef.current = 0;
            rapidRestartsRef.current = 0;
          }

          const shouldStop =
            latestDisabledRef.current ||
            atMaxLength ||
            emptyRestartsRef.current >= MAX_EMPTY_RESTARTS ||
            rapidRestartsRef.current >= MAX_RAPID_RESTARTS;

          if (shouldStop) {
            userWantsListeningRef.current = false;
            clearRestartTimer();
            setListening(false);
            latestOnListeningChangeRef.current?.(false);
            if (spokenSinceMicStartRef.current) {
              finalizeDictatedSentence();
            }
            return;
          }

          clearRestartTimer();
          restartTimerRef.current = window.setTimeout(() => {
            restartTimerRef.current = null;
            if (!userWantsListeningRef.current || latestDisabledRef.current) return;
            const started = startRecognitionSegment();
            if (!started) {
              userWantsListeningRef.current = false;
              setListening(false);
              latestOnListeningChangeRef.current?.(false);
              if (spokenSinceMicStartRef.current) {
                finalizeDictatedSentence();
              }
            }
          }, RECOGNITION_RESTART_DELAY_MS);
        },
      },
      'hi-IN',
      { continuous: true },
    );

    if (session) {
      sessionRef.current = session;
      return true;
    }
    return false;
  };

  const toggleMic = () => {
    if (disabled) return;
    if (listening || userWantsListeningRef.current) {
      userWantsListeningRef.current = false;
      clearRestartTimer();
      clearFinalizeTimer();
      setListening(false);
      latestOnListeningChangeRef.current?.(false);
      if (sessionRef.current) {
        const activeSession = sessionRef.current;
        sessionRef.current = null;
        activeSession.stop();
        // Wait briefly for browser's final onEnd/trailing words; fall back if onEnd never fires.
        finalizeTimerRef.current = window.setTimeout(() => {
          finalizeTimerRef.current = null;
          if (spokenSinceMicStartRef.current) {
            gotFinalResultRef.current = true;
            finalizeDictatedSentence();
          }
        }, MANUAL_STOP_FLUSH_MS);
      } else if (spokenSinceMicStartRef.current) {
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
    clearRestartTimer();
    clearFinalizeTimer();
    setAutoCorrected(false);
    setAutoPausedByEdit(false);
    editEpochRef.current += 1;
    speechStartedAtRef.current = performance.now();
    firstResultLoggedRef.current = false;
    gotFinalResultRef.current = false;
    spokenSinceMicStartRef.current = false;
    emptyRestartsRef.current = 0;
    rapidRestartsRef.current = 0;
    userWantsListeningRef.current = true;

    const started = startRecognitionSegment();
    if (started) {
      setListening(true);
      latestOnListeningChangeRef.current?.(true);
    } else {
      userWantsListeningRef.current = false;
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
      userWantsListeningRef.current = false;
      activeSessionIdRef.current += 1;
      if (countdownTimerRef.current !== null) {
        window.clearInterval(countdownTimerRef.current);
      }
      if (restartTimerRef.current !== null) {
        window.clearTimeout(restartTimerRef.current);
      }
      if (finalizeTimerRef.current !== null) {
        window.clearTimeout(finalizeTimerRef.current);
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
