import { useEffect, useRef, useState } from 'react';
import { Languages, ArrowLeft } from 'lucide-react';
import { CourtLogoMark } from './components/landing/LandingArtwork';
import { CourtroomBackdrop } from './components/CourtroomBackdrop';
import type {
  JudgePersonaId,
  PlayerAvatarId,
  PlayerSlot,
  JudgeSource,
  ReactionKey,
  RealtimeEvent,
  Room,
  RoomLobbyInfo,
  SamosaAward,
  SlapEventPayload,
  Turn,
  Verdict,
} from '../../shared/types';
import { SLAP_COST_SAMOSAS } from '../../shared/types';
import { getSamosaAwardForReaction } from '../../shared/mockJudge';
import { DEFAULT_P1_AVATAR, DEFAULT_P2_AVATAR } from '../../shared/avatars';
import {
  buildJudgeCourtOpenLine,
  buildJudgeVerdictSpeechLine,
  DEFAULT_JUDGE_ID,
} from '../../shared/judges';
import { getCopy, type ScriptMode } from './lib/copy';
import { warmBackendConnection } from './lib/apiConfig';
import { requestJudgeRoast, requestJudgeVerdict } from './lib/judgeClient';
import { buildTurnVoiceSpeech } from './lib/turnSpeech';
import { logJudgeTiming } from './lib/performance';
import {
  auditMemeAssets,
  duckMemeAudio,
  JUDGE_INTRO_CLIP,
  playMemeAudio,
  preloadMemeAssets,
  stopMemeAudio,
  type MemeAvailabilityReport,
} from './lib/memeMap';

const EMPTY_SAMOSAS: Record<PlayerSlot, number> = { player1: 0, player2: 0 };
const MAX_DEBATE_TURNS = 8;
const SLAP_SFX_PATH = '/memes/random/capcut-explosion-sound.mp3';
import {
  generateJoinCode,
  isRealtimeConfigured,
  isValidJoinCode,
  joinRoomChannel,
  normalizeJoinCode,
  type PresenceParticipant,
  type RealtimeChannelStatus,
  type RoomChannelHandle,
} from './lib/realtime';
import {
  isSpeechSynthesisSupported,
  prefetchJudgeVoice,
  speakJudgeVoice,
  stopJudgeVoice,
  unlockJudgeAudio,
} from './lib/speech';
import { SetupScreen, type SetupViewMode } from './components/SetupScreen';
import { ModeSelectScreen } from './components/ModeSelectScreen';
import { CourtLoadingScreen } from './components/CourtLoadingScreen';
import { Courtroom } from './components/Courtroom';
import { VerdictCard } from './components/VerdictCard';
import { LandingPage } from './components/landing/LandingPage';

type EntryView = 'landing' | 'mode' | 'pass_play' | 'host_lobby' | 'join_code' | 'guest_lobby';

interface PreparingCourtState {
  judgeId: JudgePersonaId;
  statusDetail: string;
  errorMessage: string | null;
  retryPayload?: {
    player1Name: string;
    player2Name: string;
    player1Avatar: PlayerAvatarId;
    player2Avatar: PlayerAvatarId;
    caseText: string;
    judgeId: JudgePersonaId;
    mode: 'local' | 'online';
  };
}

function makeLocalId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function getInitialRoomCodeFromUrl(): string {
  if (typeof window === 'undefined') return '';
  const param = new URLSearchParams(window.location.search).get('room');
  return param ? normalizeJoinCode(param) : '';
}

function buildCourtOpenSpeech(targetRoom: Room, mode: ScriptMode): string {
  return buildJudgeCourtOpenLine(
    targetRoom.judgeId,
    targetRoom.player1Name,
    targetRoom.player2Name,
    mode,
  );
}

function buildVerdictVoiceSpeech(
  targetVerdict: Verdict,
  targetRoom: Room,
  mode: ScriptMode,
): string {
  const winnerName =
    targetVerdict.winner === 'player1' ? targetRoom.player1Name : targetRoom.player2Name;
  const loserName =
    targetVerdict.winner === 'player1' ? targetRoom.player2Name : targetRoom.player1Name;
  return buildJudgeVerdictSpeechLine(
    targetRoom.judgeId,
    winnerName,
    loserName,
    targetVerdict.ruling,
    targetVerdict.punishment,
    mode,
  );
}

export default function App() {
  const initialJoinCode = getInitialRoomCodeFromUrl();
  const [entryView, setEntryView] = useState<EntryView>(
    () => (isValidJoinCode(initialJoinCode) ? 'join_code' : 'landing')
  );
  const [prefilledCaseText, setPrefilledCaseText] = useState<string | null>(null);
  const [preparingCourt, setPreparingCourt] = useState<PreparingCourtState | null>(null);

  const [scriptMode, setScriptMode] = useState<ScriptMode>('roman');
  const [room, setRoom] = useState<Room | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [samosas, setSamosas] = useState<Record<PlayerSlot, number>>(() => ({
    ...EMPTY_SAMOSAS,
  }));
  const [lastSamosaAward, setLastSamosaAward] = useState<{
    player: PlayerSlot;
    amount: SamosaAward;
    at: string;
  } | null>(null);
  const [slapAlert, setSlapAlert] = useState<SlapEventPayload | null>(null);

  const [sessionMode, setSessionMode] = useState<'local' | 'online'>('local');
  const [localSlot, setLocalSlot] = useState<PlayerSlot | null>(null);
  const [createdLobby, setCreatedLobby] = useState<RoomLobbyInfo | null>(null);
  const [waitingLobbyInfo, setWaitingLobbyInfo] = useState<RoomLobbyInfo | null>(null);
  const [waitingForCode, setWaitingForCode] = useState<string | null>(null);
  const [guestProfile, setGuestProfile] = useState<{
    displayName?: string;
    avatarId?: PlayerAvatarId;
  } | null>(null);
  const [hostProfile, setHostProfile] = useState<{
    displayName?: string;
    avatarId?: PlayerAvatarId;
  } | null>(null);
  const [participants, setParticipants] = useState<PresenceParticipant[]>([]);
  const [realtimeStatus, setRealtimeStatus] = useState<RealtimeChannelStatus>('disabled');
  const [realtimeError, setRealtimeError] = useState<string | null>(null);

  const [isBuffering, setIsBuffering] = useState(false);
  const [isJudgeSpeaking, setIsJudgeSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [activeReaction, setActiveReaction] = useState<ReactionKey>('court_open');
  const [reactionTriggerId, setReactionTriggerId] = useState(0);
  const [deferMemeTriggerId, setDeferMemeTriggerId] = useState(0);
  const [memePlaySignal, setMemePlaySignal] = useState(0);
  const [deferVerdictMeme, setDeferVerdictMeme] = useState(false);
  const [verdictMemePlaySignal, setVerdictMemePlaySignal] = useState(0);
  const [activeJudgeLine, setActiveJudgeLine] = useState('');
  const [judgeSource, setJudgeSource] = useState<JudgeSource | null>(null);

  const [muted, setMuted] = useState(false);
  // Voice model enabled by default so Judge speaks roasts and cross-exam prompts aloud after meme clips end
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [assetReport, setAssetReport] = useState<MemeAvailabilityReport | null>(null);

  const lobbyRef = useRef<RoomLobbyInfo | null>(null);
  const roomRef = useRef<Room | null>(null);
  const turnsRef = useRef<Turn[]>([]);
  const verdictRef = useRef<Verdict | null>(null);
  const samosasRef = useRef<Record<PlayerSlot, number>>({ ...EMPTY_SAMOSAS });
  const handledSlapsRef = useRef<Set<string>>(new Set());
  const sessionModeRef = useRef<'local' | 'online'>(sessionMode);
  const localSlotRef = useRef<PlayerSlot | null>(localSlot);
  const scriptModeRef = useRef<ScriptMode>(scriptMode);
  const isBufferingRef = useRef(isBuffering);
  const channelRef = useRef<RoomChannelHandle | null>(null);
  const channelSubscribedRef = useRef(false);
  const pendingEventsRef = useRef<RealtimeEvent[]>([]);
  const pendingSpeechRef = useRef<{ triggerId: number; text: string } | null>(null);
  const pendingVerdictSpeechRef = useRef<string | null>(null);
  const speechSeqRef = useRef(0);
  const launchSeqRef = useRef(0);
  const reactionTriggerIdRef = useRef(reactionTriggerId);
  const ttsEnabledRef = useRef(ttsEnabled);
  const mutedRef = useRef(muted);

  lobbyRef.current = createdLobby;
  roomRef.current = room;
  turnsRef.current = turns;
  verdictRef.current = verdict;
  samosasRef.current = samosas;
  sessionModeRef.current = sessionMode;
  localSlotRef.current = localSlot;
  scriptModeRef.current = scriptMode;
  isBufferingRef.current = isBuffering;
  reactionTriggerIdRef.current = reactionTriggerId;
  ttsEnabledRef.current = ttsEnabled;
  mutedRef.current = muted;

  const copy = getCopy(scriptMode);
  const ttsSupported = isSpeechSynthesisSupported();
  const realtimeAvailable = isRealtimeConfigured();

  const handleOpenModeSelect = (prefill?: string) => {
    setPrefilledCaseText(prefill ?? null);
    setEntryView('mode');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenJoinFlow = () => {
    setPrefilledCaseText(null);
    setEntryView('join_code');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const teardownChannel = () => {
    channelSubscribedRef.current = false;
    pendingEventsRef.current = [];
    if (channelRef.current) {
      void channelRef.current.leave();
      channelRef.current = null;
    }
    setParticipants([]);
    setRealtimeStatus('disabled');
    setRealtimeError(null);
  };

  useEffect(() => {
    const handleFirstGesture = () => {
      unlockJudgeAudio();
    };
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    warmBackendConnection();
    void auditMemeAssets().then((report) => {
      if (!cancelled) {
        setAssetReport(report);
      }
    });
    preloadMemeAssets([
      'court_open',
      'judge_buffering',
      'valid_point',
      'weak_excuse',
      'poor_me',
      'contradiction',
      'verdict_win',
      'verdict_lose',
    ]);
    return () => {
      cancelled = true;
      speechSeqRef.current += 1;
      stopMemeAudio();
      stopJudgeVoice();
      teardownChannel();
    };
  }, []);

  const triggerReaction = (key: ReactionKey, line = '', speechAfterMeme = '') => {
    const nextTriggerId = reactionTriggerIdRef.current + 1;
    reactionTriggerIdRef.current = nextTriggerId;
    speechSeqRef.current += 1;

    stopJudgeVoice();
    setIsJudgeSpeaking(false);

    const cleanSpeech = speechAfterMeme.trim();
    const shouldSpeakDirectly =
      Boolean(cleanSpeech) && ttsEnabledRef.current && !mutedRef.current;

    if (shouldSpeakDirectly) {
      // Speak directly after each bayaan (kbc-question.mp3 -> judge voice -> meme punchline).
      pendingSpeechRef.current = null;
      setDeferMemeTriggerId(nextTriggerId);
      setActiveReaction(key);
      setActiveJudgeLine(line);
      setReactionTriggerId(nextTriggerId);
      speakCourtText(cleanSpeech, () => {
        setMemePlaySignal((prev) => prev + 1);
      });
      return;
    }

    pendingSpeechRef.current = null;
    setDeferMemeTriggerId(0);
    setActiveReaction(key);
    setActiveJudgeLine(line);
    setReactionTriggerId(nextTriggerId);
  };

  const speakCourtText = (text: string, onAfterSpeech?: () => void) => {
    const cleanText = text.trim();
    if (!cleanText || mutedRef.current || !ttsEnabledRef.current) return;

    const seq = speechSeqRef.current + 1;
    speechSeqRef.current = seq;
    stopMemeAudio();
    stopJudgeVoice();
    setIsJudgeSpeaking(false);

    // Kick off neural synthesis immediately so it finishes during the kbc-question.mp3 intro sting.
    prefetchJudgeVoice(cleanText, {
      enabled: ttsEnabledRef.current,
      muted: mutedRef.current,
      judgeId: roomRef.current?.judgeId ?? DEFAULT_JUDGE_ID,
      scriptMode: scriptModeRef.current,
      protectedWords: [roomRef.current?.player1Name, roomRef.current?.player2Name].filter(
        (name): name is string => Boolean(name),
      ),
    });

    const startJudgeVoice = () => {
      if (speechSeqRef.current !== seq || mutedRef.current || !ttsEnabledRef.current) return;
      let speechStarted = false;
      const requestedAt = performance.now();
      speakJudgeVoice(cleanText, {
        enabled: ttsEnabledRef.current,
        muted: mutedRef.current,
        judgeId: roomRef.current?.judgeId ?? DEFAULT_JUDGE_ID,
        scriptMode: scriptModeRef.current,
        protectedWords: [roomRef.current?.player1Name, roomRef.current?.player2Name].filter(
          (name): name is string => Boolean(name),
        ),
        onStart: () => {
          speechStarted = true;
          logJudgeTiming('tts-start', performance.now() - requestedAt);
          duckMemeAudio();
          setIsJudgeSpeaking(true);
        },
        onEnd: () => {
          if (speechStarted) stopMemeAudio();
          setIsJudgeSpeaking(false);
          if (speechSeqRef.current === seq && !mutedRef.current) {
            onAfterSpeech?.();
          }
        },
      });
    };

    // Always play kbc-question.mp3 right before Judge Kalesh speaks
    playMemeAudio(
      JUDGE_INTRO_CLIP.path,
      JUDGE_INTRO_CLIP.volume,
      mutedRef.current,
      undefined,
      startJudgeVoice,
      JUDGE_INTRO_CLIP.maxDurationMs,
    );
  };

  const handleTurnSpeechReady = (endedTriggerId: number) => {
    const pending = pendingSpeechRef.current;
    if (!pending || pending.triggerId !== endedTriggerId) return;
    pendingSpeechRef.current = null;
    speakCourtText(pending.text);
  };

  const handleVerdictSpeechReady = () => {
    const text = pendingVerdictSpeechRef.current;
    if (!text) return;
    pendingVerdictSpeechRef.current = null;
    speakCourtText(text);
  };

  const resetLocalState = () => {
    launchSeqRef.current += 1;
    speechSeqRef.current += 1;
    pendingSpeechRef.current = null;
    pendingVerdictSpeechRef.current = null;
    stopMemeAudio();
    stopJudgeVoice();
    setIsJudgeSpeaking(false);
    setPreparingCourt(null);
    setCreatedLobby(null);
    setWaitingLobbyInfo(null);
    setGuestProfile(null);
    setHostProfile(null);
    setRoom(null);
    setTurns([]);
    setVerdict(null);
    samosasRef.current = { ...EMPTY_SAMOSAS };
    handledSlapsRef.current.clear();
    setSamosas({ ...EMPTY_SAMOSAS });
    setLastSamosaAward(null);
    setSlapAlert(null);
    setWaitingForCode(null);
    setIsBuffering(false);
    setIsListening(false);
    setJudgeSource(null);
    setActiveJudgeLine('');
  };

  const executeHostVerdict = async () => {
    const currentRoom = roomRef.current;
    const currentTurns = turnsRef.current;
    if (!currentRoom || isBufferingRef.current || currentTurns.length < 2) return;

    setIsBuffering(true);
    triggerReaction('judge_buffering', getCopy(scriptModeRef.current).court.judgeBuffering);

    const requestStartedAt = performance.now();
    const { data, usedFallback } = await requestJudgeVerdict(
      {
        caseText: currentRoom.caseText,
        playerNames: {
          player1: currentRoom.player1Name,
          player2: currentRoom.player2Name,
        },
        turns: currentTurns,
        judgeId: currentRoom.judgeId,
      },
      scriptModeRef.current
    );
    logJudgeTiming(
      'verdict-api',
      performance.now() - requestStartedAt,
      usedFallback ? 'mock fallback' : 'live provider',
    );

    const finalVerdict: Verdict = {
      roomId: currentRoom.id,
      winner: data.winner,
      ruling: data.ruling,
      punishment: data.punishment,
      roasts: data.roasts,
      reactionKey: data.reactionKey,
      createdAt: new Date().toISOString(),
    };

    const verdictSpeech = buildVerdictVoiceSpeech(
      finalVerdict,
      currentRoom,
      scriptModeRef.current,
    );
    const shouldSpeakVerdictDirectly = ttsEnabledRef.current && !mutedRef.current;
    verdictRef.current = finalVerdict;
    const verdictSource: JudgeSource = usedFallback ? 'fallback' : 'live';
    setJudgeSource(verdictSource);
    finalVerdict.judgeSource = verdictSource;
    setVerdict(finalVerdict);
    setDeferVerdictMeme(shouldSpeakVerdictDirectly);
    setRoom((prev) => (prev ? { ...prev, status: 'verdict' } : prev));
    setIsBuffering(false);

    if (shouldSpeakVerdictDirectly) {
      pendingVerdictSpeechRef.current = null;
      speakCourtText(verdictSpeech, () => {
        setVerdictMemePlaySignal((prev) => prev + 1);
      });
    } else {
      pendingVerdictSpeechRef.current = verdictSpeech;
    }

    if (sessionModeRef.current === 'online' && channelRef.current) {
      void channelRef.current.broadcast({ type: 'VERDICT_READY', payload: finalVerdict });
    }
  };

  const handleRealtimeEvent = (event: RealtimeEvent) => {
    if (event.type === 'ROOM_CREATED') {
      setWaitingLobbyInfo(event.payload);
      return;
    }

    if (event.type === 'PARTICIPANT_UPDATED') {
      if (event.payload.playerSlot === 'player2') {
        setGuestProfile({
          displayName: event.payload.displayName,
          avatarId: event.payload.avatarId,
        });
      } else if (event.payload.playerSlot === 'player1') {
        setHostProfile({
          displayName: event.payload.displayName,
          avatarId: event.payload.avatarId,
        });
      }
      return;
    }

    if (event.type === 'CASE_OPENED') {
      const incomingRoom = event.payload;
      const isNewSession = roomRef.current?.id !== incomingRoom.id;
      setWaitingForCode(null);
      setWaitingLobbyInfo(null);
      if (isNewSession) {
        const launchId = launchSeqRef.current + 1;
        launchSeqRef.current = launchId;
        turnsRef.current = [];
        verdictRef.current = null;
        samosasRef.current = { ...EMPTY_SAMOSAS };
        handledSlapsRef.current.clear();
        setTurns([]);
        setVerdict(null);
        setSamosas({ ...EMPTY_SAMOSAS });
        setLastSamosaAward(null);
        setSlapAlert(null);
        setIsBuffering(false);
        setIsListening(false);
        setJudgeSource(null);

        const openSpeech = buildCourtOpenSpeech(incomingRoom, scriptModeRef.current);
        const judgeId = incomingRoom.judgeId ?? DEFAULT_JUDGE_ID;
        setPreparingCourt({
          judgeId,
          statusDetail: 'Opening synchronized courtroom...',
          errorMessage: null,
        });
        void Promise.race([
          prefetchJudgeVoice(openSpeech, {
            enabled: ttsEnabledRef.current,
            muted: mutedRef.current,
            judgeId,
            scriptMode: scriptModeRef.current,
            protectedWords: [incomingRoom.player1Name, incomingRoom.player2Name],
          }),
          new Promise<void>((resolve) => window.setTimeout(resolve, 1200)),
        ]).finally(() => {
          if (launchSeqRef.current !== launchId) return;
          roomRef.current = incomingRoom;
          setRoom(incomingRoom);
          setPreparingCourt(null);
          triggerReaction('court_open', '', openSpeech);
        });
      } else {
        roomRef.current = incomingRoom;
        setRoom(incomingRoom);
      }
      return;
    }

    if (event.type === 'TURN_SUBMITTED') {
      const incomingTurn = event.payload;
      setJudgeSource(incomingTurn.judgeSource ?? null);
      const alreadyExists = turnsRef.current.some(
        (t) => t.player === incomingTurn.player && t.submittedAt === incomingTurn.submittedAt
      );
      if (alreadyExists) return;

      const updatedTurns = [...turnsRef.current, incomingTurn];
      turnsRef.current = updatedTurns;
      setTurns(updatedTurns);
      setIsBuffering(false);

      const award: SamosaAward =
        incomingTurn.samosaAward ??
        getSamosaAwardForReaction(incomingTurn.reactionKey, incomingTurn.transcript);
      const nextSamosas = {
        ...samosasRef.current,
        [incomingTurn.player]: samosasRef.current[incomingTurn.player] + award,
      };
      samosasRef.current = nextSamosas;
      setSamosas(nextSamosas);
      setLastSamosaAward({
        player: incomingTurn.player,
        amount: award,
        at: incomingTurn.submittedAt,
      });
      setSlapAlert(null);

      const nextSlot: PlayerSlot = incomingTurn.player === 'player1' ? 'player2' : 'player1';
      setRoom((prev) => {
        if (!prev) return prev;
        const nextRoom: Room = {
          ...prev,
          status: nextSlot === 'player1' ? 'p1_turn' : 'p2_turn',
          currentTurn: nextSlot,
        };
        roomRef.current = nextRoom;
        return nextRoom;
      });

      if (roomRef.current) {
        const speech = buildTurnVoiceSpeech(
          incomingTurn,
          {
            player1: roomRef.current.player1Name,
            player2: roomRef.current.player2Name,
          },
          scriptModeRef.current,
          roomRef.current.judgeId,
        );
        triggerReaction(
          incomingTurn.reactionKey,
          incomingTurn.judgeLine || '',
          speech,
        );
      }
      return;
    }

    if (event.type === 'PLAYER_SLAPPED') {
      const slap = event.payload;
      if (handledSlapsRef.current.has(slap.slappedAt)) return;
      handledSlapsRef.current.add(slap.slappedAt);

      const nextSamosas = {
        ...samosasRef.current,
        [slap.attacker]: Math.max(0, samosasRef.current[slap.attacker] - SLAP_COST_SAMOSAS),
      };
      samosasRef.current = nextSamosas;
      setSamosas(nextSamosas);
      setSlapAlert(slap);
      setIsBuffering(false);
      setRoom((prev) => {
        if (!prev) return prev;
        const nextRoom: Room = {
          ...prev,
          status: slap.attacker === 'player1' ? 'p1_turn' : 'p2_turn',
          currentTurn: slap.attacker,
        };
        roomRef.current = nextRoom;
        return nextRoom;
      });
      playMemeAudio(SLAP_SFX_PATH, 0.85, mutedRef.current, undefined, undefined, 2600);
      return;
    }

    if (event.type === 'VERDICT_REQUESTED') {
      if (localSlotRef.current === 'player1') {
        void executeHostVerdict();
      } else {
        setIsBuffering(true);
        triggerReaction('judge_buffering', getCopy(scriptModeRef.current).court.judgeBuffering);
      }
      return;
    }

    if (event.type === 'VERDICT_READY') {
      const incomingVerdict = event.payload;
      setJudgeSource(incomingVerdict.judgeSource ?? null);
      const shouldSpeakVerdictDirectly =
        Boolean(roomRef.current) && ttsEnabledRef.current && !mutedRef.current;
      verdictRef.current = incomingVerdict;
      setVerdict(incomingVerdict);
      setDeferVerdictMeme(shouldSpeakVerdictDirectly);
      setRoom((prev) => (prev ? { ...prev, status: 'verdict' } : prev));
      setIsBuffering(false);

      if (roomRef.current) {
        const verdictSpeech = buildVerdictVoiceSpeech(
          incomingVerdict,
          roomRef.current,
          scriptModeRef.current,
        );
        if (shouldSpeakVerdictDirectly) {
          pendingVerdictSpeechRef.current = null;
          speakCourtText(verdictSpeech, () => {
            setVerdictMemePlaySignal((prev) => prev + 1);
          });
        } else {
          pendingVerdictSpeechRef.current = verdictSpeech;
        }
      }
      return;
    }

    if (event.type === 'GAME_RESET') {
      teardownChannel();
      setSessionMode('local');
      setLocalSlot(null);
      resetLocalState();
      setEntryView('mode');
    }
  };

  const connectOnlineChannel = (
    joinCode: string,
    slot: PlayerSlot,
    displayName?: string,
    avatarId?: PlayerAvatarId,
  ): RoomChannelHandle => {
    teardownChannel();
    setRealtimeError(null);

    const handle = joinRoomChannel(joinCode, {
      playerSlot: slot,
      displayName,
      avatarId,
      getHostState:
        slot === 'player1'
          ? () => ({
            lobby: lobbyRef.current,
            room: roomRef.current,
            turns: turnsRef.current,
            verdict: verdictRef.current,
          })
          : undefined,
      onPresenceSync: (present) => {
        setParticipants(present);
      },
      onStatusChange: (status, err) => {
        channelSubscribedRef.current = status === 'subscribed';
        setRealtimeStatus(status);
        if (err?.message) {
          setRealtimeError(err.message);
        }
        if (status === 'subscribed') {
          setRealtimeError(null);
          const queued = pendingEventsRef.current;
          pendingEventsRef.current = [];
          for (const evt of queued) {
            void handle.broadcast(evt);
          }
        }
      },
      onEvent: handleRealtimeEvent,
    });

    channelRef.current = handle;
    return handle;
  };

  const publishEvent = (event: RealtimeEvent) => {
    if (!channelRef.current) return;
    if (channelSubscribedRef.current) {
      void channelRef.current.broadcast(event);
    } else {
      pendingEventsRef.current.push(event);
    }
  };

  const handleToggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      if (next) {
        speechSeqRef.current += 1;
        pendingSpeechRef.current = null;
        pendingVerdictSpeechRef.current = null;
        stopMemeAudio();
        stopJudgeVoice();
        setIsJudgeSpeaking(false);
      }
      return next;
    });
  };

  const handleToggleTts = () => {
    setTtsEnabled((prev) => {
      const next = !prev;
      if (!next) {
        speechSeqRef.current += 1;
        pendingSpeechRef.current = null;
        pendingVerdictSpeechRef.current = null;
        stopMemeAudio();
        stopJudgeVoice();
        setIsJudgeSpeaking(false);
      }
      return next;
    });
  };

  const handleCreateOnlineRoom = (
    roomTag: string,
    hostName?: string,
    hostAvatar?: PlayerAvatarId,
  ) => {
    if (!realtimeAvailable) return;
    const code = generateJoinCode();
    const cleanHostName = hostName?.trim() || 'Host';
    const lobby: RoomLobbyInfo = { joinCode: code, roomTag, hostName: cleanHostName };
    lobbyRef.current = lobby;
    setCreatedLobby(lobby);
    setEntryView('host_lobby');
    setSessionMode('online');
    setLocalSlot('player1');
    setHostProfile({ displayName: cleanHostName, avatarId: hostAvatar ?? DEFAULT_P1_AVATAR });
    setRoom(null);
    setTurns([]);
    setVerdict(null);
    samosasRef.current = { ...EMPTY_SAMOSAS };
    handledSlapsRef.current.clear();
    setSamosas({ ...EMPTY_SAMOSAS });
    setLastSamosaAward(null);
    setSlapAlert(null);
    pendingEventsRef.current = [{ type: 'ROOM_CREATED', payload: lobby }];
    connectOnlineChannel(code, 'player1', cleanHostName, hostAvatar ?? DEFAULT_P1_AVATAR);
  };

  const handleLeaveOnlineLobby = () => {
    if (channelRef.current && channelSubscribedRef.current) {
      void channelRef.current.broadcast({ type: 'GAME_RESET' });
    }
    teardownChannel();
    lobbyRef.current = null;
    setCreatedLobby(null);
    setGuestProfile(null);
    setHostProfile(null);
    setSessionMode('local');
    setLocalSlot(null);
  };

  const handleUpdateHostProfile = (profile: {
    displayName: string;
    avatarId: PlayerAvatarId;
  }) => {
    setHostProfile(profile);
    if (lobbyRef.current) {
      lobbyRef.current = { ...lobbyRef.current, hostName: profile.displayName };
    }
    publishEvent({
      type: 'PARTICIPANT_UPDATED',
      payload: {
        playerSlot: 'player1',
        displayName: profile.displayName,
        avatarId: profile.avatarId,
      },
    });
    if (channelRef.current) {
      void channelRef.current.trackPresence({
        presenceKey: `host-${createdLobby?.joinCode ?? 'local'}`,
        playerSlot: 'player1',
        displayName: profile.displayName,
        avatarId: profile.avatarId,
      });
    }
  };

  const handleUpdateGuestProfile = (profile: {
    displayName: string;
    avatarId: PlayerAvatarId;
  }) => {
    publishEvent({
      type: 'PARTICIPANT_UPDATED',
      payload: {
        playerSlot: 'player2',
        displayName: profile.displayName,
        avatarId: profile.avatarId,
      },
    });
    if (channelRef.current) {
      void channelRef.current.trackPresence({
        presenceKey: `guest-${waitingForCode ?? 'local'}`,
        playerSlot: 'player2',
        displayName: profile.displayName,
        avatarId: profile.avatarId,
      });
    }
  };

  const handleStartCourt = async (data: {
    player1Name: string;
    player2Name: string;
    player1Avatar: PlayerAvatarId;
    player2Avatar: PlayerAvatarId;
    caseText: string;
    judgeId: JudgePersonaId;
    mode: 'local' | 'online';
  }) => {
    unlockJudgeAudio();
    const launchId = launchSeqRef.current + 1;
    launchSeqRef.current = launchId;
    const useOnline = data.mode === 'online' && realtimeAvailable;
    const joinCode = createdLobby?.joinCode || generateJoinCode();
    const newRoom: Room = {
      id: makeLocalId('room'),
      joinCode,
      roomTag: createdLobby?.roomTag,
      judgeId: data.judgeId,
      status: 'p1_turn',
      player1Name: data.player1Name,
      player2Name: data.player2Name,
      player1Avatar: data.player1Avatar ?? DEFAULT_P1_AVATAR,
      player2Avatar: data.player2Avatar ?? DEFAULT_P2_AVATAR,
      currentTurn: 'player1',
      caseText: data.caseText,
      createdAt: new Date().toISOString(),
    };

    const openSpeech = buildCourtOpenSpeech(newRoom, scriptMode);

    setPreparingCourt({
      judgeId: data.judgeId,
      statusDetail: useOnline
        ? 'Connecting courtroom channel and preparing Judge voice...'
        : 'Preparing Judge voice and courtroom audio...',
      errorMessage: null,
      retryPayload: data,
    });

    const voiceWarmPromise = prefetchJudgeVoice(openSpeech, {
      enabled: ttsEnabledRef.current,
      muted: mutedRef.current,
      judgeId: data.judgeId,
      scriptMode,
      protectedWords: [data.player1Name, data.player2Name],
    });

    if (useOnline) {
      setSessionMode('online');
      setLocalSlot('player1');
      if (!channelRef.current) {
        pendingEventsRef.current = [{ type: 'CASE_OPENED', payload: newRoom }];
        connectOnlineChannel(newRoom.joinCode, 'player1', newRoom.player1Name);
      }

      // Wait for real channel subscription before entering courtroom
      const deadline = Date.now() + 7500;
      while (!channelSubscribedRef.current && Date.now() < deadline) {
        if (launchSeqRef.current !== launchId) return;
        await new Promise((resolve) => window.setTimeout(resolve, 120));
      }

      if (launchSeqRef.current !== launchId) return;

      if (!channelSubscribedRef.current) {
        setPreparingCourt({
          judgeId: data.judgeId,
          statusDetail: '',
          errorMessage:
            'Could not sync the online courtroom channel in time. Check your connection and try again.',
          retryPayload: data,
        });
        return;
      }

      publishEvent({ type: 'CASE_OPENED', payload: newRoom });
      await Promise.race([
        voiceWarmPromise,
        new Promise<void>((resolve) => window.setTimeout(resolve, 1200)),
      ]);
    } else {
      teardownChannel();
      setCreatedLobby(null);
      setSessionMode('local');
      setLocalSlot(null);
      await Promise.race([
        voiceWarmPromise,
        new Promise<void>((resolve) => window.setTimeout(resolve, 1400)),
      ]);
    }

    if (launchSeqRef.current !== launchId) return;

    roomRef.current = newRoom;
    turnsRef.current = [];
    verdictRef.current = null;
    samosasRef.current = { ...EMPTY_SAMOSAS };
    handledSlapsRef.current.clear();
    setTurns([]);
    setVerdict(null);
    setSamosas({ ...EMPTY_SAMOSAS });
    setLastSamosaAward(null);
    setSlapAlert(null);
    setWaitingForCode(null);
    setWaitingLobbyInfo(null);
    setIsBuffering(false);
    setIsListening(false);
    setJudgeSource(null);
    setPreparingCourt(null);
    setRoom(newRoom);
    triggerReaction('court_open', '', openSpeech);
  };

  const handleJoinOnlineRoom = (joinCode: string, guestName?: string) => {
    if (!realtimeAvailable) return;
    const clean = normalizeJoinCode(joinCode);
    setEntryView('guest_lobby');
    setSessionMode('online');
    setLocalSlot('player2');
    setCreatedLobby(null);
    setWaitingLobbyInfo(null);
    setGuestProfile(null);
    setHostProfile(null);
    setRoom(null);
    setTurns([]);
    setVerdict(null);
    samosasRef.current = { ...EMPTY_SAMOSAS };
    handledSlapsRef.current.clear();
    setSamosas({ ...EMPTY_SAMOSAS });
    setLastSamosaAward(null);
    setSlapAlert(null);
    setWaitingForCode(clean);
    connectOnlineChannel(clean, 'player2', guestName?.trim() || undefined);
  };

  const handleCancelJoin = () => {
    teardownChannel();
    setSessionMode('local');
    setLocalSlot(null);
    resetLocalState();
    setEntryView('join_code');
  };

  const handleSubmitTurn = async (
    transcript: string,
    voiceInput = false,
    voiceAlternatives: string[] = [],
  ) => {
    if (!room || isBuffering) return;
    unlockJudgeAudio();
    const speaker: PlayerSlot = room.currentTurn;
    if (sessionMode === 'online' && localSlot !== speaker) return;

    setIsBuffering(true);
    triggerReaction('judge_buffering', copy.court.judgeBuffering);

    const requestStartedAt = performance.now();
    const { data, usedFallback } = await requestJudgeRoast(
      {
        caseText: room.caseText,
        playerNames: {
          player1: room.player1Name,
          player2: room.player2Name,
        },
        speaker,
        transcript,
        voiceInput,
        ...(voiceInput && voiceAlternatives.length > 0 ? { voiceAlternatives } : {}),
        priorTurns: turns,
        judgeId: room.judgeId,
      },
      scriptMode
    );
    logJudgeTiming(
      'roast-api',
      performance.now() - requestStartedAt,
      usedFallback ? 'mock fallback' : 'live provider',
    );

    const award: SamosaAward =
      data.samosaAward ?? getSamosaAwardForReaction(data.reactionKey, transcript);
    const newTurn: Turn = {
      roomId: room.id,
      player: speaker,
      transcript: voiceInput ? data.normalizedTranscript?.trim() || transcript : transcript,
      submittedAt: new Date().toISOString(),
      judgeRoasts: data.roasts,
      judgeLine: data.judgeLine,
      handoffPrompt: data.handoffPrompt,
      reactionKey: data.reactionKey,
      samosaAward: award,
      judgeSource: usedFallback ? 'fallback' : 'live',
    };

    const updatedTurns = [...turns, newTurn];
    const nextSlot: PlayerSlot = speaker === 'player1' ? 'player2' : 'player1';
    const nextSamosas = {
      ...samosasRef.current,
      [speaker]: samosasRef.current[speaker] + award,
    };

    turnsRef.current = updatedTurns;
    samosasRef.current = nextSamosas;
    setTurns(updatedTurns);
    setSamosas(nextSamosas);
    setLastSamosaAward({ player: speaker, amount: award, at: newTurn.submittedAt });
    setSlapAlert(null);
    setJudgeSource(usedFallback ? 'fallback' : 'live');
    setIsBuffering(false);
    setRoom((prev) => {
      if (!prev) return prev;
      const nextRoom: Room = {
        ...prev,
        status: nextSlot === 'player1' ? 'p1_turn' : 'p2_turn',
        currentTurn: nextSlot,
      };
      roomRef.current = nextRoom;
      return nextRoom;
    });

    if (sessionMode === 'online' && channelRef.current) {
      void channelRef.current.broadcast({ type: 'TURN_SUBMITTED', payload: newTurn });
    }

    const speech = buildTurnVoiceSpeech(
      newTurn,
      { player1: room.player1Name, player2: room.player2Name },
      scriptMode,
      room.judgeId,
    );
    triggerReaction(data.reactionKey, data.judgeLine, speech);
  };

  const handleSlapOpponent = (attacker: PlayerSlot) => {
    const currentRoom = roomRef.current;
    if (!currentRoom || isBufferingRef.current || turnsRef.current.length >= MAX_DEBATE_TURNS) {
      return;
    }
    if (sessionModeRef.current === 'online' && localSlotRef.current !== attacker) return;
    if (samosasRef.current[attacker] < SLAP_COST_SAMOSAS) return;
    if (currentRoom.currentTurn === attacker) return;

    unlockJudgeAudio();
    const victim: PlayerSlot = attacker === 'player1' ? 'player2' : 'player1';
    const slapPayload: SlapEventPayload = {
      attacker,
      victim,
      slappedAt: new Date().toISOString(),
    };
    handledSlapsRef.current.add(slapPayload.slappedAt);

    const nextSamosas = {
      ...samosasRef.current,
      [attacker]: Math.max(0, samosasRef.current[attacker] - SLAP_COST_SAMOSAS),
    };
    samosasRef.current = nextSamosas;
    setSamosas(nextSamosas);
    setSlapAlert(slapPayload);

    setRoom((prev) => {
      if (!prev) return prev;
      const nextRoom: Room = {
        ...prev,
        status: attacker === 'player1' ? 'p1_turn' : 'p2_turn',
        currentTurn: attacker,
      };
      roomRef.current = nextRoom;
      return nextRoom;
    });

    playMemeAudio(SLAP_SFX_PATH, 0.85, mutedRef.current, undefined, undefined, 2600);

    if (sessionModeRef.current === 'online' && channelRef.current) {
      void channelRef.current.broadcast({ type: 'PLAYER_SLAPPED', payload: slapPayload });
    }
  };

  const handleReplayTurnSpeech = () => {
    if (!room || isBuffering || muted || !ttsEnabled) return;
    unlockJudgeAudio();
    const latest = turns[turns.length - 1];
    const speech = latest
      ? buildTurnVoiceSpeech(
          latest,
          { player1: room.player1Name, player2: room.player2Name },
          scriptMode,
          room.judgeId,
        )
      : buildCourtOpenSpeech(room, scriptMode);
    if (speech.trim()) {
      speakCourtText(speech);
    }
  };

  const handleReplayVerdictSpeech = () => {
    if (!room || !verdict || muted || !ttsEnabled) return;
    unlockJudgeAudio();
    const speech = buildVerdictVoiceSpeech(verdict, room, scriptMode);
    if (speech.trim()) {
      speakCourtText(speech);
    }
  };

  const handleRequestVerdict = async () => {
    if (!room || isBuffering || turns.length < 2) return;
    unlockJudgeAudio();

    if (sessionMode === 'online' && localSlot === 'player2') {
      setIsBuffering(true);
      triggerReaction('judge_buffering', copy.court.judgeBuffering);
      publishEvent({ type: 'VERDICT_REQUESTED', payload: { requestedBy: 'player2' } });
      return;
    }

    await executeHostVerdict();
  };

  const handleReplaySameCase = () => {
    if (!room) return;
    if (sessionMode === 'online' && localSlot !== 'player1') return;

    speechSeqRef.current += 1;
    stopMemeAudio();
    stopJudgeVoice();
    setIsJudgeSpeaking(false);
    pendingVerdictSpeechRef.current = null;
    turnsRef.current = [];
    verdictRef.current = null;
    samosasRef.current = { ...EMPTY_SAMOSAS };
    handledSlapsRef.current.clear();
    setTurns([]);
    setVerdict(null);
    setSamosas({ ...EMPTY_SAMOSAS });
    setLastSamosaAward(null);
    setSlapAlert(null);
    setIsBuffering(false);
    setIsListening(false);
    setJudgeSource(null);
    const replayedRoom: Room = {
      ...room,
      id: makeLocalId('room'),
      status: 'p1_turn',
      currentTurn: 'player1',
      createdAt: new Date().toISOString(),
    };
    roomRef.current = replayedRoom;
    setRoom(replayedRoom);
    triggerReaction('court_open', '', buildCourtOpenSpeech(replayedRoom, scriptMode));

    if (sessionMode === 'online' && channelRef.current) {
      void channelRef.current.broadcast({ type: 'CASE_OPENED', payload: replayedRoom });
    }
  };

  const handleResetToSetup = () => {
    if (sessionMode === 'online' && localSlot === 'player1' && channelRef.current) {
      void channelRef.current.broadcast({ type: 'GAME_RESET' });
    }
    teardownChannel();
    setSessionMode('local');
    setLocalSlot(null);
    resetLocalState();
    setEntryView('mode');
  };

  const partnerParticipant = participants.find(
    (p) => p.playerSlot && p.playerSlot !== localSlot
  );
  const partnerConnected = sessionMode === 'online' && Boolean(partnerParticipant);

  const currentStatus = room?.status ?? 'setup';

  if (entryView === 'landing' && currentStatus === 'setup' && !createdLobby && !waitingForCode && !preparingCourt) {
    return (
      <LandingPage
        onStartCase={(prefill) => handleOpenModeSelect(prefill)}
        onJoinCase={handleOpenJoinFlow}
      />
    );
  }

  const activeSetupViewMode: SetupViewMode = createdLobby
    ? 'host_lobby'
    : waitingForCode
      ? 'guest_lobby'
      : entryView === 'join_code' || entryView === 'host_lobby'
        ? entryView
        : 'pass_play';

  const resolvedPartnerName =
    localSlot === 'player2'
      ? hostProfile?.displayName ?? waitingLobbyInfo?.hostName ?? partnerParticipant?.displayName
      : guestProfile?.displayName ?? partnerParticipant?.displayName;

  const resolvedPartnerAvatar =
    localSlot === 'player2'
      ? hostProfile?.avatarId ?? partnerParticipant?.avatarId
      : guestProfile?.avatarId ?? partnerParticipant?.avatarId;

  if (!preparingCourt && currentStatus === 'setup' && entryView === 'mode' && !createdLobby && !waitingForCode) {
    return (
      <ModeSelectScreen
        prefilledCaseText={prefilledCaseText}
        realtimeAvailable={realtimeAvailable}
        scriptMode={scriptMode}
        onChangeScriptMode={setScriptMode}
        onSelectPassAndPlay={() => setEntryView('pass_play')}
        onSelectEnterCode={() => setEntryView('join_code')}
        onCreateOnlineRoom={() => setEntryView('host_lobby')}
        onBack={() => setEntryView('landing')}
      />
    );
  }

  return (
    <div className="landing-surface relative min-h-screen w-full overflow-x-hidden flex flex-col text-[#FAF4E8]">
      <CourtroomBackdrop subtle />
      {/* Top Warm Courtroom Header */}
      <header className="sticky top-0 z-40 w-full bg-[#120b0a]/95 border-b border-[#E8B84B]/20 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.4)]">
        <div className="w-full max-w-7xl mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {currentStatus === 'setup' && !createdLobby && !waitingForCode && !preparingCourt && (
              <button
                type="button"
                onClick={() => setEntryView('landing')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-[#1B120F] px-2.5 py-1.5 font-mono-label text-[11px] font-bold uppercase tracking-wider text-[#FAF4E8] hover:border-[#E8B84B] hover:text-[#FFD84D] transition cursor-pointer shrink-0"
                title="Back to landing page"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Home</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (currentStatus === 'setup' && !createdLobby && !waitingForCode && !preparingCourt) {
                  setEntryView('landing');
                } else {
                  handleResetToSetup();
                }
              }}
              className="inline-flex items-center gap-2.5 text-left group cursor-pointer min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D] rounded-md"
            >
              <CourtLogoMark className="w-9 h-9 shrink-0 transition-transform duration-200 group-hover:-rotate-6" />
              <span className="leading-none font-editorial font-bold uppercase tracking-tight">
                <span className="block text-[10px] text-[#FFD84D] tracking-[0.16em]">
                  {scriptMode === 'devanagari' ? 'अदालत' : 'COURT'}
                </span>
                <span className="block text-base sm:text-lg text-[#FAF4E8] -mt-0.5 truncate">
                  {scriptMode === 'devanagari' ? 'कलेश' : 'KALESH'}
                </span>
              </span>
              <span className="hidden md:inline-block ml-2 pl-3 border-l border-white/15 font-mono-label text-[11px] text-[#BFB0A6] truncate max-w-[260px]">
                {copy.tagline}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden lg:inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#1B120F] px-2.5 py-1 font-mono-label text-[10px] font-semibold uppercase tracking-wider text-[#BFB0A6]">
              <span className="w-2 h-2 rounded-full bg-[#E8B84B] animate-pulse" />
              <span>
                {preparingCourt
                  ? 'PREPARING BENCH'
                  : currentStatus === 'setup'
                    ? 'CASE SETUP'
                    : currentStatus === 'verdict'
                      ? 'CASE CLOSED'
                      : 'LIVE TRIAL'}
              </span>
            </span>

            {/* Roman Hinglish (default) / Devanagari Toggle */}
            <div className="inline-flex items-center rounded-lg border border-[#E8B84B]/35 bg-[#1B120F] p-0.5">
              <Languages className="w-3.5 h-3.5 text-[#E8B84B] mx-1.5 hidden sm:block" />
              <button
                type="button"
                onClick={() => setScriptMode('roman')}
                className={`min-h-[30px] px-2.5 rounded text-xs font-bold uppercase tracking-wide transition cursor-pointer ${
                  scriptMode === 'roman'
                    ? 'bg-[#E8B84B] text-[#140B09]'
                    : 'text-[#BFB0A6] hover:text-[#FAF4E8]'
                }`}
              >
                {copy.scriptToggleRoman}
              </button>
              <button
                type="button"
                onClick={() => setScriptMode('devanagari')}
                className={`min-h-[30px] px-2.5 rounded text-xs font-bold transition cursor-pointer ${
                  scriptMode === 'devanagari'
                    ? 'bg-[#E8B84B] text-[#140B09]'
                    : 'text-[#BFB0A6] hover:text-[#FAF4E8]'
                }`}
              >
                {copy.scriptToggleDevanagari}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 w-full px-3 sm:px-5 py-2.5 sm:py-3.5">
        {preparingCourt && (
          <CourtLoadingScreen
            judgeId={preparingCourt.judgeId}
            scriptMode={scriptMode}
            statusDetail={preparingCourt.statusDetail}
            errorMessage={preparingCourt.errorMessage}
            onRetry={
              preparingCourt.retryPayload
                ? () => void handleStartCourt(preparingCourt.retryPayload!)
                : undefined
            }
            onBack={() => {
              launchSeqRef.current += 1;
              setPreparingCourt(null);
            }}
          />
        )}

        {!preparingCourt && currentStatus === 'setup' && (entryView !== 'mode' || createdLobby || waitingForCode) && (
          <SetupScreen
            viewMode={activeSetupViewMode}
            scriptMode={scriptMode}
            copy={copy}
            realtimeAvailable={realtimeAvailable}
            realtimeStatus={realtimeStatus}
            realtimeError={realtimeError}
            initialJoinCode={initialJoinCode}
            initialCaseText={prefilledCaseText}
            createdLobby={createdLobby}
            partnerConnected={partnerConnected}
            partnerName={resolvedPartnerName}
            partnerAvatar={resolvedPartnerAvatar}
            waitingForCode={waitingForCode}
            waitingLobbyInfo={waitingLobbyInfo}
            onBackToModes={() => {
              if (createdLobby) handleLeaveOnlineLobby();
              if (waitingForCode) handleCancelJoin();
              setEntryView('mode');
            }}
            onSwitchToHostLobby={() => setEntryView('host_lobby')}
            onSwitchToPassPlay={() => setEntryView('pass_play')}
            onCreateOnlineRoom={handleCreateOnlineRoom}
            onLeaveOnlineLobby={handleLeaveOnlineLobby}
            onUpdateHostProfile={handleUpdateHostProfile}
            onUpdateGuestProfile={handleUpdateGuestProfile}
            onStart={(data) => void handleStartCourt(data)}
            onJoinOnlineRoom={handleJoinOnlineRoom}
            onCancelJoin={handleCancelJoin}
          />
        )}

        {!preparingCourt && (currentStatus === 'p1_turn' || currentStatus === 'p2_turn') && room && (
          <Courtroom
            room={room}
            turns={turns}
            isBuffering={isBuffering}
            isJudgeSpeaking={isJudgeSpeaking}
            isListening={isListening}
            activeReaction={activeReaction}
            reactionTriggerId={reactionTriggerId}
            activeJudgeLine={activeJudgeLine}
            judgeSource={judgeSource}
            muted={muted}
            ttsEnabled={ttsEnabled}
            ttsSupported={ttsSupported}
            scriptMode={scriptMode}
            copy={copy}
            assetReport={assetReport}
            sessionMode={sessionMode}
            localSlot={localSlot}
            partnerConnected={partnerConnected}
            deferMemeAutoPlay={deferMemeTriggerId === reactionTriggerId}
            memePlaySignal={memePlaySignal}
            samosas={samosas}
            lastSamosaAward={lastSamosaAward}
            slapAlert={slapAlert}
            onToggleMute={handleToggleMute}
            onToggleTts={handleToggleTts}
            onListeningChange={setIsListening}
            onSpeechReady={handleTurnSpeechReady}
            onReplayJudgeSpeech={handleReplayTurnSpeech}
            onSubmitTurn={(transcript, voiceInput, voiceAlternatives) =>
              void handleSubmitTurn(transcript, voiceInput, voiceAlternatives)
            }
            onSlapOpponent={handleSlapOpponent}
            onRequestVerdict={() => void handleRequestVerdict()}
            onReset={handleResetToSetup}
          />
        )}

        {currentStatus === 'verdict' && room && verdict && (
          <VerdictCard
            room={room}
            verdict={verdict}
            muted={muted}
            scriptMode={scriptMode}
            copy={copy}
            assetReport={assetReport}
            judgeSource={judgeSource}
            canReplay={sessionMode === 'local' || localSlot === 'player1'}
            sessionMode={sessionMode}
            localSlot={localSlot}
            deferMemeAutoPlay={deferVerdictMeme}
            memePlaySignal={verdictMemePlaySignal}
            samosas={samosas}
            isJudgeSpeaking={isJudgeSpeaking}
            onSpeechReady={handleVerdictSpeechReady}
            onReplayVerdictSpeech={handleReplayVerdictSpeech}
            onToggleMute={handleToggleMute}
            onReplaySameCase={handleReplaySameCase}
            onNewCase={handleResetToSetup}
          />
        )}
      </main>
    </div>
  );
}
