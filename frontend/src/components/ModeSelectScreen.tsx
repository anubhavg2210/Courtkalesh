import { ArrowLeft, KeyRound, Lock, Smartphone, Users } from 'lucide-react';
import { DEFAULT_P1_AVATAR, DEFAULT_P2_AVATAR } from '../../../shared/avatars';
import { PlayerAvatarArt } from './CourtAvatars';

interface ModeSelectScreenProps {
  prefilledCaseText?: string | null;
  realtimeAvailable: boolean;
  onSelectPassAndPlay: () => void;
  onSelectEnterCode: () => void;
  onCreateOnlineRoom: () => void;
  onBack: () => void;
}

export function ModeSelectScreen({
  prefilledCaseText,
  realtimeAvailable,
  onSelectPassAndPlay,
  onSelectEnterCode,
  onCreateOnlineRoom,
  onBack,
}: ModeSelectScreenProps) {
  return (
    <section className="w-full max-w-4xl mx-auto py-3 sm:py-6 space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-[#1B110F]/90 px-3 py-1.5 text-xs sm:text-sm font-semibold text-[#FAF4E8] hover:border-[#E8B84B] hover:text-[#FFD84D] transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        {prefilledCaseText && (
          <div className="rounded-lg border border-[#E8B84B]/40 bg-[#1B110F]/90 px-3 py-1.5 text-xs text-[#E8DFD6] max-w-md truncate">
            <span className="font-mono-label uppercase text-[#FFD84D] mr-1.5">Case:</span>
            <span>{prefilledCaseText}</span>
          </div>
        )}
      </div>

      {/* Header matching Reference Panel 2 */}
      <div className="flex items-center justify-center gap-4 text-center">
        <span aria-hidden="true" className="hidden sm:block h-px w-20 bg-[#E8B84B]/45" />
        <div className="space-y-1">
          <h1 className="font-editorial font-extrabold uppercase italic tracking-tight text-2xl sm:text-4xl text-[#FAF4E8]">
            HOW DO YOU WANT TO PLAY?
          </h1>
          <p className="text-xs sm:text-sm text-[#BFB0A6]">Choose your courtroom setup.</p>
        </div>
        <span aria-hidden="true" className="hidden sm:block h-px w-20 bg-[#E8B84B]/45" />
      </div>

      {/* Two Prominent Side-by-Side Cards Matching Panel 2 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 items-stretch">
        {/* Option A: Warm Amber Pass & Play Card with Recommended Ribbon */}
        <button
          type="button"
          onClick={onSelectPassAndPlay}
          className="group relative text-center rounded-2xl border-2 border-[#FFD84D] bg-gradient-to-b from-[#FFE37D] via-[#F7C648] to-[#E6A328] p-4 sm:p-5 shadow-[0_16px_38px_rgba(0,0,0,0.55)] flex flex-col justify-between gap-4 hover:-translate-y-1 transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FFD84D]"
        >
          {/* Recommended Tab */}
          <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-md border border-[#5A320A] bg-[#FFD84D] px-3 py-0.5 font-mono-label text-[10px] font-extrabold uppercase tracking-wider text-[#2B1707] shadow">
            ★ Recommended ★
          </span>

          {/* Framed Warm Illustrated Duo Sharing Device */}
          <div className="rounded-xl border border-[#B87D1D]/50 bg-[#FFF3C4]/65 p-4 flex items-center justify-center gap-3 min-h-[144px]">
            <PlayerAvatarArt avatarId={DEFAULT_P1_AVATAR} className="w-24 h-[70px] shadow-md" />
            <div className="rounded-xl border-2 border-[#2B1707] bg-[#1E1410] px-2.5 py-3 text-[#FFD84D] flex flex-col items-center gap-1 shadow-md">
              <Smartphone className="w-6 h-6" />
              <span className="font-mono-label text-[9px] font-bold uppercase">1 Phone</span>
            </div>
            <PlayerAvatarArt avatarId={DEFAULT_P2_AVATAR} className="w-24 h-[70px] shadow-md" />
          </div>

          <div className="space-y-1 px-2">
            <h2 className="font-editorial font-black text-2xl uppercase tracking-tight text-[#1E1109]">
              PASS &amp; PLAY
            </h2>
            <p className="text-sm font-semibold text-[#3C2512]">
              Play with a friend on the same device
            </p>
          </div>

          <span className="w-full min-h-[46px] rounded-xl bg-[#1E120D] group-hover:bg-[#2B1A13] text-[#FFD84D] px-4 py-2.5 font-editorial font-bold text-sm sm:text-base flex items-center justify-center transition">
            Play on This Device
          </span>
        </button>

        {/* Option B: Cream Parchment Enter Code Card */}
        <button
          type="button"
          onClick={onSelectEnterCode}
          className="group text-center rounded-2xl border-2 border-[#D4C3A3] bg-gradient-to-b from-[#FAF2E1] to-[#E6D6B8] p-4 sm:p-5 shadow-[0_16px_38px_rgba(0,0,0,0.55)] flex flex-col justify-between gap-4 hover:-translate-y-1 hover:border-[#FFD84D] transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FFD84D]"
        >
          {/* Framed Phone + 4-Digit Room Code Preview */}
          <div className="rounded-xl border border-[#C6B392] bg-[#5E7EA4]/20 p-4 flex items-center justify-center gap-4 min-h-[144px]">
            <div className="w-28 rounded-2xl border-[3px] border-[#1A202C] bg-[#304A70] p-2.5 text-center shadow-md space-y-2">
              <div className="rounded-md bg-[#FAF4E8] px-2 py-1 font-mono-label text-base font-extrabold tracking-[0.2em] text-[#1A202C]">
                4829
              </div>
              <div className="mx-auto w-11 h-11 rounded-md bg-white/95 p-1.5 flex items-center justify-center border border-[#1A202C]/20">
                <KeyRound className="w-6 h-6 text-[#1E3A5F]" />
              </div>
            </div>
          </div>

          <div className="space-y-1 px-2">
            <h2 className="font-editorial font-black text-2xl uppercase tracking-tight text-[#1E1109]">
              ENTER CODE
            </h2>
            <p className="text-sm font-semibold text-[#4A3829]">
              Join a friend&apos;s courtroom using room code
            </p>
          </div>

          <span className="w-full min-h-[46px] rounded-xl bg-[#E8B84B] group-hover:bg-[#FFD84D] text-[#140B09] border border-[#0A080D] px-4 py-2.5 font-editorial font-bold text-sm sm:text-base flex items-center justify-center transition">
            Enter Room Code
          </span>
        </button>
      </div>

      {/* Host 2-Phone Online Room Option */}
      <div className="court-wood-panel rounded-xl px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs sm:text-sm text-[#E6D9D0]">
          {realtimeAvailable ? (
            <Users className="w-4 h-4 text-[#FFD84D] shrink-0" />
          ) : (
            <Lock className="w-4 h-4 text-[#BFB0A6] shrink-0" />
          )}
          <span>
            {realtimeAvailable
              ? 'Playing from two different phones? Host a live 4-digit room code for your roommate.'
              : 'Online 2-phone room sync requires Supabase configuration in .env (Pass & Play works offline).'}
          </span>
        </div>

        {realtimeAvailable && (
          <button
            type="button"
            onClick={onCreateOnlineRoom}
            className="shrink-0 rounded-lg border border-[#E8B84B]/55 bg-[#2A1A15] hover:border-[#FFD84D] hover:text-[#FFD84D] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#FAF4E8] transition cursor-pointer"
          >
            Create Online Room →
          </button>
        )}
      </div>
    </section>
  );
}
