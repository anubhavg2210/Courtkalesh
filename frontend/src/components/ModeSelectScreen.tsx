import { ArrowLeft, ArrowRight, KeyRound, Lock, Smartphone, Users } from 'lucide-react';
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
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-[#1B110F] px-3 py-1.5 text-xs sm:text-sm font-semibold text-[#FAF4E8] hover:border-[#E8B84B] hover:text-[#FFD84D] transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        {prefilledCaseText && (
          <div className="rounded-lg border border-[#E8B84B]/35 bg-[#1B110F] px-3 py-1.5 text-xs text-[#E8DFD6] max-w-md truncate">
            <span className="font-mono-label uppercase text-[#E8B84B] mr-1.5">Dispute:</span>
            <span>{prefilledCaseText}</span>
          </div>
        )}
      </div>

      <div className="text-center space-y-2">
        <h1 className="font-editorial font-extrabold uppercase tracking-tight text-3xl sm:text-4xl text-[#FAF4E8]">
          HOW DO YOU WANT TO PLAY?
        </h1>
        <p className="text-sm sm:text-base text-[#BFB0A6]">Choose your courtroom setup.</p>
      </div>

      {/* Two Primary Mode Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Option A: Pass & Play */}
        <button
          type="button"
          onClick={onSelectPassAndPlay}
          className="group text-left rounded-2xl border-2 border-[#E8B84B]/55 bg-[#1B120F] hover:bg-[#231713] hover:border-[#FFD84D] p-5 sm:p-6 shadow-[0_12px_28px_rgba(0,0,0,0.45)] flex flex-col justify-between gap-5 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
        >
          <div className="space-y-4">
            {/* Existing player avatars sharing one device */}
            <div className="rounded-xl border border-white/10 bg-[#120B0A] p-4 flex items-center justify-center gap-3">
              <PlayerAvatarArt avatarId={DEFAULT_P1_AVATAR} className="w-20 h-14" />
              <div className="flex flex-col items-center gap-1 text-[#E8B84B]">
                <Smartphone className="w-6 h-6" />
                <span className="font-mono-label text-[10px] font-bold uppercase tracking-wider">
                  1 Device
                </span>
              </div>
              <PlayerAvatarArt avatarId={DEFAULT_P2_AVATAR} className="w-20 h-14" />
            </div>

            <div className="space-y-1.5 text-center sm:text-left">
              <h2 className="font-editorial font-extrabold text-xl sm:text-2xl uppercase tracking-tight text-[#FFD84D]">
                PASS &amp; PLAY
              </h2>
              <p className="text-sm text-[#DDD0C8] leading-relaxed">
                Play with a friend on the same device.
              </p>
            </div>
          </div>

          <span className="w-full min-h-[48px] rounded-lg bg-[#E8B84B] group-hover:bg-[#FFD84D] text-[#140B09] border border-[#0A080D] shadow-[0_3px_0_#0A080D] px-4 py-2.5 font-editorial font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition">
            <span>Play on This Device</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </button>

        {/* Option B: Enter Code */}
        <button
          type="button"
          onClick={onSelectEnterCode}
          className="group text-left rounded-2xl border-2 border-white/20 bg-[#1B120F] hover:bg-[#231713] hover:border-[#E8B84B] p-5 sm:p-6 shadow-[0_12px_28px_rgba(0,0,0,0.45)] flex flex-col justify-between gap-5 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
        >
          <div className="space-y-4">
            {/* Simple room-code visual using design tokens */}
            <div className="rounded-xl border border-white/10 bg-[#120B0A] p-4 flex items-center justify-center gap-3">
              <div className="rounded-lg border-2 border-[#0A080D] bg-[#FAF4E8] px-4 py-2 text-center shadow-[0_3px_0_#0A080D]">
                <span className="block font-mono-label text-[9px] font-bold uppercase tracking-wider text-[#6A5A4F]">
                  ROOM CODE
                </span>
                <span className="font-mono-label text-xl font-extrabold tracking-[0.25em] text-[#1B1210]">
                  4829
                </span>
              </div>
              <div className="flex flex-col items-center gap-1 text-[#D6C7BE]">
                <KeyRound className="w-6 h-6 text-[#E8B84B]" />
                <span className="font-mono-label text-[10px] font-bold uppercase tracking-wider">
                  2 Phones
                </span>
              </div>
            </div>

            <div className="space-y-1.5 text-center sm:text-left">
              <h2 className="font-editorial font-extrabold text-xl sm:text-2xl uppercase tracking-tight text-[#FAF4E8]">
                ENTER CODE
              </h2>
              <p className="text-sm text-[#DDD0C8] leading-relaxed">
                Join a friend&apos;s courtroom using a room code.
              </p>
            </div>
          </div>

          <span className="w-full min-h-[48px] rounded-lg border border-[#E8B84B]/55 bg-[#2A1B18] group-hover:bg-[#E8B84B] group-hover:text-[#140B09] text-[#FAF4E8] px-4 py-2.5 font-editorial font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition">
            <span>Enter Room Code</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </button>
      </div>

      {/* Preserved Host Room Creation path without cluttering the two primary choices */}
      <div className="rounded-xl border border-white/12 bg-[#160E0C] px-4 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs sm:text-sm text-[#D6C7BE]">
          {realtimeAvailable ? (
            <Users className="w-4 h-4 text-[#E8B84B] shrink-0" />
          ) : (
            <Lock className="w-4 h-4 text-[#BFB0A6] shrink-0" />
          )}
          <span>
            {realtimeAvailable
              ? 'Hosting friends on separate devices? Create an online room and share your 4-digit code.'
              : 'Online 2-phone room sync requires Supabase configuration in .env (Pass & Play is ready).'}
          </span>
        </div>

        {realtimeAvailable && (
          <button
            type="button"
            onClick={onCreateOnlineRoom}
            className="shrink-0 rounded-lg border border-[#E8B84B]/50 bg-[#231713] hover:border-[#FFD84D] hover:text-[#FFD84D] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#FAF4E8] transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84D]"
          >
            Create Online Room →
          </button>
        )}
      </div>
    </section>
  );
}
