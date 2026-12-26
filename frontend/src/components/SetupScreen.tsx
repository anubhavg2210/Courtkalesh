import { useEffect, useRef, useState } from 'react';
import {
  Gavel,
  Lock,
  Smartphone,
  Users,
  Flame,
  AlertCircle,
  Loader2,
  KeyRound,
  Copy,
  Check,
  Radio,
  Tag,
  Link2,
  Volume2,
  Square,
} from 'lucide-react';
import type { JudgePersonaId, RoomLobbyInfo } from '../../../shared/types';
import { DEFAULT_JUDGE_ID, JUDGE_PERSONAS, getJudgePersona } from '../../../shared/judges';
import { DEFAULT_PLAYER_NAMES, SAMPLE_CASES } from '../../../shared/mockJudge';
import { isValidJoinCode, normalizeJoinCode, type RealtimeChannelStatus } from '../lib/realtime';
import { speakJudgeVoice, stopJudgeVoice } from '../lib/speech';
import type { AppCopy, ScriptMode } from '../lib/copy';
import { JudgeFallbackSvg } from './landing/LandingArtwork';

interface SetupScreenProps {
  scriptMode: ScriptMode;
  copy: AppCopy;
  realtimeAvailable: boolean;
  realtimeStatus?: RealtimeChannelStatus;
  realtimeError?: string | null;
  initialJoinCode?: string;
  initialCaseText?: string | null;
  createdLobby?: RoomLobbyInfo | null;
  partnerConnected?: boolean;
  partnerName?: string;
  waitingForCode?: string | null;
  waitingLobbyInfo?: RoomLobbyInfo | null;
  onCreateOnlineRoom: (roomTag: string) => void;
  onLeaveOnlineLobby: () => void;
  onStart: (data: {
    player1Name: string;
    player2Name: string;
    caseText: string;
    judgeId: JudgePersonaId;
    mode: 'local' | 'online';
  }) => void;
  onJoinOnlineRoom: (joinCode: string, guestName?: string) => void;
  onCancelJoin: () => void;
}

export function SetupScreen({
  scriptMode,
  copy,
  realtimeAvailable,
  realtimeStatus = 'disabled',
  realtimeError = null,
  initialJoinCode = '',
  initialCaseText = null,
  createdLobby = null,
  partnerConnected = false,
  partnerName,
  waitingForCode = null,
  waitingLobbyInfo = null,
  onCreateOnlineRoom,
  onLeaveOnlineLobby,
  onStart,
  onJoinOnlineRoom,
  onCancelJoin,
}: SetupScreenProps) {
  const defaults = DEFAULT_PLAYER_NAMES[scriptMode];
  const normalizedInitialCode = normalizeJoinCode(initialJoinCode);
  const hasInitialInvite = realtimeAvailable && isValidJoinCode(normalizedInitialCode);

  const [player1Name, setPlayer1Name] = useState(defaults.player1);
  const [player2Name, setPlayer2Name] = useState(defaults.player2);
  const [caseText, setCaseText] = useState(
    initialCaseText?.trim() ||
      (scriptMode === 'roman' ? SAMPLE_CASES[2].textRoman : SAMPLE_CASES[2].textHi)
  );
  const [playMode, setPlayMode] = useState<'local' | 'online'>(
    createdLobby || hasInitialInvite ? 'online' : 'local'
  );
  const [onlineAction, setOnlineAction] = useState<'create' | 'join'>(
    hasInitialInvite && !createdLobby ? 'join' : 'create'
  );
  const [roomTagInput, setRoomTagInput] = useState('');
  const [joinCodeInput, setJoinCodeInput] = useState(normalizedInitialCode);
  const [guestNameInput, setGuestNameInput] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [selectedJudgeId, setSelectedJudgeId] = useState<JudgePersonaId>(DEFAULT_JUDGE_ID);
  const [previewingJudgeId, setPreviewingJudgeId] = useState<JudgePersonaId | null>(null);
  const previewActiveRef = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [judgeImgFailed, setJudgeImgFailed] = useState(false);

  useEffect(
    () => () => {
      if (previewActiveRef.current) {
        previewActiveRef.current = false;
        stopJudgeVoice();
      }
    },
    [],
  );

  useEffect(() => {
    if (initialCaseText?.trim()) {
      setCaseText(initialCaseText.trim());
    }
  }, [initialCaseText]);

  useEffect(() => {
    if (createdLobby) {
      setPlayMode('online');
      setOnlineAction('create');
    }
  }, [createdLobby]);

  // Auto-fill Player 2 name when guest joins with their display name (if host hasn't customized it)
  useEffect(() => {
    const cleanGuest = partnerName?.trim();
    if (!cleanGuest) return;
    const hiDefaultP2 = DEFAULT_PLAYER_NAMES.devanagari.player2;
    const romanDefaultP2 = DEFAULT_PLAYER_NAMES.roman.player2;
    setPlayer2Name((prev) =>
      prev === hiDefaultP2 || prev === romanDefaultP2 || !prev.trim() ? cleanGuest : prev
    );
  }, [partnerName]);

  // Sync untouched default names & sample case when switching Hindi / Hinglish
  useEffect(() => {
    const hiDefaults = DEFAULT_PLAYER_NAMES.devanagari;
    const romanDefaults = DEFAULT_PLAYER_NAMES.roman;
    const targetDefaults = DEFAULT_PLAYER_NAMES[scriptMode];

    setPlayer1Name((prev) =>
      prev === hiDefaults.player1 || prev === romanDefaults.player1
        ? targetDefaults.player1
        : prev
    );
    setPlayer2Name((prev) =>
      prev === hiDefaults.player2 || prev === romanDefaults.player2
        ? targetDefaults.player2
        : prev
    );
    setCaseText((prev) => {
      const matched = SAMPLE_CASES.find(
        (item) => item.textHi === prev || item.textRoman === prev
      );
      if (!matched) return prev;
      return scriptMode === 'roman' ? matched.textRoman : matched.textHi;
    });
  }, [scriptMode]);

  const handleSelectSample = (sampleId: string) => {
    const found = SAMPLE_CASES.find((item) => item.id === sampleId);
    if (!found) return;
    setCaseText(scriptMode === 'roman' ? found.textRoman : found.textHi);
    setError(null);
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setCopiedCode(false);
    }
  };

  const handleCopyLink = async (code: string) => {
    const link =
      typeof window !== 'undefined' ? `${window.location.origin}/?room=${code}` : code;
    try {
      await navigator.clipboard.writeText(link);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (playMode === 'online' && onlineAction === 'join') {
      const code = normalizeJoinCode(joinCodeInput);
      if (!isValidJoinCode(code)) {
        setError(copy.setup.validationJoinCode);
        return;
      }
      setError(null);
      onJoinOnlineRoom(code, guestNameInput.trim() || undefined);
      return;
    }

    if (playMode === 'online' && onlineAction === 'create' && !createdLobby) {
      const tag = roomTagInput.trim();
      if (!tag) {
        setError(copy.setup.validationRoomTag);
        return;
      }
      setError(null);
      onCreateOnlineRoom(tag.slice(0, 30));
      return;
    }

    const p1 = player1Name.trim() || defaults.player1;
    const p2 = player2Name.trim() || defaults.player2;
    const trimmedCase = caseText.trim();

    if (!p1 || !p2) {
      setError(copy.setup.validationName);
      return;
    }
    if (!trimmedCase) {
      setError(copy.setup.validationCase);
      return;
    }
    setError(null);
    previewActiveRef.current = false;
    stopJudgeVoice();
    setPreviewingJudgeId(null);
    onStart({
      player1Name: p1.slice(0, 24),
      player2Name: p2.slice(0, 24),
      caseText: trimmedCase.slice(0, 140),
      judgeId: selectedJudgeId,
      mode: playMode,
    });
  };

  if (waitingForCode) {
    return (
      <section className="w-full max-w-md mx-auto py-4">
        <div className="relative paper-card border-[3px] border-[#0A080D] p-6 shadow-[8px_8px_0_#22E6FF] text-center space-y-4">
          <span
            aria-hidden="true"
            className="block w-16 h-4 bg-[#E3D1AE] border border-[#0A080D]/25 mx-auto -mt-8 mb-2 -rotate-1"
          />

          <div className="inline-flex items-center justify-center w-14 h-14 rounded-lg border-2 border-[#0A080D] bg-[#FFD84D] text-[#0A080D] shadow-[4px_4px_0_#FF3F91]">
            <Loader2 className="w-7 h-7 animate-spin" />
          </div>

          {waitingLobbyInfo?.roomTag && (
            <div>
              <span className="inline-flex items-center gap-1.5 rounded border border-[#0A080D] bg-[#FF3F91] px-3 py-1 font-mono-label text-[11px] font-bold uppercase tracking-wider text-[#0A080D] -rotate-1">
                <Tag className="w-3.5 h-3.5" />
                <span>{waitingLobbyInfo.roomTag}</span>
              </span>
            </div>
          )}

          <h2 className="font-editorial text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-[#16111C]">
            {copy.setup.waitingHostTitle(waitingForCode)}
          </h2>
          <p className="text-sm font-semibold text-[#362E3E] leading-relaxed">
            {copy.setup.waitingHostDesc}
          </p>

          {realtimeStatus === 'error' && (
            <div className="rounded border-2 border-[#C82333] bg-[#C82333]/10 px-3 py-2 text-xs font-bold text-[#B61D2E] text-left">
              {copy.setup.realtimeErrorDesc}
              {realtimeError ? ` (${realtimeError})` : ''}
            </div>
          )}

          <button
            type="button"
            onClick={onCancelJoin}
            className="w-full min-h-[46px] rounded-md border-2 border-[#0A080D] bg-[#141119] px-4 py-2.5 text-sm font-bold uppercase tracking-wide text-[#F8F5F0] hover:bg-[#1C1721] shadow-[3px_3px_0_#0A080D] cursor-pointer transition"
          >
            {copy.setup.cancelJoin}
          </button>
        </div>
      </section>
    );
  }

  const isJoiningOnline = playMode === 'online' && onlineAction === 'join';
  const isCreatingLobbyStep1 = playMode === 'online' && onlineAction === 'create' && !createdLobby;
  const showCaseAndPlayers =
    playMode === 'local' ||
    (playMode === 'online' && onlineAction === 'create' && Boolean(createdLobby));

  const activeJudge = getJudgePersona(selectedJudgeId);
  const activeJudgeName = scriptMode === 'devanagari' ? activeJudge.nameHi : activeJudge.nameRoman;
  const activeJudgeTagline =
    scriptMode === 'devanagari' ? activeJudge.taglineHi : activeJudge.taglineRoman;
  const activeJudgeBadge =
    scriptMode === 'devanagari' ? activeJudge.archetypeBadgeHi : activeJudge.archetypeBadgeRoman;
  const judgeGreeting =
    scriptMode === 'devanagari'
      ? `“${activeJudge.sampleGreetingHi}”`
      : `“${activeJudge.sampleGreetingRoman}”`;

  const handlePreviewJudgeVoice = (judgeId: JudgePersonaId) => {
    if (previewingJudgeId === judgeId) {
      previewActiveRef.current = false;
      stopJudgeVoice();
      setPreviewingJudgeId(null);
      return;
    }
    const persona = getJudgePersona(judgeId);
    const sample =
      scriptMode === 'devanagari' ? persona.sampleGreetingHi : persona.sampleGreetingRoman;
    previewActiveRef.current = true;
    setPreviewingJudgeId(judgeId);
    speakJudgeVoice(sample, {
      enabled: true,
      muted: false,
      judgeId,
      scriptMode,
      onStart: () => {
        previewActiveRef.current = true;
        setPreviewingJudgeId(judgeId);
      },
      onEnd: () => {
        previewActiveRef.current = false;
        setPreviewingJudgeId((curr) => (curr === judgeId ? null : curr));
      },
    });
  };

  return (
    <section className="w-full max-w-6xl mx-auto space-y-5">
      {/* Editorial Hero Header matching Landing Page */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-5 items-center">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#1C1721] px-3 py-1 font-mono-label text-[11px] font-semibold uppercase tracking-wider text-[#F8F5F0]">
              <span className="w-2 h-2 rounded-full bg-[#FF3F91] animate-pulse" />
              <span>{scriptMode === 'devanagari' ? 'केस फाइलिंग' : 'COURTROOM DOCKET'}</span>
            </span>
            <span className="inline-block bg-[#FF3F91] text-[#0A080D] font-mono-label text-[11px] font-bold uppercase tracking-widest px-3 py-1 -rotate-1 border border-[#0A080D] shadow-[3px_3px_0_#0A080D]">
              {copy.setup.badge}
            </span>
          </div>

          <h1 className="font-editorial font-bold uppercase tracking-[-0.025em] leading-[1.18] text-3xl sm:text-4xl lg:text-[2.75rem] text-[#F8F5F0]">
            <span className="brush-highlight text-[#0A080D] px-3.5 py-1.5 italic">
              {copy.setup.heading}
            </span>
          </h1>

          <p className="text-sm sm:text-base text-[#AAA2B0] max-w-2xl leading-relaxed font-medium">
            {copy.setup.subhead}
          </p>
        </div>

        {/* Judge Kalesh Bench Peek Card */}
        <div className="hidden sm:flex items-center gap-3.5 rounded-xl border border-white/15 bg-[#141119] p-3.5 shadow-[5px_5px_0_#0A080D]">
          <div className="w-20 h-20 rounded-xl border-2 border-[#FFD84D]/70 bg-[#1C1721] overflow-hidden shrink-0">
            {!judgeImgFailed ? (
              <img
                src="/landing/judge-menace.jpg"
                alt="Judge Kalesh waiting on the bench"
                onError={() => setJudgeImgFailed(true)}
                className="w-full h-full object-cover object-top select-none"
              />
            ) : (
              <JudgeFallbackSvg compact />
            )}
          </div>
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="rounded bg-[#FFD84D] px-1.5 py-0.5 font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#0A080D]">
                {activeJudgeName}
              </span>
              <span className="font-mono-label text-[10px] uppercase tracking-wider text-[#AAA2B0]">
                {activeJudgeBadge}
              </span>
            </div>
            <p className="text-xs sm:text-[13px] font-medium text-[#F8F5F0] leading-snug">
              {judgeGreeting}
            </p>
          </div>
        </div>
      </div>

      {/* Main Case Filing Dossier Form */}
      <form
        onSubmit={handleSubmit}
        className={`grid gap-5 items-start ${
          showCaseAndPlayers
            ? 'grid-cols-1 lg:grid-cols-[1.05fr_0.95fr]'
            : 'grid-cols-1 max-w-2xl mx-auto'
        }`}
      >
        {/* LEFT PANEL — Mode, Room Lobby, and Fighter Matchup */}
        <div className="rounded-xl border border-white/15 bg-[#141119] p-4 sm:p-5 shadow-[6px_6px_0_#0A080D] space-y-5">
          {/* Play Mode Selector */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <p className="font-mono-label text-[11px] font-bold uppercase tracking-widest text-[#FFD84D]">
                01 // {copy.setup.modeLabel}
              </p>
              <span className="font-mono-label text-[10px] uppercase tracking-wider text-[#AAA2B0]">
                {playMode === 'local' ? 'LOCAL DEVICE' : 'REALTIME SYNC'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  if (createdLobby) onLeaveOnlineLobby();
                  setPlayMode('local');
                  setError(null);
                }}
                className={`rounded-lg border-2 p-3 flex items-start gap-2.5 text-left transition-all cursor-pointer ${
                  playMode === 'local'
                    ? 'border-[#FFD84D] bg-[#1C1721] shadow-[4px_4px_0_#FF3F91] -translate-y-0.5'
                    : 'border-white/10 bg-[#0A080D]/60 hover:border-white/25'
                }`}
              >
                <div
                  className={`rounded-md border border-[#0A080D] p-2 shrink-0 ${
                    playMode === 'local'
                      ? 'bg-[#FFD84D] text-[#0A080D]'
                      : 'bg-[#1C1721] text-[#AAA2B0]'
                  }`}
                >
                  <Smartphone className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-editorial text-sm font-bold uppercase tracking-tight text-[#F8F5F0]">
                    {copy.setup.passAndPlay}
                  </p>
                  <p className="text-xs text-[#AAA2B0] mt-0.5 leading-snug">
                    {copy.setup.passAndPlayDesc}
                  </p>
                </div>
              </button>

              <button
                type="button"
                disabled={!realtimeAvailable}
                onClick={() => {
                  if (!realtimeAvailable) return;
                  setPlayMode('online');
                  setError(null);
                }}
                className={`rounded-lg border-2 p-3 flex items-start gap-2.5 text-left transition-all ${
                  !realtimeAvailable
                    ? 'border-white/10 bg-[#0A080D]/50 opacity-60 cursor-not-allowed'
                    : playMode === 'online'
                      ? 'border-[#22E6FF] bg-[#1C1721] shadow-[4px_4px_0_#22E6FF] -translate-y-0.5 cursor-pointer'
                      : 'border-white/10 bg-[#0A080D]/60 hover:border-white/25 cursor-pointer'
                }`}
              >
                <div
                  className={`rounded-md border border-[#0A080D] p-2 shrink-0 ${
                    playMode === 'online' && realtimeAvailable
                      ? 'bg-[#22E6FF] text-[#0A080D]'
                      : 'bg-[#1C1721] text-[#AAA2B0]'
                  }`}
                >
                  <Users className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <p className="font-editorial text-sm font-bold uppercase tracking-tight text-[#F8F5F0]">
                      {copy.setup.onlineRoom}
                    </p>
                    <span
                      className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono-label text-[9px] font-bold uppercase tracking-wider ${
                        realtimeAvailable
                          ? 'bg-[#22E6FF] text-[#0A080D]'
                          : 'bg-[#1C1721] text-[#FFD84D] border border-white/10'
                      }`}
                    >
                      {!realtimeAvailable && <Lock className="w-2.5 h-2.5" />}
                      {realtimeAvailable ? copy.setup.onlineRoomBadge : 'Offline'}
                    </span>
                  </div>
                  <p className="text-xs text-[#AAA2B0] mt-0.5 leading-snug">
                    {realtimeAvailable
                      ? copy.setup.onlineRoomDesc
                      : copy.setup.onlineUnavailableDesc}
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Create vs Join Tabs when Online Room is selected */}
          {playMode === 'online' && (
            <div className="grid grid-cols-2 gap-2 rounded-lg border border-white/15 bg-[#0A080D] p-1">
              <button
                type="button"
                onClick={() => {
                  setOnlineAction('create');
                  setError(null);
                }}
                className={`min-h-[38px] rounded-md font-editorial text-xs sm:text-sm font-bold uppercase tracking-wide transition cursor-pointer ${
                  onlineAction === 'create'
                    ? 'bg-[#FF3F91] text-[#0A080D] shadow-[2px_2px_0_#FFD84D]'
                    : 'text-[#AAA2B0] hover:text-[#F8F5F0]'
                }`}
              >
                {copy.setup.createRoomTab}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (createdLobby) onLeaveOnlineLobby();
                  setOnlineAction('join');
                  setError(null);
                }}
                className={`min-h-[38px] rounded-md font-editorial text-xs sm:text-sm font-bold uppercase tracking-wide transition cursor-pointer ${
                  onlineAction === 'join'
                    ? 'bg-[#22E6FF] text-[#0A080D] shadow-[2px_2px_0_#FFD84D]'
                    : 'text-[#AAA2B0] hover:text-[#F8F5F0]'
                }`}
              >
                {copy.setup.joinRoomTab}
              </button>
            </div>
          )}

          {/* Step 1 of Create Room: Ask ONLY Room Tag */}
          {isCreatingLobbyStep1 && (
            <div className="rounded-lg border-2 border-[#FF3F91]/70 bg-[#1C1721] p-4 space-y-2.5">
              <label
                htmlFor="room-tag"
                className="flex items-center gap-1.5 font-mono-label text-xs font-bold uppercase tracking-wider text-[#FF3F91]"
              >
                <Tag className="w-4 h-4" />
                <span>{copy.setup.roomTagLabel}</span>
              </label>
              <input
                id="room-tag"
                type="text"
                maxLength={30}
                value={roomTagInput}
                onChange={(e) => {
                  setRoomTagInput(e.target.value);
                  if (error) setError(null);
                }}
                placeholder={copy.setup.roomTagPlaceholder}
                className="w-full min-h-[46px] rounded-md border border-white/20 bg-[#0A080D] px-3.5 py-2.5 text-base font-bold text-[#F8F5F0] placeholder:text-[#6e6675] focus:outline-none focus:border-[#FF3F91]"
              />
            </div>
          )}

          {/* Step 2 of Create Room: Torn-Paper Summons Code Card */}
          {playMode === 'online' && onlineAction === 'create' && createdLobby && (
            <div className="relative paper-card border-[3px] border-[#0A080D] p-4 shadow-[5px_5px_0_#22E6FF] space-y-3">
              <span
                aria-hidden="true"
                className="block w-14 h-3.5 bg-[#E3D1AE] border border-[#0A080D]/25 mx-auto -mt-6 mb-1 rotate-1"
              />
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="inline-flex items-center gap-1.5 rounded border border-[#0A080D] bg-[#FF3F91] px-2.5 py-0.5 font-mono-label text-[11px] font-bold uppercase text-[#0A080D]">
                  <Tag className="w-3 h-3" />
                  <span>{createdLobby.roomTag}</span>
                </div>
                <button
                  type="button"
                  onClick={onLeaveOnlineLobby}
                  className="font-mono-label text-[11px] font-bold uppercase text-[#B61D2E] underline hover:opacity-80 cursor-pointer"
                >
                  {copy.setup.changeRoom}
                </button>
              </div>

              <div className="text-center space-y-1.5">
                <p className="font-mono-label text-[11px] font-bold uppercase tracking-wider text-[#5A4E63]">
                  {copy.setup.roomReadyTitle}
                </p>
                <div className="inline-block rounded-md border-[3px] border-[#0A080D] bg-[#FAF4E8] px-6 py-2 font-mono-label text-4xl font-extrabold tracking-[0.3em] text-[#16111C] shadow-[3px_3px_0_#0A080D]">
                  {createdLobby.joinCode}
                </div>
                <p className="text-xs font-medium text-[#362E3E]">{copy.setup.roomCodeHint}</p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyCode(createdLobby.joinCode)}
                  className="min-h-[38px] rounded-md border-2 border-[#0A080D] bg-[#FFD84D] px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-[#0A080D] flex items-center justify-center gap-1.5 cursor-pointer shadow-[2px_2px_0_#0A080D] hover:-translate-y-0.5 transition"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? copy.setup.copiedCode : copy.setup.copyCode}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyLink(createdLobby.joinCode)}
                  className="min-h-[38px] rounded-md border-2 border-[#0A080D] bg-[#22E6FF] px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-[#0A080D] flex items-center justify-center gap-1.5 cursor-pointer shadow-[2px_2px_0_#0A080D] hover:-translate-y-0.5 transition"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? copy.setup.copiedInvite : copy.setup.copyInvite}</span>
                </button>
              </div>

              {realtimeStatus === 'error' ? (
                <div className="rounded border-2 border-[#C82333] bg-[#C82333]/10 px-3 py-2 text-xs font-bold text-[#B61D2E]">
                  {copy.setup.realtimeErrorDesc}
                  {realtimeError ? ` (${realtimeError})` : ''}
                </div>
              ) : (
                <div
                  className={`rounded border-2 px-3 py-2 text-xs font-bold flex items-center gap-2 ${
                    partnerConnected
                      ? 'border-[#1B7F4B] bg-[#1B7F4B]/15 text-[#115732]'
                      : 'border-[#0A080D]/30 bg-[#FAF4E8] text-[#362E3E]'
                  }`}
                >
                  <Radio
                    className={`w-3.5 h-3.5 shrink-0 ${
                      partnerConnected ? 'text-[#1B7F4B]' : 'text-[#B61D2E] animate-pulse'
                    }`}
                  />
                  <span>
                    {partnerConnected
                      ? copy.setup.partnerJoinedLobby(partnerName)
                      : copy.setup.partnerWaitingLobby(createdLobby.joinCode)}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Join Room (Guest): 4-digit Code + Optional Name */}
          {isJoiningOnline && (
            <div className="rounded-lg border-2 border-[#22E6FF]/70 bg-[#1C1721] p-4 space-y-3">
              <div>
                <label
                  htmlFor="join-code"
                  className="flex items-center gap-1.5 font-mono-label text-xs font-bold uppercase tracking-wider text-[#22E6FF] mb-2"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>{copy.setup.joinCodeLabel}</span>
                </label>
                <input
                  id="join-code"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={joinCodeInput}
                  onChange={(e) => {
                    setJoinCodeInput(normalizeJoinCode(e.target.value));
                    if (error) setError(null);
                  }}
                  placeholder={copy.setup.joinCodePlaceholder}
                  className="w-full min-h-[54px] rounded-md border-2 border-[#0A080D] bg-[#0A080D] px-4 py-2 text-center font-mono-label text-3xl font-extrabold tracking-[0.35em] text-[#FFD84D] placeholder:text-[#5b5363] placeholder:tracking-normal placeholder:text-base focus:outline-none focus:border-[#22E6FF]"
                />
              </div>

              <div>
                <label
                  htmlFor="guest-name"
                  className="block font-mono-label text-xs font-bold uppercase tracking-wider text-[#AAA2B0] mb-1.5"
                >
                  {copy.setup.guestNameLabel}
                </label>
                <input
                  id="guest-name"
                  type="text"
                  maxLength={24}
                  value={guestNameInput}
                  onChange={(e) => setGuestNameInput(e.target.value)}
                  placeholder={copy.setup.guestNamePlaceholder}
                  className="w-full min-h-[44px] rounded-md border border-white/20 bg-[#0A080D] px-3 py-2 text-sm font-bold text-[#F8F5F0] placeholder:text-[#6e6675] focus:outline-none focus:border-[#22E6FF]"
                />
              </div>
            </div>
          )}

          {/* Fighter Select Matchup: Plaintiff vs Defendant */}
          {showCaseAndPlayers && (
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <p className="font-mono-label text-[11px] font-bold uppercase tracking-widest text-[#FF3F91]">
                  02 // {scriptMode === 'devanagari' ? 'वादी बनाम प्रतिवादी' : 'LITIGANTS'}
                </p>
                <span className="font-mono-label text-[10px] uppercase tracking-wider text-[#AAA2B0]">
                  2 PLAYERS
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-2.5 items-center">
                <div className="rounded-lg border-2 border-[#FF3F91]/80 bg-[#1C1721] p-3 shadow-[3px_3px_0_#0A080D]">
                  <label
                    htmlFor="p1-name"
                    className="flex items-center justify-between gap-1.5 font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#FF3F91] mb-1.5"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <span className="inline-block w-2 h-2 rounded-full bg-[#FF3F91]" />
                      {copy.setup.player1Label}
                    </span>
                    <span className="text-[#AAA2B0]">P1</span>
                  </label>
                  <input
                    id="p1-name"
                    type="text"
                    maxLength={24}
                    value={player1Name}
                    onChange={(e) => setPlayer1Name(e.target.value)}
                    placeholder={copy.setup.player1Placeholder}
                    className="w-full min-h-[42px] rounded-md border border-white/15 bg-[#0A080D] px-3 py-2 text-base font-bold text-[#F8F5F0] placeholder:text-[#6e6675] focus:outline-none focus:border-[#FF3F91]"
                  />
                </div>

                <div className="flex justify-center">
                  <div className="inline-flex items-center justify-center w-11 h-11 rounded-md border-2 border-[#0A080D] bg-[#FFD84D] text-[#0A080D] font-editorial text-base font-extrabold -rotate-6 shadow-[3px_3px_0_#FF3F91]">
                    {copy.setup.vs}
                  </div>
                </div>

                <div className="rounded-lg border-2 border-[#22E6FF]/80 bg-[#1C1721] p-3 shadow-[3px_3px_0_#0A080D]">
                  <label
                    htmlFor="p2-name"
                    className="flex items-center justify-between gap-1.5 font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#22E6FF] mb-1.5"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <span className="inline-block w-2 h-2 rounded-full bg-[#22E6FF]" />
                      {copy.setup.player2Label}
                    </span>
                    <span className="text-[#AAA2B0]">P2</span>
                  </label>
                  <input
                    id="p2-name"
                    type="text"
                    maxLength={24}
                    value={player2Name}
                    onChange={(e) => setPlayer2Name(e.target.value)}
                    placeholder={copy.setup.player2Placeholder}
                    className="w-full min-h-[42px] rounded-md border border-white/15 bg-[#0A080D] px-3 py-2 text-base font-bold text-[#F8F5F0] placeholder:text-[#6e6675] focus:outline-none focus:border-[#22E6FF]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Judge Persona Selector + Voice Preview */}
          {showCaseAndPlayers && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono-label text-[11px] font-bold uppercase tracking-widest text-[#FFD84D]">
                  03 // {copy.setup.judgeSelectorLabel}
                </p>
                <span className="font-mono-label text-[10px] uppercase tracking-wider text-[#AAA2B0]">
                  {JUDGE_PERSONAS.length} VOICES
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {JUDGE_PERSONAS.map((persona) => {
                  const isSelected = persona.id === selectedJudgeId;
                  const label = scriptMode === 'devanagari' ? persona.nameHi : persona.nameRoman;
                  return (
                    <button
                      key={persona.id}
                      type="button"
                      onClick={() => {
                        setSelectedJudgeId(persona.id);
                        if (previewingJudgeId && previewingJudgeId !== persona.id) {
                          previewActiveRef.current = false;
                          stopJudgeVoice();
                          setPreviewingJudgeId(null);
                        }
                      }}
                      className={`min-h-[34px] rounded-md border px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                        isSelected
                          ? 'border-[#FFD84D] bg-[#FFD84D] text-[#0A080D] shadow-[2px_2px_0_#FF3F91]'
                          : 'border-white/15 bg-[#0A080D] text-[#F8F5F0] hover:border-white/35'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <div className="rounded-lg border border-[#FFD84D]/50 bg-[#1C1721] p-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-editorial text-sm font-bold text-[#F8F5F0] truncate">
                      {activeJudgeName}
                    </span>
                    <span className="rounded bg-[#0A080D] border border-white/15 px-1.5 py-0.5 font-mono-label text-[9px] font-bold uppercase text-[#FFD84D]">
                      {activeJudgeBadge}
                    </span>
                  </div>
                  <p className="text-xs text-[#AAA2B0] mt-0.5 leading-snug">
                    {activeJudgeTagline}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handlePreviewJudgeVoice(selectedJudgeId)}
                  className={`shrink-0 min-h-[36px] rounded-md border-2 border-[#0A080D] px-3 py-1.5 font-mono-label text-[11px] font-bold uppercase tracking-wide flex items-center gap-1.5 cursor-pointer shadow-[2px_2px_0_#0A080D] transition ${
                    previewingJudgeId === selectedJudgeId
                      ? 'bg-[#FF3F91] text-[#0A080D]'
                      : 'bg-[#22E6FF] text-[#0A080D] hover:-translate-y-0.5'
                  }`}
                >
                  {previewingJudgeId === selectedJudgeId ? (
                    <>
                      <Square className="w-3 h-3 fill-current" />
                      <span>{copy.setup.stopVoiceButton}</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{copy.setup.testVoiceButton}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Error + CTA when NOT showing the right-hand paper column (Online Create Step 1 / Join) */}
          {!showCaseAndPlayers && (
            <div className="space-y-3 pt-1">
              {error && (
                <div className="flex items-center gap-2 rounded-md border-2 border-[#FF3F91] bg-[#FF3F91]/15 px-3 py-2 text-xs sm:text-sm font-bold text-[#ffb0d0]">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="group w-full min-h-[54px] rounded-md bg-[#FFD84D] px-6 py-3.5 text-base sm:text-lg font-editorial font-extrabold uppercase tracking-wide text-[#0A080D] border-2 border-[#0A080D] shadow-[4px_4px_0_#FF3F91] hover:-translate-y-0.5 hover:bg-[#ffe170] hover:shadow-[6px_6px_0_#FF3F91] active:translate-y-0.5 active:shadow-none transition-all flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <Gavel className="w-5 h-5" />
                <span>
                  {isJoiningOnline ? copy.setup.joinRoomButton : copy.setup.createRoomButton}
                </span>
                <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
              </button>
            </div>
          )}
        </div>

        {/* RIGHT PANEL — Exhibit A Torn-Paper Complaint Sheet + Submit CTA */}
        {showCaseAndPlayers && (
          <div className="space-y-4">
            <div className="relative paper-card border-[3px] border-[#0A080D] p-4 sm:p-5 shadow-[8px_8px_0_#FF3F91]">
              {/* Masking tape strip */}
              <span
                aria-hidden="true"
                className="block w-16 h-4 bg-[#E3D1AE] border border-[#0A080D]/25 mx-auto -mt-6 mb-2 -rotate-1"
              />

              {/* Header + Red Evidence Stamp */}
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <p className="font-mono-label text-[10px] font-bold uppercase tracking-widest text-[#5A4E63]">
                    04 // EVIDENCE FILING
                  </p>
                  <label
                    htmlFor="case-text"
                    className="flex items-center gap-1.5 font-editorial text-lg sm:text-xl font-extrabold uppercase tracking-tight text-[#16111C] mt-0.5"
                  >
                    <Flame className="w-4 h-4 text-[#B61D2E]" />
                    <span>{copy.setup.caseLabel}</span>
                  </label>
                </div>

                <span className="shrink-0 border-2 border-[#C82333] bg-[#C82333]/10 px-2 py-0.5 font-mono-label text-[10px] font-black uppercase tracking-wider text-[#B61D2E] -rotate-3">
                  EXHIBIT A
                </span>
              </div>

              <textarea
                id="case-text"
                rows={3}
                maxLength={140}
                value={caseText}
                onChange={(e) => {
                  setCaseText(e.target.value);
                  if (error) setError(null);
                }}
                placeholder={copy.setup.casePlaceholder}
                className="w-full rounded-md border-2 border-[#0A080D] bg-[#FAF4E8] px-3.5 py-2.5 text-sm sm:text-base font-bold text-[#16111C] placeholder:text-[#7a6f82] focus:outline-none focus:ring-2 focus:ring-[#FF3F91] resize-none shadow-[2px_2px_0_rgba(10,8,13,0.15)]"
              />

              {/* Sample Case Evidence Stickers */}
              <div className="mt-3.5 pt-3 border-t-2 border-[#0A080D]/15">
                <p className="font-mono-label text-[10px] font-bold uppercase tracking-widest text-[#5A4E63] mb-2">
                  {copy.setup.sampleCasesLabel}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {SAMPLE_CASES.map((item, idx) => {
                    const targetText = scriptMode === 'roman' ? item.textRoman : item.textHi;
                    const isSelected = caseText.trim() === targetText;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectSample(item.id)}
                        className={`min-h-[38px] rounded-md border-2 border-[#0A080D] px-2.5 py-1.5 text-left transition cursor-pointer flex items-center gap-2 ${
                          isSelected
                            ? 'bg-[#FFD84D] text-[#0A080D] shadow-[3px_3px_0_#0A080D] -translate-y-0.5'
                            : 'bg-[#FAF4E8] text-[#16111C] hover:bg-[#fffdf8] shadow-[2px_2px_0_rgba(10,8,13,0.2)]'
                        }`}
                      >
                        <span className="rounded bg-[#0A080D] px-1.5 py-0.5 font-mono-label text-[9px] font-bold text-[#FFD84D] shrink-0">
                          #0{idx + 1}
                        </span>
                        <span className="text-xs font-extrabold truncate">
                          {scriptMode === 'roman' ? item.labelRoman : item.labelHi}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-md border-2 border-[#FF3F91] bg-[#FF3F91]/15 px-3 py-2 text-xs sm:text-sm font-bold text-[#ffb0d0]">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Signature Landing-Page Style Primary CTA */}
            <button
              type="submit"
              className="group w-full min-h-[56px] rounded-md bg-[#FFD84D] px-6 py-3.5 text-base sm:text-lg font-editorial font-extrabold uppercase tracking-wide text-[#0A080D] border-2 border-[#0A080D] shadow-[5px_5px_0_#FF3F91] hover:-translate-y-0.5 hover:bg-[#ffe170] hover:shadow-[7px_7px_0_#FF3F91] active:translate-y-0.5 active:shadow-none transition-all flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <Gavel className="w-5 h-5" />
              <span>{copy.setup.startButton}</span>
              <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                →
              </span>
            </button>
          </div>
        )}

      </form>
    </section>
  );
}
