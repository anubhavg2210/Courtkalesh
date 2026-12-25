import { useEffect, useState } from 'react';
import {
  Gavel,
  Lock,
  Smartphone,
  Users,
  Zap,
  Flame,
  AlertCircle,
  Loader2,
  KeyRound,
  Copy,
  Check,
  Radio,
  Tag,
  Link2,
} from 'lucide-react';
import type { RoomLobbyInfo } from '../../../shared/types';
import { DEFAULT_PLAYER_NAMES, SAMPLE_CASES } from '../../../shared/mockJudge';
import { isValidJoinCode, normalizeJoinCode, type RealtimeChannelStatus } from '../lib/realtime';
import type { AppCopy, ScriptMode } from '../lib/copy';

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
    mode: 'local' | 'online';
  }) => void;
  onJoinOnlineRoom: (joinCode: string, guestName?: string) => void;
  onCancelJoin: () => void;
  missingAssetCount: number;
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
  missingAssetCount,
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
  const [error, setError] = useState<string | null>(null);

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
    onStart({
      player1Name: p1.slice(0, 24),
      player2Name: p2.slice(0, 24),
      caseText: trimmedCase.slice(0, 140),
      mode: playMode,
    });
  };

  if (waitingForCode) {
    return (
      <section className="w-full max-w-md mx-auto">
        <div className="rounded-3xl border-[3px] border-[#0b0410] bg-[#1e0d28] p-6 shadow-[6px_6px_0_#0b0410] text-center space-y-4">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl border-[3px] border-[#0b0410] bg-[#22e6ff] text-[#120718] shadow-[3px_3px_0_#0b0410]">
            <Loader2 className="w-7 h-7 animate-spin" />
          </div>

          {waitingLobbyInfo?.roomTag && (
            <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0b0410] bg-[#ff2e88] px-3 py-1 text-xs font-extrabold text-[#120718]">
              <Tag className="w-3.5 h-3.5" />
              <span>{waitingLobbyInfo.roomTag}</span>
            </div>
          )}

          <h2 className="font-display text-2xl font-extrabold text-[#ffd21f]">
            {copy.setup.waitingHostTitle(waitingForCode)}
          </h2>
          <p className="text-sm font-semibold text-[#e0cef0] leading-relaxed">
            {copy.setup.waitingHostDesc}
          </p>

          {realtimeStatus === 'error' && (
            <div className="rounded-xl border-2 border-[#ff2e88] bg-[#ff2e88]/15 px-3 py-2 text-xs font-bold text-[#ffb0d0] text-left">
              {copy.setup.realtimeErrorDesc}
              {realtimeError ? ` (${realtimeError})` : ''}
            </div>
          )}

          <button
            type="button"
            onClick={onCancelJoin}
            className="w-full min-h-[46px] rounded-2xl border-2 border-[#0b0410] bg-[#2c143a] px-4 py-2.5 text-sm font-extrabold text-[#fff6e5] hover:bg-[#3c1c4e] shadow-[3px_3px_0_#0b0410] cursor-pointer"
          >
            {copy.setup.cancelJoin}
          </button>
        </div>
      </section>
    );
  }

  const isJoiningOnline = playMode === 'online' && onlineAction === 'join';
  const isCreatingLobbyStep1 = playMode === 'online' && onlineAction === 'create' && !createdLobby;
  const showCaseAndPlayers = playMode === 'local' || (playMode === 'online' && onlineAction === 'create' && Boolean(createdLobby));

  return (
    <section className="w-full max-w-2xl mx-auto">
      {/* Arcade Showdown Hero Header */}
      <div className="text-center mb-5 relative">
        <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0b0410] bg-[#ff2e88] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#120718] shadow-[3px_3px_0_#0b0410] -rotate-2 mb-3">
          <Zap className="w-3.5 h-3.5 fill-current" />
          <span>{copy.setup.badge}</span>
        </div>

        <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight leading-none text-[#ffd21f] drop-shadow-[0_4px_0_#0b0410]">
          {copy.setup.heading}
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[#f0e2fa] max-w-lg mx-auto leading-relaxed font-medium">
          {copy.setup.subhead}
        </p>
      </div>

      {/* Main Setup Card */}
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border-[3px] border-[#0b0410] bg-[#1e0d28] p-4 sm:p-6 shadow-[6px_6px_0_#0b0410] space-y-5"
      >
        {/* Mode Selector */}
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wide text-[#c7b3d6] mb-2">
            {copy.setup.modeLabel}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (createdLobby) onLeaveOnlineLobby();
                setPlayMode('local');
                setError(null);
              }}
              className={`rounded-2xl border-2 p-3 flex items-start gap-2.5 text-left transition cursor-pointer ${
                playMode === 'local'
                  ? 'border-[#ffd21f] bg-[#2c143a] shadow-[3px_3px_0_#0b0410]'
                  : 'border-[#3a1d4c] bg-[#160a1e] hover:bg-[#22102c]'
              }`}
            >
              <div
                className={`rounded-xl border-2 border-[#0b0410] p-2 shrink-0 ${
                  playMode === 'local'
                    ? 'bg-[#ffd21f] text-[#120718]'
                    : 'bg-[#241230] text-[#b9a2ca]'
                }`}
              >
                <Smartphone className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-[#fff6e5]">
                  {copy.setup.passAndPlay}
                </p>
                <p className="text-xs text-[#e0cef0] mt-0.5">{copy.setup.passAndPlayDesc}</p>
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
              className={`rounded-2xl border-2 p-3 flex items-start gap-2.5 text-left transition ${
                !realtimeAvailable
                  ? 'border-[#3a1d4c] bg-[#160a1e] opacity-65 cursor-not-allowed'
                  : playMode === 'online'
                    ? 'border-[#22e6ff] bg-[#102436] shadow-[3px_3px_0_#0b0410] cursor-pointer'
                    : 'border-[#3a1d4c] bg-[#160a1e] hover:bg-[#19152c] cursor-pointer'
              }`}
            >
              <div
                className={`rounded-xl border-2 p-2 shrink-0 ${
                  playMode === 'online' && realtimeAvailable
                    ? 'border-[#0b0410] bg-[#22e6ff] text-[#120718]'
                    : 'border-[#3a1d4c] bg-[#241230] text-[#b9a2ca]'
                }`}
              >
                <Users className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <p className="text-sm font-extrabold text-[#fff6e5]">
                    {copy.setup.onlineRoom}
                  </p>
                  <span
                    className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${
                      realtimeAvailable
                        ? 'border-[#0b0410] bg-[#22e6ff] text-[#120718]'
                        : 'border-[#3a1d4c] bg-[#2a1438] text-[#ffd21f]'
                    }`}
                  >
                    {!realtimeAvailable && <Lock className="w-2.5 h-2.5" />}
                    {realtimeAvailable ? copy.setup.onlineRoomBadge : 'Offline'}
                  </span>
                </div>
                <p className="text-xs text-[#c7b3d6] mt-0.5">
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
          <div className="grid grid-cols-2 gap-2 rounded-2xl border-2 border-[#0b0410] bg-[#120718] p-1">
            <button
              type="button"
              onClick={() => {
                setOnlineAction('create');
                setError(null);
              }}
              className={`min-h-[40px] rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                onlineAction === 'create'
                  ? 'bg-[#ff2e88] text-[#120718] shadow-[2px_2px_0_#0b0410]'
                  : 'text-[#d4c2e2] hover:text-white'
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
              className={`min-h-[40px] rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                onlineAction === 'join'
                  ? 'bg-[#22e6ff] text-[#120718] shadow-[2px_2px_0_#0b0410]'
                  : 'text-[#d4c2e2] hover:text-white'
              }`}
            >
              {copy.setup.joinRoomTab}
            </button>
          </div>
        )}

        {/* Step 1 of Create Room: Ask ONLY Room Tag */}
        {isCreatingLobbyStep1 && (
          <div className="rounded-2xl border-2 border-[#ff2e88] bg-[#2a1030] p-4 space-y-2.5">
            <label
              htmlFor="room-tag"
              className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-[#ff70ae]"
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
              className="w-full min-h-[48px] rounded-xl border-2 border-[#0b0410] bg-[#120718] px-3.5 py-2.5 text-base font-bold text-[#fff6e5] placeholder:text-[#866e96] focus:outline-none focus:border-[#ff2e88]"
            />
          </div>
        )}

        {/* Step 2 of Create Room: Live 4-digit Room Code Card */}
        {playMode === 'online' && onlineAction === 'create' && createdLobby && (
          <div className="rounded-2xl border-[3px] border-[#22e6ff] bg-[#102436] p-4 shadow-[4px_4px_0_#0b0410] space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#0b0410] bg-[#ff2e88] px-2.5 py-0.5 text-xs font-extrabold text-[#120718]">
                <Tag className="w-3 h-3" />
                <span>{createdLobby.roomTag}</span>
              </div>
              <button
                type="button"
                onClick={onLeaveOnlineLobby}
                className="text-xs font-bold text-[#9df3ff] underline hover:text-white cursor-pointer"
              >
                {copy.setup.changeRoom}
              </button>
            </div>

            <div className="text-center space-y-1.5">
              <p className="text-xs font-extrabold uppercase tracking-wide text-[#e0cef0]">
                {copy.setup.roomReadyTitle}
              </p>
              <div className="inline-block rounded-2xl border-[3px] border-[#0b0410] bg-[#0b1522] px-6 py-2 font-display text-4xl font-extrabold tracking-[0.35em] text-[#ffd21f] shadow-[3px_3px_0_#0b0410]">
                {createdLobby.joinCode}
              </div>
              <p className="text-xs text-[#c7b3d6]">{copy.setup.roomCodeHint}</p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => void handleCopyCode(createdLobby.joinCode)}
                className="min-h-[40px] rounded-xl border-2 border-[#0b0410] bg-[#ffd21f] px-3 py-1.5 text-xs font-extrabold text-[#120718] flex items-center justify-center gap-1.5 cursor-pointer shadow-[2px_2px_0_#0b0410]"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? copy.setup.copiedCode : copy.setup.copyCode}</span>
              </button>
              <button
                type="button"
                onClick={() => void handleCopyLink(createdLobby.joinCode)}
                className="min-h-[40px] rounded-xl border-2 border-[#0b0410] bg-[#22e6ff] px-3 py-1.5 text-xs font-extrabold text-[#120718] flex items-center justify-center gap-1.5 cursor-pointer shadow-[2px_2px_0_#0b0410]"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                <span>{copiedLink ? copy.setup.copiedInvite : copy.setup.copyInvite}</span>
              </button>
            </div>

            {realtimeStatus === 'error' ? (
              <div className="rounded-xl border border-[#ff2e88] bg-[#ff2e88]/15 px-3 py-2 text-xs font-bold text-[#ffb0d0]">
                {copy.setup.realtimeErrorDesc}
                {realtimeError ? ` (${realtimeError})` : ''}
              </div>
            ) : (
              <div
                className={`rounded-xl border px-3 py-2 text-xs font-bold flex items-center gap-2 ${
                  partnerConnected
                    ? 'border-[#6fffb0]/60 bg-[#6fffb0]/15 text-[#8affc1]'
                    : 'border-[#ffd21f]/50 bg-[#ffd21f]/10 text-[#ffe68a]'
                }`}
              >
                <Radio className={`w-3.5 h-3.5 shrink-0 ${partnerConnected ? '' : 'animate-pulse'}`} />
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
          <div className="rounded-2xl border-2 border-[#22e6ff] bg-[#102436] p-4 space-y-3">
            <div>
              <label
                htmlFor="join-code"
                className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-[#5ceeff] mb-2"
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
                className="w-full min-h-[54px] rounded-xl border-2 border-[#0b0410] bg-[#0b1522] px-4 py-2 text-center font-display text-3xl font-extrabold tracking-[0.35em] text-[#ffd21f] placeholder:text-[#4e6b80] placeholder:tracking-normal placeholder:text-base focus:outline-none focus:border-[#22e6ff]"
              />
            </div>

            <div>
              <label
                htmlFor="guest-name"
                className="block text-xs font-extrabold uppercase tracking-wide text-[#9df3ff] mb-1.5"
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
                className="w-full min-h-[44px] rounded-xl border-2 border-[#0b0410] bg-[#0b1522] px-3 py-2 text-sm font-bold text-[#fff6e5] placeholder:text-[#6f8ba0] focus:outline-none focus:border-[#22e6ff]"
              />
            </div>
          </div>
        )}

        {/* Players + Case Input (Pass & Play OR Step 2 after Host created room) */}
        {showCaseAndPlayers && (
          <>
            {/* Fighter Select Row: Player 1 VS Player 2 */}
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-center">
              <div className="rounded-2xl border-2 border-[#ff2e88] bg-[#2a1030] p-3 shadow-[3px_3px_0_#0b0410]">
                <label
                  htmlFor="p1-name"
                  className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-[#ff70ae] mb-1.5"
                >
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#ff2e88] border border-[#0b0410]" />
                  {copy.setup.player1Label}
                </label>
                <input
                  id="p1-name"
                  type="text"
                  maxLength={24}
                  value={player1Name}
                  onChange={(e) => setPlayer1Name(e.target.value)}
                  placeholder={copy.setup.player1Placeholder}
                  className="w-full min-h-[44px] rounded-xl border-2 border-[#0b0410] bg-[#120718] px-3 py-2 text-base font-bold text-[#fff6e5] placeholder:text-[#866e96] focus:outline-none focus:border-[#ff2e88]"
                />
              </div>

              <div className="flex justify-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl border-[3px] border-[#0b0410] bg-[#ffd21f] text-[#120718] font-display text-lg font-extrabold -rotate-6 shadow-[3px_3px_0_#0b0410]">
                  {copy.setup.vs}
                </div>
              </div>

              <div className="rounded-2xl border-2 border-[#22e6ff] bg-[#112233] p-3 shadow-[3px_3px_0_#0b0410]">
                <label
                  htmlFor="p2-name"
                  className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-[#5ceeff] mb-1.5"
                >
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#22e6ff] border border-[#0b0410]" />
                  {copy.setup.player2Label}
                </label>
                <input
                  id="p2-name"
                  type="text"
                  maxLength={24}
                  value={player2Name}
                  onChange={(e) => setPlayer2Name(e.target.value)}
                  placeholder={copy.setup.player2Placeholder}
                  className="w-full min-h-[44px] rounded-xl border-2 border-[#0b0410] bg-[#0b1522] px-3 py-2 text-base font-bold text-[#fff6e5] placeholder:text-[#6f8ba0] focus:outline-none focus:border-[#22e6ff]"
                />
              </div>
            </div>

            {/* Dispute Input + Sample Case Pills */}
            <div>
              <label
                htmlFor="case-text"
                className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-[#ffd21f] mb-2"
              >
                <Flame className="w-4 h-4" />
                {copy.setup.caseLabel}
              </label>
              <textarea
                id="case-text"
                rows={2}
                maxLength={140}
                value={caseText}
                onChange={(e) => {
                  setCaseText(e.target.value);
                  if (error) setError(null);
                }}
                placeholder={copy.setup.casePlaceholder}
                className="w-full rounded-2xl border-2 border-[#0b0410] bg-[#120718] px-3.5 py-2.5 text-sm sm:text-base font-semibold text-[#fff6e5] placeholder:text-[#866e96] focus:outline-none focus:border-[#ffd21f] resize-none"
              />

              <p className="text-[11px] font-bold uppercase tracking-wide text-[#c7b3d6] mt-2.5 mb-2">
                {copy.setup.sampleCasesLabel}
              </p>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_CASES.map((item) => {
                  const targetText = scriptMode === 'roman' ? item.textRoman : item.textHi;
                  const isSelected = caseText.trim() === targetText;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectSample(item.id)}
                      className={`min-h-[38px] rounded-xl border-2 border-[#0b0410] px-3 py-1.5 text-xs sm:text-sm font-extrabold transition cursor-pointer shadow-[2px_2px_0_#0b0410] active:translate-y-0.5 active:shadow-none ${
                        isSelected
                          ? 'bg-[#ffd21f] text-[#120718]'
                          : 'bg-[#2c143a] text-[#fff6e5] hover:bg-[#3c1c4e]'
                      }`}
                    >
                      {scriptMode === 'roman' ? item.labelRoman : item.labelHi}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* Inline Validation Error */}
        {error && (
          <div className="flex items-center gap-2 rounded-xl border-2 border-[#ff2e88] bg-[#ff2e88]/15 px-3 py-2 text-xs sm:text-sm font-bold text-[#ffb0d0]">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Primary Arcade CTA */}
        <button
          type="submit"
          className="w-full min-h-[56px] rounded-2xl border-[3px] border-[#0b0410] bg-gradient-to-r from-[#ff2e88] via-[#ff5c4d] to-[#ffd21f] px-6 py-3.5 text-lg sm:text-xl font-display font-extrabold text-[#120718] shadow-[5px_5px_0_#0b0410] hover:brightness-105 active:translate-y-1 active:shadow-[1px_1px_0_#0b0410] transition flex items-center justify-center gap-2.5 cursor-pointer"
        >
          <Gavel className="w-5 h-5" />
          <span>
            {isJoiningOnline
              ? copy.setup.joinRoomButton
              : isCreatingLobbyStep1
                ? copy.setup.createRoomButton
                : copy.setup.startButton}
          </span>
        </button>

        {/* Subtle media readiness pill */}
        {missingAssetCount > 0 && (
          <p className="text-center text-[11px] font-semibold text-[#c7b3d6]">
            {scriptMode === 'roman'
              ? `Real meme audio loaded! Visuals/gavel pending: ${missingAssetCount}/15 files missing in frontend/public/memes/.`
              : `असली मीम ऑडियो तैयार है! अभी frontend/public/memes/ में ${missingAssetCount}/15 विज़ुअल/गैवल फ़ाइलें बाकी हैं।`}
          </p>
        )}
      </form>
    </section>
  );
}
