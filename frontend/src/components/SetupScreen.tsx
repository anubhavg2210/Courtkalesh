import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Copy,
  Flame,
  Gavel,
  KeyRound,
  Link2,
  Loader2,
  Lock,
  Mic,
  MicOff,
  Pencil,
  Radio,
  Sparkles,
  Square,
  Tag,
  UserCheck,
  Users,
  Volume2,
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

export type SetupViewMode = 'pass_play' | 'join_code' | 'host_lobby' | 'guest_lobby';

interface PlayerAvatarPickerGridProps {
  selectedAvatar: PlayerAvatarId;
  accent: 'gold' | 'cyan' | 'pink';
  scriptMode: ScriptMode;
  onSelect: (avatarId: PlayerAvatarId) => void;
  columnsClassName?: string;
}

function PlayerAvatarPickerGrid({
  selectedAvatar,
  accent,
  scriptMode,
  onSelect,
  columnsClassName = 'grid-cols-2 sm:grid-cols-4 gap-2.5',
}: PlayerAvatarPickerGridProps) {
  const activeClasses =
    accent === 'cyan'
      ? 'border-[#22E6FF] bg-[#22E6FF]/15 ring-2 ring-[#22E6FF]/60'
      : accent === 'pink'
        ? 'border-[#FF3F91] bg-[#FF3F91]/15 ring-2 ring-[#FF3F91]/60'
        : 'border-[#FFD84D] bg-[#E8B84B]/20 ring-2 ring-[#FFD84D]/70';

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
            aria-pressed={active}
            onClick={() => onSelect(av.id)}
            title={`${label} — ${tagline}`}
            className={`rounded-xl border-2 overflow-hidden flex flex-col transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D] ${
              active
                ? `${activeClasses} -translate-y-0.5`
                : 'border-white/15 bg-[#120B0A] hover:border-[#E8B84B]/60'
            }`}
          >
            <PlayerAvatarArt avatarId={av.id} framed={false} className="w-full aspect-[7/5]" />
            <span className="font-mono-label text-[10px] sm:text-[11px] font-bold text-[#FAF4E8] leading-tight px-1.5 py-1.5 min-h-[28px] w-full flex items-center justify-center text-center">
              {label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

interface SetupScreenProps {
  viewMode: SetupViewMode;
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
  partnerAvatar?: PlayerAvatarId;
  waitingForCode?: string | null;
  waitingLobbyInfo?: RoomLobbyInfo | null;
  onBackToModes: () => void;
  onSwitchToHostLobby: () => void;
  onSwitchToPassPlay: () => void;
  onCreateOnlineRoom: (roomTag: string, hostName?: string, hostAvatar?: PlayerAvatarId) => void;
  onLeaveOnlineLobby: () => void;
  onUpdateHostProfile?: (profile: { displayName: string; avatarId: PlayerAvatarId }) => void;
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
  viewMode,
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
  partnerAvatar,
  waitingForCode = null,
  waitingLobbyInfo = null,
  onBackToModes,
  onSwitchToHostLobby,
  onSwitchToPassPlay,
  onCreateOnlineRoom,
  onLeaveOnlineLobby,
  onUpdateHostProfile,
  onUpdateGuestProfile,
  onStart,
  onJoinOnlineRoom,
  onCancelJoin,
}: SetupScreenProps) {
  const defaults = DEFAULT_PLAYER_NAMES[scriptMode];
  const normalizedInitialCode = normalizeJoinCode(initialJoinCode);

  const [player1Name, setPlayer1Name] = useState(defaults.player1);
  const [player2Name, setPlayer2Name] = useState(defaults.player2);
  const [player1Avatar, setPlayer1Avatar] = useState<PlayerAvatarId>(DEFAULT_P1_AVATAR);
  const [player2Avatar, setPlayer2Avatar] = useState<PlayerAvatarId>(DEFAULT_P2_AVATAR);
  const [activeAvatarSlot, setActiveAvatarSlot] = useState<'player1' | 'player2'>('player1');
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  const [caseText, setCaseText] = useState(
    initialCaseText?.trim() ||
      (scriptMode === 'roman' ? SAMPLE_CASES[2].textRoman : SAMPLE_CASES[2].textHi),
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
    setError(null);
    submittingRef.current = false;
  }, [viewMode]);

  useEffect(() => {
    if (!showAvatarPicker) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowAvatarPicker(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showAvatarPicker]);

  useEffect(() => {
    if (initialCaseText?.trim()) {
      setCaseText(initialCaseText.trim());
    }
  }, [initialCaseText]);

  useEffect(() => {
    if (createdLobby) {
      if (partnerConnected) {
        setHasConnectedInLobby(true);
      }
    } else {
      setHasConnectedInLobby(false);
      hostOverrodeP2NameRef.current = false;
      hostOverrodeP2AvatarRef.current = false;
    }
  }, [createdLobby, partnerConnected]);

  // Sync Guest updates onto Host Lobby Opponent card
  useEffect(() => {
    if (viewMode !== 'host_lobby') return;
    const cleanGuest = partnerName?.trim();
    if (cleanGuest && !hostOverrodeP2NameRef.current) {
      setPlayer2Name(cleanGuest.slice(0, 24));
    }
  }, [partnerName, viewMode]);

  useEffect(() => {
    if (viewMode !== 'host_lobby') return;
    if (partnerAvatar && !hostOverrodeP2AvatarRef.current) {
      setPlayer2Avatar(partnerAvatar);
    }
  }, [partnerAvatar, viewMode]);

  // Sync default names & preset disputes when switching Hinglish / Hindi toggle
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

  const stopPreviewAudio = () => {
    previewSeqRef.current += 1;
    previewActiveRef.current = false;
    stopMemeAudio();
    stopJudgeVoice();
    setPreviewingJudgeId(null);
  };

  const launchCourt = (mode: 'local' | 'online', overrideCaseText?: string) => {
    const p1 = player1Name.trim();
    const p2 = player2Name.trim();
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
    stopPreviewAudio();

    onStart({
      player1Name: p1.slice(0, 24),
      player2Name: p2.slice(0, 24),
      player1Avatar,
      player2Avatar,
      caseText: trimmedCase.slice(0, MAX_CASE_CHARS),
      judgeId: selectedJudgeId,
      mode,
    });
  };

  const canVoiceSubmitDispute =
    viewMode === 'pass_play' ||
    (viewMode === 'host_lobby' && Boolean(createdLobby) && (partnerConnected || hasConnectedInLobby));

  const voiceCase = useVoiceAutoSubmit({
    value: caseText,
    onChange: (next) => {
      setCaseText(next);
      if (error) setError(null);
    },
    maxLength: MAX_CASE_CHARS,
    scriptMode,
    kind: 'case',
    disabled: !canVoiceSubmitDispute,
    canAutoSubmit: canVoiceSubmitDispute,
    countdownSeconds: 12,
    onAutoSubmit: (finalText) => {
      launchCourt(viewMode === 'host_lobby' ? 'online' : 'local', finalText);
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

  const syncHostNow = (nextName: string, nextAvatar: PlayerAvatarId) => {
    if (!createdLobby || !onUpdateHostProfile) return;
    onUpdateHostProfile({
      displayName: nextName.trim().slice(0, 24) || defaults.player1,
      avatarId: nextAvatar,
    });
  };

  const handlePreviewJudgeVoice = (judgeId: JudgePersonaId) => {
    unlockJudgeAudio();
    if (previewingJudgeId === judgeId) {
      stopPreviewAudio();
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

  const activeJudge = getJudgePersona(selectedJudgeId);
  const activeJudgeName = scriptMode === 'devanagari' ? activeJudge.nameHi : activeJudge.nameRoman;
  const activeJudgeTagline =
    scriptMode === 'devanagari' ? activeJudge.taglineHi : activeJudge.taglineRoman;
  const activeJudgeBadge =
    scriptMode === 'devanagari' ? activeJudge.archetypeBadgeHi : activeJudge.archetypeBadgeRoman;

  // Shared Judge Picker Grid (Featured preview ABOVE + all 5 judges cleanly in 1 row below)
  const renderJudgePicker = () => (
    <div className="space-y-3">
      {/* Featured Selected Judge Preview (mirrors player preview on the left) */}
      <div className="rounded-xl border border-[#E8B84B]/30 bg-[#140B09]/90 p-2.5 sm:p-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="rounded-xl border-2 border-[#F3C65F]/80 p-0.5 shadow-[0_8px_18px_rgba(0,0,0,0.5)] shrink-0">
            <JudgeAvatarArt judgeId={selectedJudgeId} className="w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-lg" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-editorial text-sm sm:text-base font-extrabold text-[#FAF4E8] truncate">
                {activeJudgeName}
              </span>
              <span className="rounded bg-[#2A1B17] border border-[#E8B84B]/40 px-1.5 py-0.5 font-mono-label text-[9px] font-bold uppercase text-[#F3C65F]">
                {activeJudgeBadge}
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-[#CBB8AC] leading-snug line-clamp-2">
              {activeJudgeTagline}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => handlePreviewJudgeVoice(selectedJudgeId)}
          className={`shrink-0 min-h-[34px] rounded-full border px-3 py-1 font-mono-label text-[10px] font-bold uppercase tracking-wide flex items-center gap-1.5 cursor-pointer transition ${
            previewingJudgeId === selectedJudgeId
              ? 'border-[#FFD84D] bg-[#9B1D2C] text-[#FAF4E8]'
              : 'border-[#E8B84B]/45 bg-[#2A1B17] text-[#F5D67B] hover:border-[#FFD84D]'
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
              <span className="hidden sm:inline">{copy.setup.testVoiceButton}</span>
              <span className="sm:hidden">Voice</span>
            </>
          )}
        </button>
      </div>

      {/* All 5 Judges tightly in ONE row */}
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
        {JUDGE_PERSONAS.map((persona) => {
          const isSelected = persona.id === selectedJudgeId;
          const shortRoman =
            persona.id === 'mantri'
              ? 'Chai-Pe-Charcha'
              : persona.nameRoman;
          const label = scriptMode === 'devanagari' ? persona.nameHi : shortRoman;
          return (
            <button
              key={persona.id}
              type="button"
              aria-pressed={isSelected}
              title={`${scriptMode === 'devanagari' ? persona.nameHi : persona.nameRoman} — ${scriptMode === 'devanagari' ? persona.taglineHi : persona.taglineRoman}`}
              onClick={() => {
                setSelectedJudgeId(persona.id);
                if (previewingJudgeId && previewingJudgeId !== persona.id) {
                  stopPreviewAudio();
                }
              }}
              className={`rounded-xl border-2 p-1.5 flex flex-col items-center gap-1 text-center transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D] ${
                isSelected
                  ? 'border-[#F3C65F] bg-gradient-to-b from-[#3E271C] to-[#231410] text-[#FFF0B8] shadow-[0_0_20px_rgba(243,198,95,0.48)] -translate-y-0.5'
                  : 'border-[#E8B84B]/20 bg-[#140B09]/85 text-[#E5D7CE] hover:border-[#E8B84B]/60'
              }`}
            >
              <JudgeAvatarArt judgeId={persona.id} className="w-full aspect-square rounded-lg" />
              <span className="text-[10px] sm:text-[11px] font-bold leading-tight min-h-[26px] flex items-center justify-center">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  // Shared Dispute Input Box (compact wood-framed strip fitting cleanly above the fold)
  const renderDisputeSection = () => (
    <div className="rounded-xl border border-[#E8B84B]/28 bg-[#160D0B]/92 px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-[0_8px_22px_rgba(0,0,0,0.4)] space-y-2">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          <label
            htmlFor="case-text"
            className="flex items-center gap-1.5 font-editorial text-xs sm:text-sm font-extrabold uppercase tracking-tight text-[#F5D67B] shrink-0"
          >
            <Flame className="w-3.5 h-3.5 text-[#E8B84B]" />
            <span>{copy.setup.caseLabel}</span>
          </label>
          <div className="flex flex-wrap items-center gap-1.5">
            {SAMPLE_CASES.map((item) => {
              const targetText = scriptMode === 'roman' ? item.textRoman : item.textHi;
              const isSelected = caseText.trim() === targetText;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSample(item.id)}
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition cursor-pointer ${
                    isSelected
                      ? 'border-[#F3C65F] bg-[#E8B84B] text-[#140B09]'
                      : 'border-white/15 bg-[#241613] text-[#E5D7CE] hover:border-[#E8B84B]/60'
                  }`}
                >
                  {scriptMode === 'roman' ? item.labelRoman : item.labelHi}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {voiceCase.autoCorrected && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#6FFFB0]/45 bg-[#1B7F4B]/25 px-2 py-0.5 font-mono-label text-[9px] font-bold uppercase text-[#9effc7]">
              <Sparkles className="w-3 h-3" />
              <span>{copy.setup.voiceAutoCorrectedBadge}</span>
            </span>
          )}
          <span className="font-mono-label text-[10px] font-bold text-[#BFB0A6] tabular-nums">
            {caseText.length}/{MAX_CASE_CHARS}
          </span>
        </div>
      </div>

      {/* Compact single-row input with inline Mic button */}
      <div className="relative">
        <input
          id="case-text"
          type="text"
          maxLength={MAX_CASE_CHARS}
          value={caseText}
          onChange={(e) => {
            voiceCase.notifyManualEdit();
            setCaseText(e.target.value.slice(0, MAX_CASE_CHARS));
            if (error) setError(null);
          }}
          placeholder={copy.setup.casePlaceholder}
          className="w-full min-h-[42px] rounded-full border border-[#E8B84B]/30 bg-[#110908] pl-4 pr-28 py-2 text-xs sm:text-sm font-semibold text-[#FAF4E8] placeholder:text-[#8A776D] focus:outline-none focus:border-[#F3C65F]"
        />
        <button
          type="button"
          disabled={!voiceCase.speechSupported}
          onClick={() => {
            setMicMessage(null);
            setError(null);
            voiceCase.toggleMic();
          }}
          className={`absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[30px] rounded-full border px-2.5 py-1 font-mono-label text-[10px] font-bold uppercase flex items-center gap-1 cursor-pointer transition disabled:opacity-45 disabled:cursor-not-allowed ${
            voiceCase.listening
              ? 'border-[#FF7BB0] bg-[#9B1D2C] text-[#FAF4E8] animate-pulse'
              : 'border-[#E8B84B]/40 bg-[#2A1B17] text-[#F5D67B] hover:border-[#FFD84D]'
          }`}
        >
          {voiceCase.listening ? <MicOff className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
          <span>{voiceCase.listening ? copy.court.micStop : 'Speak'}</span>
        </button>
      </div>

      {voiceCase.isPolishing && (
        <div className="flex items-center gap-2 rounded-lg border border-[#E8B84B]/35 bg-[#E8B84B]/15 px-3 py-1.5 text-xs font-bold text-[#F5D67B]">
          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
          <span>{copy.setup.voicePolishingLabel}</span>
        </div>
      )}

      {voiceCase.secondsToAutoSubmit !== null && !voiceCase.isPolishing && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E8B84B]/35 bg-[#241613] px-3 py-2 text-xs font-bold text-[#FAF4E8]">
          <div className="flex items-center gap-1.5 text-[#F5D67B]">
            <Clock className="w-4 h-4 shrink-0" />
            <span>{copy.setup.autoSubmitCountdown(voiceCase.secondsToAutoSubmit)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={voiceCase.cancelAutoSubmit}
              className="rounded-full border border-white/25 bg-[#120B0A] px-2.5 py-0.5 font-mono-label text-[10px] font-bold uppercase text-[#FAF4E8] cursor-pointer flex items-center gap-1"
            >
              <X className="w-3 h-3" />
              <span>{copy.setup.autoSubmitCancel}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                voiceCase.cancelAutoSubmit();
                launchCourt(viewMode === 'host_lobby' ? 'online' : 'local');
              }}
              className="rounded-full border border-[#F3C65F] bg-[#E8B84B] px-2.5 py-0.5 font-mono-label text-[10px] font-bold uppercase text-[#140B09] cursor-pointer"
            >
              {copy.setup.autoSubmitSendNow}
            </button>
          </div>
        </div>
      )}

      {voiceCase.autoPausedByEdit && (
        <p className="text-[11px] font-bold text-[#CBB8AC]">{copy.setup.autoSubmitPausedByEdit}</p>
      )}

      {scriptMode === 'roman' && hasDevanagari(caseText) && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-[#E8B84B]/30 bg-[#241613] px-3 py-1.5 text-[11px] font-bold text-[#FAF4E8]">
          <span>Hindi script detected — keep editing or convert to Roman Hinglish.</span>
          <button
            type="button"
            onClick={() =>
              setCaseText((prev) => transliterateDevanagariToRoman(prev).slice(0, MAX_CASE_CHARS))
            }
            className="shrink-0 rounded-full border border-[#F3C65F] bg-[#E8B84B] px-2.5 py-0.5 font-mono-label text-[10px] font-bold uppercase text-[#140B09] cursor-pointer"
          >
            Convert to Roman
          </button>
        </div>
      )}

      {micMessage && (
        <p className="text-xs font-bold text-[#ffb0d0] bg-[#9B1D2C]/25 border border-[#FF3F91]/40 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
          <MicOff className="w-3.5 h-3.5 shrink-0" />
          <span>{micMessage}</span>
        </p>
      )}
    </div>
  );

  // ============================================================================
  // SCREEN FOUR — JOIN A FRIEND'S CASE (ENTER CODE)
  // ============================================================================
  if (viewMode === 'join_code') {
    const handleJoinSubmit = (e: React.FormEvent) => {
      e.preventDefault();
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
    };

    return (
      <section className="w-full max-w-xl mx-auto py-3 sm:py-6 space-y-5">
        <button
          type="button"
          onClick={onBackToModes}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-[#1B110F] px-3 py-1.5 text-xs sm:text-sm font-semibold text-[#FAF4E8] hover:border-[#E8B84B] hover:text-[#FFD84D] transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <form
          onSubmit={handleJoinSubmit}
          className="court-wood-panel rounded-2xl p-6 sm:p-8 space-y-6"
        >
          <div className="text-center space-y-1.5">
            <h1 className="font-editorial font-extrabold uppercase tracking-tight text-2xl sm:text-3xl text-[#FAF4E8]">
              JOIN A FRIEND&apos;S CASE
            </h1>
            <p className="text-sm text-[#D6C7BE]">Enter the room code shared by your friend.</p>
          </div>

          {!realtimeAvailable ? (
            <div className="space-y-4 rounded-xl border border-[#E8B84B]/25 bg-[#120B0A] p-4">
              <div className="flex items-start gap-2.5 text-xs sm:text-sm text-[#E8B84B]">
                <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                <p>{copy.setup.onlineUnavailableDesc}</p>
              </div>
              <button
                type="button"
                onClick={onSwitchToPassPlay}
                className="court-gold-btn w-full min-h-[46px] rounded-full px-5 py-2.5 text-sm font-extrabold text-[#1A0F0A] cursor-pointer"
              >
                Play Pass &amp; Play on This Device Instead
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-2.5">
                {/* Cream pill input box matching Panel 4 */}
                <div className="rounded-2xl border-2 border-[#D4C3A5] bg-[#FAF4E8] px-4 py-3.5 shadow-inner space-y-1.5">
                  <label
                    htmlFor="join-code"
                    className="flex items-center gap-2 font-mono-label text-xs font-extrabold uppercase tracking-wider text-[#2C1E19]"
                  >
                    <KeyRound className="w-4 h-4 text-[#9B1D2C]" />
                    <span>Enter Room Code</span>
                  </label>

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
                    placeholder="e.g. 4829"
                    className="w-full min-h-[48px] bg-transparent border-b-2 border-[#2C1E19]/20 px-1 py-1 text-center font-mono-label text-3xl font-extrabold tracking-[0.35em] text-[#1B1210] placeholder:text-[#8E7F74] placeholder:tracking-normal placeholder:text-base focus:outline-none focus:border-[#9B1D2C]"
                  />
                </div>
                <p className="text-xs text-center text-[#CBB8AC]">
                  Ask your friend to select &ldquo;Create Online Room&rdquo; and share their 4-digit
                  code or invite link.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-[#FF3F91]/60 bg-[#FF3F91]/15 px-3 py-2 text-xs sm:text-sm font-semibold text-[#ffb0d0]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="court-gold-btn w-full min-h-[54px] rounded-full px-6 py-3 text-base font-editorial font-extrabold uppercase tracking-wide text-[#1A0F0A] flex items-center justify-center gap-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
              >
                <KeyRound className="w-4 h-4" />
                <span>Join Case</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}
        </form>
      </section>
    );
  }

  // ============================================================================
  // SCREEN FIVE (GUEST) — MULTIPLAYER PRE-GAME LOBBY AFTER JOINING CODE
  // ============================================================================
  if (viewMode === 'guest_lobby' && waitingForCode) {
    const isConnecting = realtimeStatus === 'connecting';
    const isConnected = realtimeStatus === 'subscribed';
    const isFailed = realtimeStatus === 'error' || realtimeStatus === 'closed';
    const cleanHostName = partnerName?.trim();

    return (
      <section className="w-full max-w-5xl mx-auto py-3 space-y-5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <button
            type="button"
            onClick={onCancelJoin}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-[#1B110F] px-3 py-1.5 text-xs sm:text-sm font-semibold text-[#FAF4E8] hover:border-[#E8B84B] hover:text-[#FFD84D] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{copy.setup.cancelJoin}</span>
          </button>

          <div className="flex items-center gap-2">
            {waitingLobbyInfo?.roomTag && (
              <span className="inline-flex items-center gap-1 rounded border border-[#E8B84B]/35 bg-[#1B110F] px-2.5 py-1 font-mono-label text-xs text-[#E8B84B]">
                <Tag className="w-3.5 h-3.5" />
                <span>{waitingLobbyInfo.roomTag}</span>
              </span>
            )}
            <span className="rounded border border-[#E8B84B]/50 bg-[#231713] px-3 py-1 font-mono-label text-xs font-bold text-[#FFD84D]">
              ROOM: {waitingForCode}
            </span>
          </div>
        </div>

        <div className="text-center space-y-1.5">
          <h1 className="font-editorial font-extrabold uppercase tracking-tight text-2xl sm:text-3xl text-[#FAF4E8]">
            {isConnecting
              ? `JOINING ROOM ${waitingForCode}...`
              : isFailed
                ? `CONNECTION ISSUE IN ROOM ${waitingForCode}`
                : 'YOUR COURTROOM IS GETTING READY'}
          </h1>
          <p className="text-sm text-[#BFB0A6]">
            {isConnecting
              ? 'Connecting to live courtroom channel...'
              : isFailed
                ? copy.setup.realtimeErrorDesc
                : 'Customize your name and avatar while the Host prepares the case.'}
          </p>
        </div>

        {isFailed ? (
          <div className="max-w-lg mx-auto rounded-2xl border border-[#FF3F91]/55 bg-[#1B120F] p-5 space-y-3 text-center">
            <AlertCircle className="w-8 h-8 text-[#FF3F91] mx-auto" />
            <p className="text-sm font-semibold text-[#ffb0d0]">
              {copy.setup.realtimeErrorDesc}
              {realtimeError ? ` (${realtimeError})` : ''}
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
              <button
                type="button"
                onClick={() => onJoinOnlineRoom(waitingForCode, guestNameInput)}
                className="rounded-lg bg-[#E8B84B] hover:bg-[#FFD84D] px-4 py-2 text-sm font-bold text-[#140B09] cursor-pointer"
              >
                Retry Connection
              </button>
              <button
                type="button"
                onClick={onCancelJoin}
                className="rounded-lg border border-white/20 bg-[#120B0A] px-4 py-2 text-sm font-semibold text-[#FAF4E8] cursor-pointer"
              >
                Enter Different Code
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
            {/* YOUR PLAYER PANEL (GUEST) */}
            <div className="court-wood-panel rounded-2xl border-2 border-[#22E6FF]/55 p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-mono-label text-xs font-bold uppercase tracking-wider text-[#22E6FF]">
                  YOUR PLAYER (DEFENDANT · P2)
                </span>
                {guestSynced && isConnected && (
                  <span className="inline-flex items-center gap-1 rounded border border-[#6FFFB0]/45 bg-[#6FFFB0]/10 px-2 py-0.5 font-mono-label text-[10px] font-bold text-[#8affc1]">
                    <Check className="w-3 h-3" />
                    <span>Synced live</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3.5">
                <PlayerAvatarArt avatarId={guestAvatarInput} className="w-24 h-[68px]" />
                <div className="flex-1 min-w-0">
                  <label
                    htmlFor="connected-guest-name"
                    className="block font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#BFB0A6] mb-1"
                  >
                    Your Name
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
                    className="w-full min-h-[42px] rounded-lg border border-white/20 bg-[#120B0A] px-3 py-2 text-sm font-bold text-[#FAF4E8] placeholder:text-[#7C6D63] focus:outline-none focus:border-[#22E6FF]"
                  />
                </div>
              </div>

              <div>
                <p className="font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#E8B84B] mb-2">
                  Choose Your Avatar
                </p>
                <PlayerAvatarPickerGrid
                  selectedAvatar={guestAvatarInput}
                  accent="cyan"
                  scriptMode={scriptMode}
                  onSelect={(id) => {
                    setGuestAvatarInput(id);
                    syncGuestNow(guestNameInput, id);
                  }}
                />
              </div>
            </div>

            {/* OPPONENT PANEL (HOST — REAL PRESENCE DATA ONLY) */}
            <div className="court-wood-panel rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-label text-xs font-bold uppercase tracking-wider text-[#E8B84B]">
                  OPPONENT (HOST · P1)
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 font-mono-label text-[10px] font-bold uppercase ${
                    partnerConnected
                      ? 'bg-[#6FFFB0]/15 text-[#8affc1]'
                      : 'bg-[#E8B84B]/15 text-[#FFD84D]'
                  }`}
                >
                  <Radio className="w-3 h-3" />
                  <span>{partnerConnected ? 'Connected' : 'Waiting'}</span>
                </span>
              </div>

              {!partnerConnected ? (
                <div className="rounded-xl border border-dashed border-white/20 bg-[#120B0A] p-6 text-center space-y-2">
                  <Loader2 className="w-6 h-6 text-[#E8B84B] animate-spin mx-auto" />
                  <p className="text-sm font-bold text-[#FAF4E8]">Waiting for your opponent...</p>
                  <p className="text-xs text-[#BFB0A6]">
                    Waiting for the Host to connect on Room {waitingForCode}.
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-white/10 bg-[#120B0A] p-4 flex items-center gap-3.5">
                  {partnerAvatar ? (
                    <PlayerAvatarArt avatarId={partnerAvatar} className="w-24 h-[68px]" />
                  ) : (
                    <div className="w-24 h-[68px] rounded-lg border border-white/15 bg-[#1F1412] flex items-center justify-center text-xs font-mono-label text-[#BFB0A6]">
                      Ready
                    </div>
                  )}
                  <div className="min-w-0 space-y-1">
                    <p className="font-editorial text-lg font-bold text-[#FAF4E8] truncate">
                      {cleanHostName || 'Host connected'}
                    </p>
                    <p className="text-xs text-[#BFB0A6]">
                      {partnerAvatar
                        ? `${getPlayerAvatar(partnerAvatar, DEFAULT_P1_AVATAR).labelRoman} avatar`
                        : 'Choosing avatar...'}
                    </p>
                  </div>
                </div>
              )}

              {/* Accurate shared-judge status */}
              <div className="rounded-xl border border-white/10 bg-[#120B0A] p-4 space-y-1.5">
                <p className="font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#E8B84B]">
                  MATCH JUDGE &amp; CASE START
                </p>
                <p className="text-xs sm:text-sm text-[#DDD0C8] leading-relaxed">
                  {isConnecting
                    ? 'Connecting to room channel...'
                    : 'Shared Judge: Choosing judge... The Host selects the shared Judge, sets the dispute, and starts the courtroom.'}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>
    );
  }

  // ============================================================================
  // SCREEN FIVE (HOST) — HOST CREATE ROOM & MULTIPLAYER PRE-GAME LOBBY
  // ============================================================================
  if (viewMode === 'host_lobby') {
    const canHostStart = Boolean(createdLobby) && (partnerConnected || hasConnectedInLobby);

    const handleHostSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!createdLobby) {
        if (!realtimeAvailable) {
          setError(copy.setup.onlineUnavailableDesc);
          return;
        }
        const tag = roomTagInput.trim() || 'Court Kalesh';
        setError(null);
        onCreateOnlineRoom(tag.slice(0, 30), player1Name.trim() || defaults.player1, player1Avatar);
        return;
      }
      voiceCase.cancelAutoSubmit();
      voiceCase.stopMic();
      launchCourt('online');
    };

    return (
      <section className="w-full max-w-6xl mx-auto py-3 space-y-5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => {
              if (createdLobby) onLeaveOnlineLobby();
              onBackToModes();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-[#1B110F] px-3 py-1.5 text-xs sm:text-sm font-semibold text-[#FAF4E8] hover:border-[#E8B84B] hover:text-[#FFD84D] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          {createdLobby && (
            <button
              type="button"
              onClick={onLeaveOnlineLobby}
              className="text-xs font-semibold text-[#BFB0A6] hover:text-[#FFD84D] underline cursor-pointer"
            >
              Reset Room Code
            </button>
          )}
        </div>

        <form onSubmit={handleHostSubmit} className="space-y-5">
          {!createdLobby ? (
            <div className="court-wood-panel max-w-xl mx-auto rounded-2xl p-6 sm:p-8 space-y-4">
              <div className="text-center space-y-1.5">
                <h1 className="font-editorial font-extrabold uppercase tracking-tight text-2xl sm:text-3xl text-[#FAF4E8]">
                  CREATE ONLINE COURTROOM
                </h1>
                <p className="text-sm text-[#BFB0A6]">
                  Generate a 4-digit room code so your friend can join from another phone.
                </p>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="room-tag"
                  className="flex items-center gap-1.5 font-mono-label text-xs font-bold uppercase tracking-wider text-[#E8B84B]"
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
                  className="w-full min-h-[46px] rounded-lg border border-white/20 bg-[#120B0A] px-3.5 py-2.5 text-sm font-bold text-[#FAF4E8] placeholder:text-[#7C6D63] focus:outline-none focus:border-[#E8B84B]"
                />
              </div>

              {error && (
                <p className="text-xs font-semibold text-[#ffb0d0] flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </p>
              )}

              <button
                type="submit"
                className="court-gold-btn w-full min-h-[50px] rounded-full px-5 py-3 text-sm sm:text-base font-editorial font-extrabold text-[#1A0F0A] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Gavel className="w-4 h-4" />
                <span>{copy.setup.createRoomButton}</span>
              </button>
            </div>
          ) : (
            <>
              <div className="text-center space-y-1.5">
                <h1 className="font-editorial font-extrabold uppercase tracking-tight text-2xl sm:text-3xl text-[#FAF4E8]">
                  YOUR COURTROOM IS GETTING READY
                </h1>
                <p className="text-sm text-[#BFB0A6]">
                  Share room code <strong className="text-[#FFD84D]">{createdLobby.joinCode}</strong>{' '}
                  with your friend, choose the Judge, and enter the courtroom.
                </p>
              </div>

              {/* Room Code Share Card */}
              <div className="paper-card rounded-2xl border-2 border-[#0A080D] p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-[0_10px_24px_rgba(0,0,0,0.4)]">
                <div className="flex items-center gap-4">
                  <div className="rounded-lg border-2 border-[#0A080D] bg-[#FAF4E8] px-5 py-2 text-center">
                    <span className="block font-mono-label text-[9px] font-bold uppercase text-[#6A5A4F]">
                      ROOM CODE
                    </span>
                    <span className="font-mono-label text-3xl font-extrabold tracking-[0.25em] text-[#1B1210]">
                      {createdLobby.joinCode}
                    </span>
                  </div>
                  <div>
                    <p className="font-editorial text-sm sm:text-base font-extrabold text-[#1B1210]">
                      {createdLobby.roomTag}
                    </p>
                    <p className="text-xs text-[#43352E]">
                      Friend selects &ldquo;Enter Code&rdquo; and types {createdLobby.joinCode}.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => void handleCopyCode(createdLobby.joinCode)}
                    className="flex-1 sm:flex-initial min-h-[38px] rounded-lg border border-[#0A080D] bg-[#E8B84B] px-3.5 py-1.5 text-xs font-bold text-[#140B09] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCode ? copy.setup.copiedCode : copy.setup.copyCode}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleCopyLink(createdLobby.joinCode)}
                    className="flex-1 sm:flex-initial min-h-[38px] rounded-lg border border-[#0A080D] bg-[#FAF4E8] px-3.5 py-1.5 text-xs font-bold text-[#1B1210] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? copy.setup.copiedInvite : copy.setup.copyInvite}</span>
                  </button>
                </div>
              </div>

              {/* Two Separated Player Panels: Your Player (Host) & Opponent (Guest) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
                {/* YOUR PLAYER (HOST P1) */}
                <div className="court-wood-panel rounded-2xl border-2 border-[#E8B84B]/55 p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-label text-xs font-bold uppercase tracking-wider text-[#E8B84B]">
                      YOUR PLAYER (HOST · P1)
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono-label text-[10px] text-[#8affc1]">
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Ready</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-3.5">
                    <PlayerAvatarArt avatarId={player1Avatar} className="w-24 h-[68px]" />
                    <div className="flex-1 min-w-0">
                      <label
                        htmlFor="host-p1-name"
                        className="block font-mono-label text-[10px] font-bold uppercase text-[#BFB0A6] mb-1"
                      >
                        Your Name
                      </label>
                      <input
                        id="host-p1-name"
                        type="text"
                        maxLength={24}
                        value={player1Name}
                        onChange={(e) => {
                          const next = e.target.value;
                          setPlayer1Name(next);
                          syncHostNow(next, player1Avatar);
                        }}
                        placeholder={copy.setup.player1Placeholder}
                        className="w-full min-h-[40px] rounded-lg border border-white/20 bg-[#120B0A] px-3 py-1.5 text-sm font-bold text-[#FAF4E8] focus:outline-none focus:border-[#E8B84B]"
                      />
                    </div>
                  </div>

                  <div>
                    <p className="font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#BFB0A6] mb-2">
                      Choose Your Avatar
                    </p>
                    <PlayerAvatarPickerGrid
                      selectedAvatar={player1Avatar}
                      accent="gold"
                      scriptMode={scriptMode}
                      onSelect={(id) => {
                        setPlayer1Avatar(id);
                        syncHostNow(player1Name, id);
                      }}
                    />
                  </div>
                </div>

                {/* OPPONENT PANEL (GUEST P2) */}
                <div className="court-wood-panel rounded-2xl p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-label text-xs font-bold uppercase tracking-wider text-[#22E6FF]">
                      OPPONENT (GUEST · P2)
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono-label text-[10px] font-bold uppercase ${
                        partnerConnected || hasConnectedInLobby
                          ? 'bg-[#6FFFB0]/15 text-[#8affc1]'
                          : 'bg-[#E8B84B]/15 text-[#FFD84D]'
                      }`}
                    >
                      <Radio className="w-3 h-3" />
                      <span>{partnerConnected || hasConnectedInLobby ? 'Connected' : 'Waiting'}</span>
                    </span>
                  </div>

                  {!partnerConnected && !hasConnectedInLobby ? (
                    <div className="rounded-xl border border-dashed border-white/20 bg-[#120B0A] p-6 text-center space-y-2">
                      <Loader2 className="w-6 h-6 text-[#E8B84B] animate-spin mx-auto" />
                      <p className="text-sm font-bold text-[#FAF4E8]">Waiting for your opponent...</p>
                      <p className="text-xs text-[#BFB0A6]">
                        They will appear here automatically after joining with code{' '}
                        {createdLobby.joinCode}.
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-white/10 bg-[#120B0A] p-4 flex items-center gap-3.5">
                      <PlayerAvatarArt avatarId={player2Avatar} className="w-24 h-[68px]" />
                      <div className="flex-1 min-w-0 space-y-1">
                        <label
                          htmlFor="host-p2-name"
                          className="block font-mono-label text-[10px] font-bold uppercase text-[#BFB0A6]"
                        >
                          Opponent Name (synced)
                        </label>
                        <input
                          id="host-p2-name"
                          type="text"
                          maxLength={24}
                          value={player2Name}
                          onChange={(e) => {
                            hostOverrodeP2NameRef.current = true;
                            setPlayer2Name(e.target.value);
                          }}
                          className="w-full min-h-[38px] rounded-lg border border-white/15 bg-[#1B120F] px-3 py-1 text-sm font-bold text-[#FAF4E8] focus:outline-none focus:border-[#22E6FF]"
                        />
                        <p className="text-[11px] text-[#BFB0A6]">
                          Avatar: {getPlayerAvatar(player2Avatar, DEFAULT_P2_AVATAR).labelRoman}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Shared Judge Selection controlled by Host */}
                  <div className="pt-2 border-t border-white/10 space-y-2.5">
                    <p className="font-mono-label text-[11px] font-bold uppercase tracking-wider text-[#E8B84B]">
                      CHOOSE YOUR JUDGE (SHARED FOR THIS MATCH)
                    </p>
                    {renderJudgePicker()}
                  </div>
                </div>
              </div>

              {renderDisputeSection()}

              {error && (
                <div className="flex items-center gap-2 rounded-lg border border-[#FF3F91]/60 bg-[#FF3F91]/15 px-3 py-2 text-xs sm:text-sm font-semibold text-[#ffb0d0]">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={!canHostStart}
                className="court-gold-btn w-full min-h-[54px] rounded-full px-6 py-3.5 text-base sm:text-lg font-editorial font-extrabold uppercase tracking-wide text-[#1A0F0A] transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <span>
                  {canHostStart
                    ? 'ENTER THE COURTROOM →'
                    : 'Waiting for Opponent to Join Before Entering...'}
                </span>
              </button>
            </>
          )}
        </form>
      </section>
    );
  }

  // ============================================================================
  // SCREEN THREE — PASS & PLAY SETUP ("SET UP YOUR COURTROOM")
  // ============================================================================
  const handlePassPlaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    voiceCase.cancelAutoSubmit();
    voiceCase.stopMic();
    launchCourt('local');
  };

  const activePlayerName = activeAvatarSlot === 'player1' ? player1Name : player2Name;
  const activePlayerAvatar = activeAvatarSlot === 'player1' ? player1Avatar : player2Avatar;

  return (
    <section className="w-full max-w-6xl mx-auto py-0.5 space-y-2.5 sm:space-y-3">
      {/* Compact Single-Row Heading Bar: Back | Title | Online Room Toggle */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <button
          type="button"
          onClick={onBackToModes}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#1B110F] px-3 py-1 text-xs font-semibold text-[#FAF4E8] hover:border-[#E8B84B] hover:text-[#FFD84D] transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back</span>
        </button>

        <h1 className="order-3 md:order-2 w-full md:w-auto text-center font-condensed-punch font-extrabold italic uppercase tracking-wide text-2xl sm:text-3xl text-[#FFF8EA] leading-none">
          SET UP YOUR COURTROOM
        </h1>

        {realtimeAvailable ? (
          <button
            type="button"
            onClick={onSwitchToHostLobby}
            className="order-2 md:order-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#1B110F] px-3 py-1 text-xs font-semibold text-[#D6C7BE] hover:border-[#E8B84B] hover:text-[#FFD84D] transition cursor-pointer"
          >
            <Users className="w-3.5 h-3.5 text-[#E8B84B]" />
            <span>2-Phone Online Room</span>
          </button>
        ) : (
          <span className="hidden md:block w-24" aria-hidden="true" />
        )}
      </div>

      <form
        onSubmit={handlePassPlaySubmit}
        className="court-wood-panel rounded-2xl p-3.5 sm:p-4 space-y-3"
      >
        <div className="grid grid-cols-1 lg:grid-cols-[0.82fr_1.18fr] gap-3.5 items-stretch">
          {/* LEFT INNER PANEL — YOUR DETAILS (matches Choose the Judge height cleanly) */}
          <div className="rounded-xl border border-[#E8B84B]/22 bg-[#211411]/90 p-3.5 sm:p-4 flex flex-col justify-between gap-3">
            <div className="space-y-2.5">
              <h2 className="text-center font-editorial text-base font-extrabold text-[#FAF4E8]">
                Your Details
              </h2>

              {/* P1 / P2 Segmented Switcher */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setActiveAvatarSlot('player1')}
                  className={`rounded-xl border px-2 py-1.5 flex items-center gap-2 text-left transition cursor-pointer ${
                    activeAvatarSlot === 'player1'
                      ? 'border-[#F3C65F] bg-[#362219] text-[#FAF4E8] shadow-[0_0_12px_rgba(243,198,95,0.28)]'
                      : 'border-white/12 bg-[#140B09]/80 text-[#CBB8AC] hover:border-[#E8B84B]/45'
                  }`}
                >
                  <PlayerAvatarArt avatarId={player1Avatar} className="w-10 h-7 rounded-md shrink-0" />
                  <div className="min-w-0">
                    <span className="block font-mono-label text-[9px] font-bold uppercase text-[#F3C65F]">
                      P1 · Accuser
                    </span>
                    <span className="block text-xs font-bold truncate">
                      {player1Name.trim() || defaults.player1}
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveAvatarSlot('player2')}
                  className={`rounded-xl border px-2 py-1.5 flex items-center gap-2 text-left transition cursor-pointer ${
                    activeAvatarSlot === 'player2'
                      ? 'border-[#22E6FF] bg-[#162126] text-[#FAF4E8] shadow-[0_0_12px_rgba(34,230,255,0.25)]'
                      : 'border-white/12 bg-[#140B09]/80 text-[#CBB8AC] hover:border-[#22E6FF]/45'
                  }`}
                >
                  <PlayerAvatarArt avatarId={player2Avatar} className="w-10 h-7 rounded-md shrink-0" />
                  <div className="min-w-0">
                    <span className="block font-mono-label text-[9px] font-bold uppercase text-[#22E6FF]">
                      P2 · Defendant
                    </span>
                    <span className="block text-xs font-bold truncate">
                      {player2Name.trim() || defaults.player2}
                    </span>
                  </div>
                </button>
              </div>
            </div>

            {/* Larger Featured Avatar (7:5 ratio matches portrait art cleanly, zero cream bars!) */}
            {(() => {
              const avMeta = getPlayerAvatar(activePlayerAvatar, DEFAULT_P1_AVATAR);
              const avLabel = scriptMode === 'devanagari' ? avMeta.labelHi : avMeta.labelRoman;
              const avTagline = scriptMode === 'devanagari' ? avMeta.taglineHi : avMeta.taglineRoman;
              return (
                <div className="rounded-xl border border-[#E8B84B]/20 bg-[#140B09]/85 p-3 flex items-center gap-3.5">
                  <div
                    className={`rounded-xl border-2 overflow-hidden shadow-[0_8px_20px_rgba(0,0,0,0.5)] shrink-0 ${
                      activeAvatarSlot === 'player1' ? 'border-[#F3C65F]/85' : 'border-[#22E6FF]/85'
                    }`}
                  >
                    <PlayerAvatarArt
                      avatarId={activePlayerAvatar}
                      framed={false}
                      className="w-28 aspect-[7/5] sm:w-32"
                    />
                  </div>

                  <div className="flex flex-col items-start gap-1.5 min-w-0">
                    <p className="font-editorial text-sm font-extrabold text-[#FAF4E8] truncate max-w-full">
                      {avLabel}
                    </p>
                    <p className="text-[11px] text-[#CBB8AC] leading-snug line-clamp-2">
                      {avTagline}
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowAvatarPicker(true)}
                      className="mt-0.5 rounded-full border border-[#E8B84B]/50 bg-[#2A1B17] hover:bg-[#3A251B] hover:border-[#F3C65F] px-3 py-1 text-[11px] font-bold text-[#F5E6C8] transition cursor-pointer"
                    >
                      Change Avatar
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* Rounded Pill Name Input with Pencil Icon */}
            <div className="space-y-1">
              <label
                htmlFor={activeAvatarSlot === 'player1' ? 'p1-name' : 'p2-name'}
                className="block font-mono-label text-[9px] font-bold uppercase tracking-wider text-[#CBB8AC] px-1"
              >
                {activeAvatarSlot === 'player1'
                  ? copy.setup.player1Label
                  : copy.setup.player2Label}
              </label>
              <div className="relative">
                <input
                  id={activeAvatarSlot === 'player1' ? 'p1-name' : 'p2-name'}
                  type="text"
                  maxLength={24}
                  value={activePlayerName}
                  onChange={(e) => {
                    const next = e.target.value;
                    if (activeAvatarSlot === 'player1') {
                      setPlayer1Name(next);
                    } else {
                      setPlayer2Name(next);
                    }
                    if (error) setError(null);
                  }}
                  placeholder={
                    activeAvatarSlot === 'player1'
                      ? copy.setup.player1Placeholder
                      : copy.setup.player2Placeholder
                  }
                  className="w-full min-h-[40px] rounded-full border border-[#E8B84B]/30 bg-[#140B09] pl-4 pr-10 py-1.5 text-sm font-bold text-[#FAF4E8] placeholder:text-[#7C6D63] focus:outline-none focus:border-[#F3C65F]"
                />
                <Pencil
                  aria-hidden="true"
                  className="w-3.5 h-3.5 text-[#E8B84B]/80 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                />
              </div>
            </div>
          </div>

          {/* RIGHT INNER PANEL — CHOOSE THE JUDGE */}
          <div className="rounded-xl border border-[#E8B84B]/22 bg-[#211411]/90 p-3.5 space-y-2.5 flex flex-col justify-start">
            <div className="text-center">
              <h2 className="font-editorial text-base font-extrabold text-[#FAF4E8]">
                Choose the Judge
              </h2>
              <p className="font-mono-label text-[9px] uppercase tracking-wider text-[#CBB8AC]">
                {JUDGE_PERSONAS.length} AI Judges · Voice Enabled
              </p>
            </div>

            {renderJudgePicker()}
          </div>
        </div>

        {/* Compact Dispute Strip + Quick Samples + Inline Mic */}
        {renderDisputeSection()}

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-[#FF3F91]/60 bg-[#FF3F91]/15 px-3 py-2 text-xs sm:text-sm font-semibold text-[#ffb0d0]"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex justify-center">
          <button
            type="submit"
            className="hero-pill-gold w-full max-w-md min-h-[48px] rounded-full px-8 py-2.5 text-base font-editorial font-extrabold uppercase tracking-wide flex items-center justify-center gap-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
          >
            <Gavel className="w-5 h-5" />
            <span>ENTER THE COURTROOM</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </form>

      {/* Avatar Picker Overlay Modal — zero layout shift or blank space in Choose the Judge */}
      {showAvatarPicker && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="avatar-picker-title"
          onClick={() => setShowAvatarPicker(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm p-4 flex items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="court-wood-panel w-full max-w-2xl rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2
                  id="avatar-picker-title"
                  className="font-editorial text-lg font-extrabold text-[#FAF4E8]"
                >
                  Choose Avatar for{' '}
                  <span
                    className={
                      activeAvatarSlot === 'player1' ? 'text-[#F3C65F]' : 'text-[#22E6FF]'
                    }
                  >
                    {activeAvatarSlot === 'player1'
                      ? player1Name.trim() || defaults.player1
                      : player2Name.trim() || defaults.player2}
                  </span>
                </h2>
                <p className="font-mono-label text-[10px] uppercase tracking-wider text-[#CBB8AC]">
                  {activeAvatarSlot === 'player1' ? 'P1 · Accuser' : 'P2 · Defendant'} · Pick one
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAvatarPicker(false)}
                aria-label="Close avatar picker"
                className="w-9 h-9 rounded-full border border-white/20 bg-[#140B09] hover:border-[#F3C65F] text-[#FAF4E8] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <PlayerAvatarPickerGrid
              selectedAvatar={activePlayerAvatar}
              accent={activeAvatarSlot === 'player1' ? 'gold' : 'cyan'}
              scriptMode={scriptMode}
              onSelect={(id) => {
                if (activeAvatarSlot === 'player1') {
                  setPlayer1Avatar(id);
                } else {
                  setPlayer2Avatar(id);
                }
                setShowAvatarPicker(false);
              }}
            />
          </div>
        </div>
      )}
    </section>
  );
}
