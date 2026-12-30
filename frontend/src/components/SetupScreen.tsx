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
  Mic,
  MicOff,
  Sparkles,
  Clock,
  X,
} from 'lucide-react';
import {
  DEFAULT_P1_AVATAR,
  DEFAULT_P2_AVATAR,
  PLAYER_AVATARS,
  getPlayerAvatar,
} from '../../../shared/avatars';
import { DEFAULT_JUDGE_ID, JUDGE_PERSONAS, getJudgePersona } from '../../../shared/judges';
import { DEFAULT_PLAYER_NAMES, SAMPLE_CASES } from '../../../shared/mockJudge';
import type { JudgePersonaId, PlayerAvatarId, RoomLobbyInfo } from '../../../shared/types';
import type { AppCopy, ScriptMode } from '../lib/copy';
import { JUDGE_INTRO_CLIP, playMemeAudio, stopMemeAudio } from '../lib/memeMap';
import { isValidJoinCode, normalizeJoinCode, type RealtimeChannelStatus } from '../lib/realtime';
import {
  hasDevanagari,
  speakJudgeVoice,
  stopJudgeVoice,
  transliterateDevanagariToRoman,
  unlockJudgeAudio,
} from '../lib/speech';
import { useVoiceAutoSubmit } from '../lib/useVoiceAutoSubmit';
import { JudgeAvatarArt, PlayerAvatarArt } from './CourtAvatars';

const MAX_CASE_CHARS = 140;

interface PlayerAvatarPickerGridProps {
  selectedAvatar: PlayerAvatarId;
  accent: 'pink' | 'cyan';
  scriptMode: ScriptMode;
  onSelect: (avatarId: PlayerAvatarId) => void;
  columnsClassName?: string;
}

function PlayerAvatarPickerGrid({
  selectedAvatar,
  accent,
  scriptMode,
  onSelect,
  columnsClassName = 'grid-cols-2 sm:grid-cols-4 gap-2',
}: PlayerAvatarPickerGridProps) {
  const activeClasses =
    accent === 'pink'
      ? 'border-[#FF3F91] bg-[#FF3F91]/20 shadow-[3px_3px_0_#FFD84D]'
      : 'border-[#22E6FF] bg-[#22E6FF]/20 shadow-[3px_3px_0_#FFD84D]';

  return (
    <div className={`grid ${columnsClassName}`}>
      {PLAYER_AVATARS.map((av) => {
        const active = selectedAvatar === av.id;
        const label = scriptMode === 'devanagari' ? av.labelHi : av.labelRoman;
        const tagline = scriptMode === 'devanagari' ? av.taglineHi : av.taglineRoman;
        return (
          <button
            key={av.id}
            type="button"
            onClick={() => onSelect(av.id)}
            title={`${label} — ${tagline}`}
            className={`rounded-lg border-2 overflow-hidden flex flex-col transition cursor-pointer ${
              active
                ? `${activeClasses} -translate-y-0.5`
                : 'border-white/15 bg-[#0A080D] hover:border-white/40'
            }`}
          >
            <PlayerAvatarArt avatarId={av.id} framed={false} className="w-full aspect-[7/5]" />
            <span className="font-mono-label text-[10px] sm:text-[11px] font-bold text-[#F8F5F0] leading-tight px-1 py-1 min-h-[28px] w-full flex items-center justify-center text-center">
              {label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

interface SetupScreenProps {
  scriptMode: ScriptMode;
  copy: AppCopy;
  realtimeAvailable: boolean;
  realtimeStatus?: RealtimeChannelStatus;
  realtimeError?: string | null;
  initialJoinCode?: string;
  initialIntent?: 'start' | 'join';
  initialCaseText?: string | null;
  createdLobby?: RoomLobbyInfo | null;
  partnerConnected?: boolean;
  partnerName?: string;
  partnerAvatar?: PlayerAvatarId;
  waitingForCode?: string | null;
  waitingLobbyInfo?: RoomLobbyInfo | null;
  onCreateOnlineRoom: (roomTag: string) => void;
  onLeaveOnlineLobby: () => void;
  onUpdateGuestProfile?: (profile: { displayName: string; avatarId: PlayerAvatarId }) => void;
  onStart: (data: {
    player1Name: string;
    player2Name: string;
    player1Avatar: PlayerAvatarId;
    player2Avatar: PlayerAvatarId;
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
  initialIntent = 'start',
  initialCaseText = null,
  createdLobby = null,
  partnerConnected = false,
  partnerName,
  partnerAvatar,
  waitingForCode = null,
  waitingLobbyInfo = null,
  onCreateOnlineRoom,
  onLeaveOnlineLobby,
  onUpdateGuestProfile,
  onStart,
  onJoinOnlineRoom,
  onCancelJoin,
}: SetupScreenProps) {
  const defaults = DEFAULT_PLAYER_NAMES[scriptMode];
  const normalizedInitialCode = normalizeJoinCode(initialJoinCode);
  const hasInitialInvite = realtimeAvailable && isValidJoinCode(normalizedInitialCode);

  const [player1Name, setPlayer1Name] = useState(defaults.player1);
  const [player2Name, setPlayer2Name] = useState(defaults.player2);
  const [player1Avatar, setPlayer1Avatar] = useState<PlayerAvatarId>(DEFAULT_P1_AVATAR);
  const [player2Avatar, setPlayer2Avatar] = useState<PlayerAvatarId>(DEFAULT_P2_AVATAR);
  const [caseText, setCaseText] = useState(
    initialCaseText?.trim() ||
      (scriptMode === 'roman' ? SAMPLE_CASES[2].textRoman : SAMPLE_CASES[2].textHi),
  );
  const [playMode, setPlayMode] = useState<'local' | 'online'>(
    createdLobby || hasInitialInvite || initialIntent === 'join' ? 'online' : 'local',
  );
  const [onlineAction, setOnlineAction] = useState<'create' | 'join'>(
    (hasInitialInvite || initialIntent === 'join') && !createdLobby ? 'join' : 'create',
  );
  const [roomTagInput, setRoomTagInput] = useState('');
  const [joinCodeInput, setJoinCodeInput] = useState(normalizedInitialCode);
  const [guestNameInput, setGuestNameInput] = useState(defaults.player2);
  const [guestAvatarInput, setGuestAvatarInput] = useState<PlayerAvatarId>(DEFAULT_P2_AVATAR);
  const [guestSynced, setGuestSynced] = useState(false);

  const [hasConnectedInLobby, setHasConnectedInLobby] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [selectedJudgeId, setSelectedJudgeId] = useState<JudgePersonaId>(DEFAULT_JUDGE_ID);
  const [previewingJudgeId, setPreviewingJudgeId] = useState<JudgePersonaId | null>(null);
  const [micMessage, setMicMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const previewActiveRef = useRef(false);
  const previewSeqRef = useRef(0);
  const submittingRef = useRef(false);
  const hostOverrodeP2NameRef = useRef(false);
  const hostOverrodeP2AvatarRef = useRef(false);

  useEffect(() => {
    if (createdLobby) return;
    if (hasInitialInvite || initialIntent === 'join') {
      setPlayMode('online');
      setOnlineAction('join');
    } else if (initialIntent === 'start') {
      setPlayMode('local');
      setOnlineAction('create');
    }
    setError(null);
  }, [initialIntent, hasInitialInvite, createdLobby]);

  useEffect(
    () => () => {
      if (previewActiveRef.current) {
        previewSeqRef.current += 1;
        previewActiveRef.current = false;
        stopMemeAudio();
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
      if (partnerConnected) {
        setHasConnectedInLobby(true);
      }
    } else {
      setHasConnectedInLobby(false);
      hostOverrodeP2NameRef.current = false;
      hostOverrodeP2AvatarRef.current = false;
    }
  }, [createdLobby, partnerConnected]);

  // Auto-fill Player 2 name & avatar on Host when Guest updates profile after connecting
  useEffect(() => {
    const cleanGuest = partnerName?.trim();
    if (cleanGuest && !hostOverrodeP2NameRef.current) {
      setPlayer2Name(cleanGuest.slice(0, 24));
    }
  }, [partnerName]);

  useEffect(() => {
    if (partnerAvatar && !hostOverrodeP2AvatarRef.current) {
      setPlayer2Avatar(partnerAvatar);
    }
  }, [partnerAvatar]);

  // Sync untouched default names & sample case when switching Hindi / Hinglish
  useEffect(() => {
    const hiDefaults = DEFAULT_PLAYER_NAMES.devanagari;
    const romanDefaults = DEFAULT_PLAYER_NAMES.roman;
    const targetDefaults = DEFAULT_PLAYER_NAMES[scriptMode];

    setPlayer1Name((prev) =>
      prev === hiDefaults.player1 || prev === romanDefaults.player1 ? targetDefaults.player1 : prev,
    );
    setPlayer2Name((prev) =>
      prev === hiDefaults.player2 || prev === romanDefaults.player2 ? targetDefaults.player2 : prev,
    );
    setGuestNameInput((prev) =>
      prev === hiDefaults.player2 || prev === romanDefaults.player2 ? targetDefaults.player2 : prev,
    );
    setCaseText((prev) => {
      const matched = SAMPLE_CASES.find(
        (item) => item.textHi === prev || item.textRoman === prev,
      );
      if (!matched) return prev;
      return scriptMode === 'roman' ? matched.textRoman : matched.textHi;
    });
  }, [scriptMode]);

  const showCaseAndPlayers =
    playMode === 'local' ||
    (playMode === 'online' &&
      onlineAction === 'create' &&
      Boolean(createdLobby) &&
      (partnerConnected || hasConnectedInLobby));

  const launchCourt = (overrideCaseText?: string) => {
    const p1 = player1Name.trim() || defaults.player1;
    const p2 = player2Name.trim() || defaults.player2;
    const trimmedCase = (overrideCaseText ?? caseText).trim();

    if (!p1 || !p2) {
      setError(copy.setup.validationName);
      return;
    }
    if (!trimmedCase) {
      setError(copy.setup.validationCase);
      return;
    }
    if (submittingRef.current) return;
    submittingRef.current = true;
    setError(null);
    previewSeqRef.current += 1;
    previewActiveRef.current = false;
    stopMemeAudio();
    stopJudgeVoice();
    setPreviewingJudgeId(null);
    onStart({
      player1Name: p1.slice(0, 24),
      player2Name: p2.slice(0, 24),
      player1Avatar,
      player2Avatar,
      caseText: trimmedCase.slice(0, MAX_CASE_CHARS),
      judgeId: selectedJudgeId,
      mode: playMode,
    });
  };

  const voiceCase = useVoiceAutoSubmit({
    value: caseText,
    onChange: (next) => {
      setCaseText(next);
      if (error) setError(null);
    },
    maxLength: MAX_CASE_CHARS,
    scriptMode,
    kind: 'case',
    disabled: !showCaseAndPlayers,
    canAutoSubmit: showCaseAndPlayers,
    countdownSeconds: 12,
    onAutoSubmit: (finalText) => {
      launchCourt(finalText);
    },
    onMicError: (code) => {
      if (code === 'unsupported') setMicMessage(copy.court.micUnsupported);
      else if (code === 'denied') setMicMessage(copy.court.micDenied);
      else setMicMessage(copy.court.micError);
    },
  });

  const handleSelectSample = (sampleId: string) => {
    const found = SAMPLE_CASES.find((item) => item.id === sampleId);
    if (!found) return;
    voiceCase.resetVoiceState();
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
    const link = typeof window !== 'undefined' ? `${window.location.origin}/?room=${code}` : code;
    try {
      await navigator.clipboard.writeText(link);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  const syncGuestNow = (nextName: string, nextAvatar: PlayerAvatarId) => {
    if (!waitingForCode || !onUpdateGuestProfile) return;
    onUpdateGuestProfile({
      displayName: nextName.trim().slice(0, 24) || defaults.player2,
      avatarId: nextAvatar,
    });
    setGuestSynced(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    voiceCase.cancelAutoSubmit();
    voiceCase.stopMic();

    if (playMode === 'online' && onlineAction === 'join') {
      if (!realtimeAvailable) {
        setError(copy.setup.onlineUnavailableDesc);
        return;
      }
      const code = normalizeJoinCode(joinCodeInput);
      if (!isValidJoinCode(code)) {
        setError(copy.setup.validationJoinCode);
        return;
      }
      if (submittingRef.current) return;
      submittingRef.current = true;
      setError(null);
      onJoinOnlineRoom(code);
      window.setTimeout(() => {
        submittingRef.current = false;
      }, 600);
      return;
    }

    if (playMode === 'online' && onlineAction === 'create' && !createdLobby) {
      if (!realtimeAvailable) {
        setError(copy.setup.onlineUnavailableDesc);
        return;
      }
      if (submittingRef.current) return;
      submittingRef.current = true;
      const tag = roomTagInput.trim() || 'Court Kalesh';
      setError(null);
      onCreateOnlineRoom(tag.slice(0, 30));
      window.setTimeout(() => {
        submittingRef.current = false;
      }, 600);
      return;
    }

    launchCourt();
  };

  // Guest room screen: show live connection state + Name & Avatar selection AFTER connecting
  if (waitingForCode) {
    const isConnecting = realtimeStatus === 'connecting';
    const isConnected = realtimeStatus === 'subscribed';
    const isFailed = realtimeStatus === 'error' || realtimeStatus === 'closed';

    return (
      <section className="w-full max-w-4xl mx-auto py-3">
        <div className="relative paper-card border-[3px] border-[#0A080D] p-5 sm:p-6 shadow-[8px_8px_0_#22E6FF] space-y-5">
          <span
            aria-hidden="true"
            className="block w-16 h-4 bg-[#E3D1AE] border border-[#0A080D]/25 mx-auto -mt-8 mb-1 -rotate-1"
          />

          <div className="flex flex-col items-center text-center space-y-2">
            <div
              className={`inline-flex items-center justify-center w-12 h-12 rounded-lg border-2 border-[#0A080D] shadow-[3px_3px_0_#FF3F91] ${
                isFailed
                  ? 'bg-[#C82333] text-white'
                  : isConnected
                    ? 'bg-[#6FFFB0] text-[#0A080D]'
                    : 'bg-[#22E6FF] text-[#0A080D]'
              }`}
            >
              {isConnecting ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : isFailed ? (
                <AlertCircle className="w-6 h-6" />
              ) : (
                <Radio className="w-6 h-6 animate-pulse" />
              )}
            </div>

            {waitingLobbyInfo?.roomTag && (
              <span className="inline-flex items-center gap-1.5 rounded border border-[#0A080D] bg-[#FF3F91] px-3 py-0.5 font-mono-label text-[11px] font-bold uppercase tracking-wider text-[#0A080D] -rotate-1">
                <Tag className="w-3.5 h-3.5" />
                <span>{waitingLobbyInfo.roomTag}</span>
              </span>
            )}

            <h2 className="font-editorial text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-[#16111C]">
              {isConnecting
                ? scriptMode === 'devanagari'
                  ? `रूम ${waitingForCode} से जुड़ रहे हैं...`
                  : `Connecting to Room ${waitingForCode}...`
                : isFailed
                  ? scriptMode === 'devanagari'
                    ? `रूम ${waitingForCode} से कनेक्ट नहीं हो पाया`
                    : `Could Not Connect to Room ${waitingForCode}`
                  : copy.setup.waitingHostTitle(waitingForCode)}
            </h2>
            <p className="text-sm font-semibold text-[#362E3E] leading-relaxed max-w-lg">
              {isConnecting
                ? scriptMode === 'devanagari'
                  ? 'लाइव रूम चैनल से कनेक्शन बन रहा है, कृपया थोड़ा इंतज़ार करें...'
                  : 'Joining live courtroom channel—this usually takes a second...'
                : isFailed
                  ? copy.setup.realtimeErrorDesc
                  : copy.setup.waitingHostDesc}
            </p>
          </div>

          {!isFailed && (
            <div className="rounded-xl border-2 border-[#0A080D] bg-[#141119] p-4 space-y-4 text-left text-[#F8F5F0] shadow-[4px_4px_0_#0A080D]">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <p className="font-mono-label text-[11px] font-bold uppercase tracking-wider text-[#22E6FF]">
                    {copy.setup.guestProfileTitle}
                  </p>
                  <p className="text-xs text-[#AAA2B0] mt-0.5">{copy.setup.guestProfileDesc}</p>
                </div>
                {guestSynced && (
                  <span className="inline-flex items-center gap-1 rounded border border-[#6FFFB0]/50 bg-[#6FFFB0]/15 px-2 py-0.5 font-mono-label text-[10px] font-bold uppercase text-[#8affc1]">
                    <Check className="w-3 h-3" />
                    <span>{copy.setup.guestProfileSynced}</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <PlayerAvatarArt avatarId={guestAvatarInput} className="w-24 h-[68px] sm:w-28 sm:h-20" />
                <div className="flex-1 min-w-0">
                  <label
                    htmlFor="connected-guest-name"
                    className="block font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#AAA2B0] mb-1"
                  >
                    {copy.setup.player2Label}
                  </label>
                  <input
                    id="connected-guest-name"
                    type="text"
                    maxLength={24}
                    value={guestNameInput}
                    onChange={(e) => {
                      const next = e.target.value;
                      setGuestNameInput(next);
                      syncGuestNow(next, guestAvatarInput);
                    }}
                    placeholder={copy.setup.guestNamePlaceholder}
                    className="w-full min-h-[42px] rounded-md border border-white/20 bg-[#0A080D] px-3 py-2 text-sm font-bold text-[#F8F5F0] placeholder:text-[#6e6675] focus:outline-none focus:border-[#22E6FF]"
                  />
                </div>
              </div>

              <div>
                <p className="font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#FFD84D] mb-2">
                  {copy.setup.avatarLabel}
                </p>
                <PlayerAvatarPickerGrid
                  selectedAvatar={guestAvatarInput}
                  accent="cyan"
                  scriptMode={scriptMode}
                  columnsClassName="grid-cols-2 sm:grid-cols-4 gap-2.5"
                  onSelect={(id) => {
                    setGuestAvatarInput(id);
                    syncGuestNow(guestNameInput, id);
                  }}
                />
              </div>
            </div>
          )}

          {isFailed && (
            <div className="rounded border-2 border-[#C82333] bg-[#C82333]/10 px-3 py-2.5 text-xs font-bold text-[#B61D2E] text-left space-y-2">
              <p>
                {copy.setup.realtimeErrorDesc}
                {realtimeError ? ` (${realtimeError})` : ''}
              </p>
              <button
                type="button"
                onClick={() => onJoinOnlineRoom(waitingForCode, guestNameInput)}
                className="inline-flex items-center gap-1.5 rounded border-2 border-[#0A080D] bg-[#FFD84D] px-3 py-1.5 font-mono-label text-[11px] font-extrabold uppercase text-[#0A080D] cursor-pointer"
              >
                <span>{scriptMode === 'devanagari' ? 'दोबारा कोशिश करें' : 'Retry Connection'}</span>
              </button>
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
  const isWaitingForPartnerAfterCode =
    playMode === 'online' && onlineAction === 'create' && Boolean(createdLobby) && !showCaseAndPlayers;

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
    unlockJudgeAudio();
    if (previewingJudgeId === judgeId) {
      previewSeqRef.current += 1;
      previewActiveRef.current = false;
      stopMemeAudio();
      stopJudgeVoice();
      setPreviewingJudgeId(null);
      return;
    }
    const seq = previewSeqRef.current + 1;
    previewSeqRef.current = seq;
    const persona = getJudgePersona(judgeId);
    const sample =
      scriptMode === 'devanagari' ? persona.sampleGreetingHi : persona.sampleGreetingRoman;
    stopJudgeVoice();
    previewActiveRef.current = true;
    setPreviewingJudgeId(judgeId);
    playMemeAudio(
      JUDGE_INTRO_CLIP.path,
      JUDGE_INTRO_CLIP.volume,
      false,
      undefined,
      () => {
        if (previewSeqRef.current !== seq || !previewActiveRef.current) return;
        speakJudgeVoice(sample, {
          enabled: true,
          muted: false,
          judgeId,
          scriptMode,
          onStart: () => {
            if (previewSeqRef.current !== seq) return;
            previewActiveRef.current = true;
            setPreviewingJudgeId(judgeId);
          },
          onEnd: () => {
            if (previewSeqRef.current !== seq) return;
            previewActiveRef.current = false;
            setPreviewingJudgeId((curr) => (curr === judgeId ? null : curr));
          },
        });
      },
      JUDGE_INTRO_CLIP.maxDurationMs,
    );
  };

  return (
    <section className="w-full space-y-4">
      {/* Editorial Hero Header matching Landing Page */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.75fr] gap-4 items-center">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#1C1721] px-3 py-1 font-mono-label text-[11px] font-semibold uppercase tracking-wider text-[#F8F5F0]">
              <span className="w-2 h-2 rounded-full bg-[#FF3F91] animate-pulse" />
              <span>{scriptMode === 'devanagari' ? 'केस फाइलिंग' : 'CASE SETUP'}</span>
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

        {/* Selected Judge Bench Peek Card with matching Judge Avatar */}
        <div className="hidden sm:flex items-center gap-3.5 rounded-xl border border-white/15 bg-[#141119] p-3.5 shadow-[5px_5px_0_#0A080D]">
          <JudgeAvatarArt judgeId={selectedJudgeId} className="w-20 h-20" />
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
        className={`grid gap-4 items-start ${
          showCaseAndPlayers
            ? 'grid-cols-1 lg:grid-cols-[1.32fr_0.68fr]'
            : 'grid-cols-1 max-w-2xl mx-auto'
        }`}
      >
        {/* LEFT PANEL — Mode, Room Code Lobby, Litigants + Avatars, Judge Selector */}
        <div className="rounded-xl border border-white/15 bg-[#141119] p-3 sm:p-4 shadow-[6px_6px_0_#0A080D] space-y-4">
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

          {/* Step 1 of Create Room: Optional Room Tag -> Instant 4-digit Code */}
          {isCreatingLobbyStep1 && (
            <div className="rounded-lg border-2 border-[#FF3F91]/60 bg-[#1C1721] p-4 space-y-2.5">
              <label
                htmlFor="room-tag"
                className="flex items-center gap-1.5 font-mono-label text-xs font-bold uppercase tracking-wider text-[#FFD84D]"
              >
                <Tag className="w-3.5 h-3.5" />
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

          {/* Step 2 of Create Room: Torn-Paper Summons Code Card FIRST */}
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
                    partnerConnected || hasConnectedInLobby
                      ? 'border-[#1B7F4B] bg-[#1B7F4B]/15 text-[#115732]'
                      : 'border-[#0A080D]/30 bg-[#FAF4E8] text-[#362E3E]'
                  }`}
                >
                  <Radio
                    className={`w-3.5 h-3.5 shrink-0 ${
                      partnerConnected || hasConnectedInLobby
                        ? 'text-[#1B7F4B]'
                        : 'text-[#B61D2E] animate-pulse'
                    }`}
                  />
                  <span>
                    {partnerConnected || hasConnectedInLobby
                      ? copy.setup.connectedTeammateReady(partnerName)
                      : copy.setup.partnerWaitingLobby(createdLobby.joinCode)}
                  </span>
                </div>
              )}

              {isWaitingForPartnerAfterCode && (
                <div className="rounded border border-dashed border-[#0A080D]/35 bg-[#FAF4E8]/80 px-3 py-2.5 text-center space-y-0.5">
                  <p className="font-mono-label text-[11px] font-extrabold uppercase text-[#16111C]">
                    {copy.setup.waitingPartnerBannerTitle}
                  </p>
                  <p className="text-xs font-medium text-[#5A4E63]">
                    {copy.setup.waitingPartnerBannerDesc(createdLobby.joinCode)}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Join Room (Guest): Explain room code + clearly labelled input + validation */}
          {isJoiningOnline && (
            <div className="rounded-lg border-2 border-[#22E6FF]/70 bg-[#1C1721] p-4 space-y-3">
              {!realtimeAvailable ? (
                <div className="space-y-3">
                  <div className="flex items-start gap-2 text-xs sm:text-sm font-semibold text-[#FFD84D]">
                    <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                    <p>{copy.setup.onlineUnavailableDesc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPlayMode('local');
                      setOnlineAction('create');
                      setError(null);
                    }}
                    className="w-full min-h-[44px] rounded-md border-2 border-[#0A080D] bg-[#FFD84D] px-4 py-2 text-sm font-bold uppercase tracking-wide text-[#0A080D] shadow-[3px_3px_0_#FF3F91] cursor-pointer"
                  >
                    {scriptMode === 'devanagari'
                      ? 'एक फ़ोन (Pass & Play) से खेलें'
                      : 'Play Pass & Play (1 Phone) Instead'}
                  </button>
                </div>
              ) : (
                <>
                  <div>
                    <label
                      htmlFor="join-code"
                      className="flex items-center gap-1.5 font-mono-label text-xs font-bold uppercase tracking-wider text-[#22E6FF] mb-1.5"
                    >
                      <KeyRound className="w-4 h-4" />
                      <span>{copy.setup.joinCodeLabel}</span>
                    </label>
                    <p className="text-xs text-[#AAA2B0] mb-2.5">
                      {scriptMode === 'devanagari'
                        ? 'आपके दोस्त ने जो 4-अंक का रूम कोड या इनवाइट लिंक शेयर किया है, वह यहाँ डालें।'
                        : 'Ask your friend (Host) to choose Online Room -> Start New Room and share their 4-character Room Code or invite link.'}
                    </p>
                    <input
                      id="join-code"
                      type="text"
                      inputMode="text"
                      autoCapitalize="characters"
                      autoComplete="off"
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
                  <p className="text-xs font-medium text-[#AAA2B0]">
                    {scriptMode === 'devanagari'
                      ? 'रूम से जुड़ने के बाद आप अपना नाम और अवतार चुन सकेंगे।'
                      : 'Once connected, you will pick your player name and character avatar while waiting for the Host.'}
                  </p>
                </>
              )}
            </div>
          )}

          {/* Fighter Select: Both Player Names + Court Kalesh Theme Avatars */}
          {showCaseAndPlayers && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono-label text-[11px] font-bold uppercase tracking-widest text-[#FF3F91]">
                  02 // {scriptMode === 'devanagari' ? 'नाम और अवतार चुनें' : 'NAMES & AVATARS'}
                </p>
                <span className="font-mono-label text-[10px] uppercase tracking-wider text-[#AAA2B0]">
                  2 PLAYERS
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Player 1 Card */}
                <div className="rounded-lg border-2 border-[#FF3F91]/80 bg-[#1C1721] p-2.5 sm:p-3 shadow-[3px_3px_0_#0A080D] space-y-2.5">
                  <div className="flex items-center gap-3">
                    <PlayerAvatarArt avatarId={player1Avatar} className="w-24 h-[68px] xl:w-28 xl:h-20" />
                    <div className="flex-1 min-w-0">
                      <label
                        htmlFor="p1-name"
                        className="flex items-center justify-between gap-1 font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#FF3F91] mb-1"
                      >
                        <span className="truncate">{copy.setup.player1Label}</span>
                        <span className="text-[#AAA2B0] shrink-0">P1</span>
                      </label>
                      <input
                        id="p1-name"
                        type="text"
                        maxLength={24}
                        value={player1Name}
                        onChange={(e) => setPlayer1Name(e.target.value)}
                        placeholder={copy.setup.player1Placeholder}
                        className="w-full min-h-[40px] rounded-md border border-white/15 bg-[#0A080D] px-2.5 py-1.5 text-sm font-bold text-[#F8F5F0] placeholder:text-[#6e6675] focus:outline-none focus:border-[#FF3F91]"
                      />
                    </div>
                  </div>

                  <p className="text-[11px] font-semibold text-[#FFD84D] leading-snug">
                    <span className="font-bold">
                      {scriptMode === 'devanagari'
                        ? getPlayerAvatar(player1Avatar, DEFAULT_P1_AVATAR).labelHi
                        : getPlayerAvatar(player1Avatar, DEFAULT_P1_AVATAR).labelRoman}
                      :
                    </span>{' '}
                    <span className="text-[#AAA2B0]">
                      {scriptMode === 'devanagari'
                        ? getPlayerAvatar(player1Avatar, DEFAULT_P1_AVATAR).taglineHi
                        : getPlayerAvatar(player1Avatar, DEFAULT_P1_AVATAR).taglineRoman}
                    </span>
                  </p>

                  <div>
                    <p className="font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#AAA2B0] mb-1.5">
                      {copy.setup.avatarLabel} ({PLAYER_AVATARS.length})
                    </p>
                    <PlayerAvatarPickerGrid
                      selectedAvatar={player1Avatar}
                      accent="pink"
                      scriptMode={scriptMode}
                      onSelect={setPlayer1Avatar}
                    />
                  </div>
                </div>

                {/* Player 2 Card */}
                <div className="rounded-lg border-2 border-[#22E6FF]/80 bg-[#1C1721] p-2.5 sm:p-3 shadow-[3px_3px_0_#0A080D] space-y-2.5">
                  <div className="flex items-center gap-3">
                    <PlayerAvatarArt avatarId={player2Avatar} className="w-24 h-[68px] xl:w-28 xl:h-20" />
                    <div className="flex-1 min-w-0">
                      <label
                        htmlFor="p2-name"
                        className="flex items-center justify-between gap-1 font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#22E6FF] mb-1"
                      >
                        <span className="truncate">{copy.setup.player2Label}</span>
                        <span className="text-[#AAA2B0] shrink-0">P2</span>
                      </label>
                      <input
                        id="p2-name"
                        type="text"
                        maxLength={24}
                        value={player2Name}
                        onChange={(e) => {
                          hostOverrodeP2NameRef.current = true;
                          setPlayer2Name(e.target.value);
                        }}
                        placeholder={copy.setup.player2Placeholder}
                        className="w-full min-h-[40px] rounded-md border border-white/15 bg-[#0A080D] px-2.5 py-1.5 text-sm font-bold text-[#F8F5F0] placeholder:text-[#6e6675] focus:outline-none focus:border-[#22E6FF]"
                      />
                    </div>
                  </div>

                  <p className="text-[11px] font-semibold text-[#22E6FF] leading-snug">
                    <span className="font-bold">
                      {scriptMode === 'devanagari'
                        ? getPlayerAvatar(player2Avatar, DEFAULT_P2_AVATAR).labelHi
                        : getPlayerAvatar(player2Avatar, DEFAULT_P2_AVATAR).labelRoman}
                      :
                    </span>{' '}
                    <span className="text-[#AAA2B0]">
                      {scriptMode === 'devanagari'
                        ? getPlayerAvatar(player2Avatar, DEFAULT_P2_AVATAR).taglineHi
                        : getPlayerAvatar(player2Avatar, DEFAULT_P2_AVATAR).taglineRoman}
                    </span>
                  </p>

                  <div>
                    <p className="font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#AAA2B0] mb-1.5">
                      {copy.setup.avatarLabel} ({PLAYER_AVATARS.length})
                    </p>
                    <PlayerAvatarPickerGrid
                      selectedAvatar={player2Avatar}
                      accent="cyan"
                      scriptMode={scriptMode}
                      onSelect={(id) => {
                        hostOverrodeP2AvatarRef.current = true;
                        setPlayer2Avatar(id);
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Judge Persona Selector + Name-Matched Judge Avatars + Voice Preview */}
          {showCaseAndPlayers && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono-label text-[11px] font-bold uppercase tracking-widest text-[#FFD84D]">
                  03 // {copy.setup.judgeSelectorLabel}
                </p>
                <span className="font-mono-label text-[10px] uppercase tracking-wider text-[#AAA2B0]">
                  {JUDGE_PERSONAS.length} JUDGES & AVATARS
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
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
                          previewSeqRef.current += 1;
                          previewActiveRef.current = false;
                          stopMemeAudio();
                          stopJudgeVoice();
                          setPreviewingJudgeId(null);
                        }
                      }}
                      className={`rounded-lg border-2 p-2 flex flex-col items-center gap-1.5 text-center transition cursor-pointer ${
                        isSelected
                          ? 'border-[#FFD84D] bg-[#FFD84D] text-[#0A080D] shadow-[3px_3px_0_#FF3F91] -translate-y-0.5'
                          : 'border-white/15 bg-[#0A080D] text-[#F8F5F0] hover:border-white/35'
                      }`}
                    >
                      <JudgeAvatarArt judgeId={persona.id} className="w-12 h-12" />
                      <span className="text-[11px] font-extrabold leading-tight line-clamp-2">
                        {label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-lg border border-[#FFD84D]/50 bg-[#1C1721] p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <JudgeAvatarArt judgeId={selectedJudgeId} className="w-11 h-11" />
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
          {!showCaseAndPlayers && !isWaitingForPartnerAfterCode && (!isJoiningOnline || realtimeAvailable) && (
            <div className="space-y-3 pt-1">
              {error && (
                <div className="flex items-center gap-2 rounded-md border-2 border-[#FF3F91] bg-[#FF3F91]/15 px-3 py-2 text-xs sm:text-sm font-bold text-[#ffb0d0]">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={!realtimeAvailable}
                className="group w-full min-h-[54px] rounded-md bg-[#FFD84D] px-6 py-3.5 text-base sm:text-lg font-editorial font-extrabold uppercase tracking-wide text-[#0A080D] border-2 border-[#0A080D] shadow-[4px_4px_0_#FF3F91] hover:-translate-y-0.5 hover:bg-[#ffe170] hover:shadow-[6px_6px_0_#FF3F91] active:translate-y-0.5 active:shadow-none transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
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

        {/* RIGHT PANEL — Exhibit A: Kalesh Ka Point (Voice Auto-Write + Auto-Correct + 12s Auto-Submit) */}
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
                    04 // {scriptMode === 'devanagari' ? 'कलेश का पॉइंट' : "TODAY'S DISPUTE"}
                  </p>
                  <label
                    htmlFor="case-text"
                    className="flex items-center gap-1.5 font-editorial text-lg sm:text-xl font-extrabold uppercase tracking-tight text-[#16111C] mt-0.5"
                  >
                    <Flame className="w-4 h-4 text-[#B61D2E]" />
                    <span>{copy.setup.caseLabel}</span>
                  </label>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {voiceCase.autoCorrected && (
                    <span className="inline-flex items-center gap-1 border border-[#1B7F4B] bg-[#1B7F4B]/15 px-2 py-0.5 font-mono-label text-[9px] font-extrabold uppercase text-[#115732]">
                      <Sparkles className="w-3 h-3" />
                      <span>{copy.setup.voiceAutoCorrectedBadge}</span>
                    </span>
                  )}
                  <span className="border-2 border-[#C82333] bg-[#C82333]/10 px-2 py-0.5 font-mono-label text-[10px] font-black uppercase tracking-wider text-[#B61D2E] -rotate-3">
                    EXHIBIT A
                  </span>
                </div>
              </div>

              <textarea
                id="case-text"
                rows={3}
                maxLength={MAX_CASE_CHARS}
                value={caseText}
                onChange={(e) => {
                  voiceCase.notifyManualEdit();
                  setCaseText(e.target.value.slice(0, MAX_CASE_CHARS));
                  if (error) setError(null);
                }}
                placeholder={copy.setup.casePlaceholder}
                className="w-full rounded-md border-2 border-[#0A080D] bg-[#FAF4E8] px-3.5 py-2.5 text-sm sm:text-base font-bold text-[#16111C] placeholder:text-[#7a6f82] focus:outline-none focus:ring-2 focus:ring-[#FF3F91] resize-none shadow-[2px_2px_0_rgba(10,8,13,0.15)]"
              />

              {/* Voice Auto-Write Controls */}
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={!voiceCase.speechSupported}
                  onClick={() => {
                    setMicMessage(null);
                    setError(null);
                    voiceCase.toggleMic();
                  }}
                  className={`min-h-[38px] rounded-md border-2 border-[#0A080D] px-3 py-1.5 font-mono-label text-[11px] font-extrabold uppercase tracking-wide flex items-center gap-1.5 shadow-[2px_2px_0_#0A080D] cursor-pointer transition disabled:opacity-45 disabled:cursor-not-allowed ${
                    voiceCase.listening
                      ? 'bg-[#FF3F91] text-[#0A080D] animate-pulse'
                      : 'bg-[#22E6FF] text-[#0A080D] hover:-translate-y-0.5'
                  }`}
                >
                  {voiceCase.listening ? (
                    <>
                      <MicOff className="w-3.5 h-3.5" />
                      <span>{copy.court.micStop}</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5" />
                      <span>{copy.setup.voiceAutoWriteButton}</span>
                    </>
                  )}
                </button>

                <span className="font-mono-label text-[11px] font-bold text-[#5A4E63] tabular-nums">
                  {caseText.length}/{MAX_CASE_CHARS}
                </span>
              </div>

              {voiceCase.isPolishing && (
                <div className="mt-2 flex items-center gap-2 rounded border-2 border-[#0A080D] bg-[#FFD84D]/35 px-3 py-1.5 text-xs font-bold text-[#16111C]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                  <span>{copy.setup.voicePolishingLabel}</span>
                </div>
              )}

              {voiceCase.secondsToAutoSubmit !== null && !voiceCase.isPolishing && (
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-md border-2 border-[#0A080D] bg-[#22E6FF]/35 px-3 py-2 text-xs font-bold text-[#16111C] shadow-[2px_2px_0_#0A080D]">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 animate-pulse shrink-0" />
                    <span>{copy.setup.autoSubmitCountdown(voiceCase.secondsToAutoSubmit)}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={voiceCase.cancelAutoSubmit}
                      className="rounded border border-[#0A080D] bg-[#FAF4E8] px-2 py-0.5 font-mono-label text-[10px] font-extrabold uppercase text-[#16111C] cursor-pointer flex items-center gap-1"
                    >
                      <X className="w-3 h-3" />
                      <span>{copy.setup.autoSubmitCancel}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        voiceCase.cancelAutoSubmit();
                        launchCourt();
                      }}
                      className="rounded border border-[#0A080D] bg-[#FFD84D] px-2 py-0.5 font-mono-label text-[10px] font-extrabold uppercase text-[#0A080D] cursor-pointer"
                    >
                      {copy.setup.autoSubmitSendNow}
                    </button>
                  </div>
                </div>
              )}

              {voiceCase.autoPausedByEdit && (
                <p className="mt-1.5 text-[11px] font-bold text-[#5A4E63]">
                  {copy.setup.autoSubmitPausedByEdit}
                </p>
              )}

              {scriptMode === 'roman' && hasDevanagari(caseText) && (
                <div className="mt-2 flex items-center justify-between gap-2 rounded border border-[#0A080D]/40 bg-[#FAF4E8] px-2.5 py-1.5 text-[11px] font-bold text-[#16111C]">
                  <span>Hindi script detected — keep editing or convert to Roman Hinglish.</span>
                  <button
                    type="button"
                    onClick={() =>
                      setCaseText((prev) =>
                        transliterateDevanagariToRoman(prev).slice(0, MAX_CASE_CHARS),
                      )
                    }
                    className="shrink-0 rounded border border-[#0A080D] bg-[#22E6FF] px-2 py-0.5 font-mono-label text-[10px] font-extrabold uppercase text-[#0A080D] cursor-pointer"
                  >
                    Convert to Roman
                  </button>
                </div>
              )}

              {micMessage && (
                <p className="mt-2 text-xs font-bold text-[#B61D2E] bg-[#C82333]/10 border border-[#C82333]/40 rounded px-2.5 py-1.5 flex items-center gap-1.5">
                  <MicOff className="w-3.5 h-3.5 shrink-0" />
                  <span>{micMessage}</span>
                </p>
              )}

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
