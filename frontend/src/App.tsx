import { useEffect, useRef, useState } from 'react';
import { Scale, Languages } from 'lucide-react';
import type {
  PlayerSlot,
  ReactionKey,
  RealtimeEvent,
  Room,
  RoomLobbyInfo,
  Turn,
  Verdict,
} from '../../shared/types';
import { getCopy, type ScriptMode } from './lib/copy';
import { requestJudgeRoast, requestJudgeVerdict } from './lib/judgeClient';
import {
  auditMemeAssets,
  preloadMemeAssets,
  stopMemeAudio,
  type MemeAvailabilityReport,
} from './lib/memeMap';
import {
  generateJoinCode,
  isRealtimeConfigured,
  joinRoomChannel,
  normalizeJoinCode,
  type PresenceParticipant,
  type RealtimeChannelStatus,
  type RoomChannelHandle,
} from './lib/realtime';
import {
  isSpeechSynthesisSupported,
  speakAccessibilityFallback,
  stopAccessibilityFallback,
} from './lib/speech';
import { SetupScreen } from './components/SetupScreen';
import { Courtroom } from './components/Courtroom';
import { VerdictCard } from './components/VerdictCard';

function makeLocalId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function getInitialRoomCodeFromUrl(): string {
  if (typeof window === 'undefined') return '';
  const param = new URLSearchParams(window.location.search).get('room');
  return param ? normalizeJoinCode(param) : '';
}

export default function App() {
  const [scriptMode, setScriptMode] = useState<ScriptMode>('roman');
  const [room, setRoom] = useState<Room | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [verdict, setVerdict] = useState<Verdict | null>(null);

  const [sessionMode, setSessionMode] = useState<'local' | 'online'>('local');
  const [localSlot, setLocalSlot] = useState<PlayerSlot | null>(null);
  const [createdLobby, setCreatedLobby] = useState<RoomLobbyInfo | null>(null);
  const [waitingLobbyInfo, setWaitingLobbyInfo] = useState<RoomLobbyInfo | null>(null);
  const [waitingForCode, setWaitingForCode] = useState<string | null>(null);
  const [participants, setParticipants] = useState<PresenceParticipant[]>([]);
  const [realtimeStatus, setRealtimeStatus] = useState<RealtimeChannelStatus>('disabled');
  const [realtimeError, setRealtimeError] = useState<string | null>(null);

  const [isBuffering, setIsBuffering] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [activeReaction, setActiveReaction] = useState<ReactionKey>('court_open');
  const [reactionTriggerId, setReactionTriggerId] = useState(0);
  const [activeJudgeLine, setActiveJudgeLine] = useState('');
  const [usedFallbackLast, setUsedFallbackLast] = useState(false);

  const [muted, setMuted] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const [assetReport, setAssetReport] = useState<MemeAvailabilityReport | null>(null);

  const lobbyRef = useRef<RoomLobbyInfo | null>(null);
  const roomRef = useRef<Room | null>(null);
  const turnsRef = useRef<Turn[]>([]);
  const verdictRef = useRef<Verdict | null>(null);
  const channelRef = useRef<RoomChannelHandle | null>(null);
  const channelSubscribedRef = useRef(false);
  const pendingEventsRef = useRef<RealtimeEvent[]>([]);
  const ttsEnabledRef = useRef(ttsEnabled);
  const mutedRef = useRef(muted);

  lobbyRef.current = createdLobby;
  roomRef.current = room;
  turnsRef.current = turns;
  verdictRef.current = verdict;
  ttsEnabledRef.current = ttsEnabled;
  mutedRef.current = muted;

  const copy = getCopy(scriptMode);
  const ttsSupported = isSpeechSynthesisSupported();
  const realtimeAvailable = isRealtimeConfigured();
  const initialJoinCode = getInitialRoomCodeFromUrl();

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

  // Audit local frontend/public/memes/ files on mount & preload core visuals
  useEffect(() => {
    let cancelled = false;
    void auditMemeAssets().then((report) => {
      if (!cancelled) {
        setAssetReport(report);
      }
    });
    preloadMemeAssets([
      'court_open',
      'judge_buffering',
      'weak_excuse',
      'poor_me',
      'contradiction',
      'verdict_win',
      'verdict_lose',
    ]);
    return () => {
      cancelled = true;
      stopMemeAudio();
      stopAccessibilityFallback();
      teardownChannel();
    };
  }, []);

  const triggerReaction = (key: ReactionKey, line = '') => {
    setActiveReaction(key);
    setActiveJudgeLine(line);
    setReactionTriggerId((prev) => prev + 1);
  };

  const resetLocalState = () => {
    stopMemeAudio();
    stopAccessibilityFallback();
    setCreatedLobby(null);
    setWaitingLobbyInfo(null);
    setRoom(null);
    setTurns([]);
    setVerdict(null);
    setWaitingForCode(null);
    setIsBuffering(false);
    setIsListening(false);
    setUsedFallbackLast(false);
    setActiveJudgeLine('');
  };

  const handleRealtimeEvent = (event: RealtimeEvent) => {
    if (event.type === 'ROOM_CREATED') {
      setWaitingLobbyInfo(event.payload);
      return;
    }

    if (event.type === 'CASE_OPENED') {
      const incomingRoom = event.payload;
      const isNewSession = roomRef.current?.id !== incomingRoom.id;
      setRoom(incomingRoom);
      setWaitingForCode(null);
      setWaitingLobbyInfo(null);
      if (isNewSession) {
        setTurns([]);
        setVerdict(null);
        setIsBuffering(false);
        setIsListening(false);
        setUsedFallbackLast(false);
        triggerReaction('court_open');
      }
      return;
    }

    if (event.type === 'TURN_SUBMITTED') {
      const incomingTurn = event.payload;
      const alreadyExists = turnsRef.current.some(
        (t) => t.player === incomingTurn.player && t.submittedAt === incomingTurn.submittedAt
      );
      if (alreadyExists) return;

      const updatedTurns = [...turnsRef.current, incomingTurn];
      setTurns(updatedTurns);
      setIsBuffering(false);
      setRoom((prev) =>
        prev
          ? {
              ...prev,
              status: 'p2_turn',
              currentTurn: 'player2',
            }
          : prev
      );

      triggerReaction(incomingTurn.reactionKey);
      if (ttsEnabledRef.current && !mutedRef.current) {
        const summary = incomingTurn.judgeRoasts.map((r) => r.line).join(' ');
        speakAccessibilityFallback(summary, true);
      }
      return;
    }

    if (event.type === 'VERDICT_READY') {
      const incomingVerdict = event.payload;
      setVerdict(incomingVerdict);
      setRoom((prev) => (prev ? { ...prev, status: 'verdict' } : prev));
      setIsBuffering(false);

      if (ttsEnabledRef.current && !mutedRef.current) {
        speakAccessibilityFallback(
          `${incomingVerdict.ruling} ${incomingVerdict.punishment}`,
          true
        );
      }
      return;
    }

    if (event.type === 'GAME_RESET') {
      teardownChannel();
      setSessionMode('local');
      setLocalSlot(null);
      resetLocalState();
    }
  };

  const connectOnlineChannel = (
    joinCode: string,
    slot: PlayerSlot,
    displayName?: string
  ): RoomChannelHandle => {
    teardownChannel();
    setRealtimeError(null);

    const handle = joinRoomChannel(joinCode, {
      playerSlot: slot,
      displayName,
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
        stopMemeAudio();
        stopAccessibilityFallback();
      }
      return next;
    });
  };

  const handleToggleTts = () => {
    setTtsEnabled((prev) => {
      const next = !prev;
      if (!next) {
        stopAccessibilityFallback();
      }
      return next;
    });
  };

  const handleCreateOnlineRoom = (roomTag: string) => {
    if (!realtimeAvailable) return;
    const code = generateJoinCode();
    const lobby: RoomLobbyInfo = { joinCode: code, roomTag };
    lobbyRef.current = lobby;
    setCreatedLobby(lobby);
    setSessionMode('online');
    setLocalSlot('player1');
    setRoom(null);
    setTurns([]);
    setVerdict(null);
    pendingEventsRef.current = [{ type: 'ROOM_CREATED', payload: lobby }];
    connectOnlineChannel(code, 'player1', 'Host');
  };

  const handleLeaveOnlineLobby = () => {
    if (channelRef.current && realtimeStatus === 'subscribed') {
      void channelRef.current.broadcast({ type: 'GAME_RESET' });
    }
    teardownChannel();
    lobbyRef.current = null;
    setCreatedLobby(null);
    setSessionMode('local');
    setLocalSlot(null);
  };

  const handleStartCourt = (data: {
    player1Name: string;
    player2Name: string;
    caseText: string;
    mode: 'local' | 'online';
  }) => {
    const useOnline = data.mode === 'online' && realtimeAvailable;
    const joinCode = createdLobby?.joinCode || generateJoinCode();
    const newRoom: Room = {
      id: makeLocalId('room'),
      joinCode,
      roomTag: createdLobby?.roomTag,
      status: 'p1_turn',
      player1Name: data.player1Name,
      player2Name: data.player2Name,
      currentTurn: 'player1',
      caseText: data.caseText,
      createdAt: new Date().toISOString(),
    };

    roomRef.current = newRoom;
    setTurns([]);
    setVerdict(null);
    setWaitingForCode(null);
    setWaitingLobbyInfo(null);
    setIsBuffering(false);
    setIsListening(false);
    setUsedFallbackLast(false);
    setRoom(newRoom);
    triggerReaction('court_open');

    if (useOnline) {
      setSessionMode('online');
      setLocalSlot('player1');
      if (channelRef.current) {
        publishEvent({ type: 'CASE_OPENED', payload: newRoom });
      } else {
        pendingEventsRef.current = [{ type: 'CASE_OPENED', payload: newRoom }];
        connectOnlineChannel(newRoom.joinCode, 'player1', newRoom.player1Name);
      }
    } else {
      teardownChannel();
      setCreatedLobby(null);
      setSessionMode('local');
      setLocalSlot(null);
    }
  };

  const handleJoinOnlineRoom = (joinCode: string, guestName?: string) => {
    if (!realtimeAvailable) return;
    const clean = normalizeJoinCode(joinCode);
    setSessionMode('online');
    setLocalSlot('player2');
    setCreatedLobby(null);
    setWaitingLobbyInfo(null);
    setRoom(null);
    setTurns([]);
    setVerdict(null);
    setWaitingForCode(clean);
    connectOnlineChannel(clean, 'player2', guestName?.trim() || undefined);
  };

  const handleCancelJoin = () => {
    teardownChannel();
    setSessionMode('local');
    setLocalSlot(null);
    resetLocalState();
  };

  const handleSubmitTurn = async (transcript: string) => {
    if (!room || isBuffering) return;
    const speaker: PlayerSlot = turns.length === 0 ? 'player1' : 'player2';
    if (sessionMode === 'online' && localSlot !== speaker) return;

    // Immediately show judge_buffering reaction while API runs
    setIsBuffering(true);
    triggerReaction('judge_buffering', copy.court.judgeBuffering);

    const { data, usedFallback } = await requestJudgeRoast(
      {
        caseText: room.caseText,
        playerNames: {
          player1: room.player1Name,
          player2: room.player2Name,
        },
        speaker,
        transcript,
        priorTurns: turns,
      },
      scriptMode
    );

    const newTurn: Turn = {
      roomId: room.id,
      player: speaker,
      transcript,
      submittedAt: new Date().toISOString(),
      judgeRoasts: data.roasts,
      reactionKey: data.reactionKey,
    };

    setTurns((prev) => [...prev, newTurn]);
    setUsedFallbackLast(usedFallback);
    setIsBuffering(false);
    setRoom((prev) =>
      prev ? { ...prev, status: 'p2_turn', currentTurn: 'player2' } : prev
    );

    if (sessionMode === 'online' && channelRef.current) {
      void channelRef.current.broadcast({ type: 'TURN_SUBMITTED', payload: newTurn });
    }

    // Show roast text immediately & trigger local meme clip in parallel
    triggerReaction(data.reactionKey, data.judgeLine);

    if (ttsEnabled && !muted) {
      const roastSummary = data.roasts.map((r) => r.line).join(' ');
      speakAccessibilityFallback(`${data.judgeLine} ${roastSummary}`, true);
    }
  };

  const handleRequestVerdict = async () => {
    if (!room || isBuffering || turns.length < 2) return;
    if (sessionMode === 'online' && localSlot !== 'player1') return;

    setIsBuffering(true);
    triggerReaction('judge_buffering', copy.court.judgeBuffering);

    const { data, usedFallback } = await requestJudgeVerdict(
      {
        caseText: room.caseText,
        playerNames: {
          player1: room.player1Name,
          player2: room.player2Name,
        },
        turns,
      },
      scriptMode
    );

    const finalVerdict: Verdict = {
      roomId: room.id,
      winner: data.winner,
      ruling: data.ruling,
      punishment: data.punishment,
      roasts: data.roasts,
      reactionKey: data.reactionKey,
      createdAt: new Date().toISOString(),
    };

    setUsedFallbackLast(usedFallback);
    setVerdict(finalVerdict);
    setRoom((prev) => (prev ? { ...prev, status: 'verdict' } : prev));
    setIsBuffering(false);

    if (sessionMode === 'online' && channelRef.current) {
      void channelRef.current.broadcast({ type: 'VERDICT_READY', payload: finalVerdict });
    }

    if (ttsEnabled && !muted) {
      speakAccessibilityFallback(`${data.ruling} ${data.punishment}`, true);
    }
  };

  const handleReplaySameCase = () => {
    if (!room) return;
    if (sessionMode === 'online' && localSlot !== 'player1') return;

    stopMemeAudio();
    stopAccessibilityFallback();
    setTurns([]);
    setVerdict(null);
    setIsBuffering(false);
    setIsListening(false);
    setUsedFallbackLast(false);
    const replayedRoom: Room = {
      ...room,
      id: makeLocalId('room'),
      status: 'p1_turn',
      currentTurn: 'player1',
      createdAt: new Date().toISOString(),
    };
    setRoom(replayedRoom);
    triggerReaction('court_open');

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
  };

  const partnerParticipant = participants.find(
    (p) => p.playerSlot && p.playerSlot !== localSlot
  );
  const partnerConnected = sessionMode === 'online' && Boolean(partnerParticipant);

  const currentStatus = room?.status ?? 'setup';

  return (
    <div className="kalesh-bg min-h-screen w-full overflow-x-hidden flex flex-col">
      {/* Top Arcade Brand Bar */}
      <header className="w-full max-w-5xl mx-auto px-3 sm:px-6 pt-3 pb-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleResetToSetup}
          className="inline-flex items-center gap-2.5 text-left group cursor-pointer"
        >
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl border-[3px] border-[#0b0410] bg-[#ffd21f] text-[#120718] shadow-[3px_3px_0_#0b0410] group-hover:-rotate-3 transition">
            <Scale className="w-5 h-5" />
          </span>
          <span className="leading-tight">
            <span className="block font-display text-lg sm:text-xl font-extrabold text-[#fff6e5] tracking-tight">
              {copy.brand}
            </span>
            <span className="hidden sm:block text-[11px] font-semibold text-[#c7b3d6]">
              {copy.tagline}
            </span>
          </span>
        </button>

        {/* Roman Hinglish (default) / Devanagari Toggle */}
        <div className="inline-flex items-center rounded-xl border-2 border-[#0b0410] bg-[#1e0d28] p-0.5 shadow-[3px_3px_0_#0b0410]">
          <Languages className="w-3.5 h-3.5 text-[#ffd21f] mx-1.5 hidden sm:block" />
          <button
            type="button"
            onClick={() => setScriptMode('roman')}
            className={`min-h-[32px] px-2.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
              scriptMode === 'roman'
                ? 'bg-[#ffd21f] text-[#120718]'
                : 'text-[#d4c2e2] hover:text-white'
            }`}
          >
            {copy.scriptToggleRoman}
          </button>
          <button
            type="button"
            onClick={() => setScriptMode('devanagari')}
            className={`min-h-[32px] px-2.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
              scriptMode === 'devanagari'
                ? 'bg-[#ff2e88] text-[#120718]'
                : 'text-[#d4c2e2] hover:text-white'
            }`}
          >
            {copy.scriptToggleDevanagari}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-6 py-3 sm:py-5">
        {currentStatus === 'setup' && (
          <SetupScreen
            scriptMode={scriptMode}
            copy={copy}
            realtimeAvailable={realtimeAvailable}
            realtimeStatus={realtimeStatus}
            realtimeError={realtimeError}
            initialJoinCode={initialJoinCode}
            createdLobby={createdLobby}
            partnerConnected={partnerConnected}
            partnerName={partnerParticipant?.displayName}
            waitingForCode={waitingForCode}
            waitingLobbyInfo={waitingLobbyInfo}
            onCreateOnlineRoom={handleCreateOnlineRoom}
            onLeaveOnlineLobby={handleLeaveOnlineLobby}
            onStart={handleStartCourt}
            onJoinOnlineRoom={handleJoinOnlineRoom}
            onCancelJoin={handleCancelJoin}
            missingAssetCount={assetReport?.missing.length ?? 0}
          />
        )}

        {(currentStatus === 'p1_turn' || currentStatus === 'p2_turn') && room && (
          <Courtroom
            room={room}
            turns={turns}
            isBuffering={isBuffering}
            isListening={isListening}
            activeReaction={activeReaction}
            reactionTriggerId={reactionTriggerId}
            activeJudgeLine={activeJudgeLine}
            usedFallbackLast={usedFallbackLast}
            muted={muted}
            ttsEnabled={ttsEnabled}
            ttsSupported={ttsSupported}
            scriptMode={scriptMode}
            copy={copy}
            assetReport={assetReport}
            sessionMode={sessionMode}
            localSlot={localSlot}
            partnerConnected={partnerConnected}
            onToggleMute={handleToggleMute}
            onToggleTts={handleToggleTts}
            onListeningChange={setIsListening}
            onSubmitTurn={(transcript) => void handleSubmitTurn(transcript)}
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
            usedFallbackLast={usedFallbackLast}
            canReplay={sessionMode === 'local' || localSlot === 'player1'}
            onToggleMute={handleToggleMute}
            onReplaySameCase={handleReplaySameCase}
            onNewCase={handleResetToSetup}
          />
        )}
      </main>
    </div>
  );
}
