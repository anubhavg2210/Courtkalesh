import { AlertCircle, Gavel, RotateCcw } from 'lucide-react';
import { DEFAULT_JUDGE_ID, getJudgePersona, type JudgePersonaId } from '../../../shared/judges';
import { JudgeAvatarArt } from './CourtAvatars';
import { CourtLogoMark } from './landing/LandingArtwork';
import type { ScriptMode } from '../lib/copy';

interface CourtLoadingScreenProps {
  judgeId?: JudgePersonaId;
  scriptMode: ScriptMode;
  statusDetail: string;
  errorMessage?: string | null;
  onRetry?: () => void;
  onBack: () => void;
}

export function CourtLoadingScreen({
  judgeId = DEFAULT_JUDGE_ID,
  scriptMode,
  statusDetail,
  errorMessage = null,
  onRetry,
  onBack,
}: CourtLoadingScreenProps) {
  const persona = getJudgePersona(judgeId);
  const judgeName = scriptMode === 'devanagari' ? persona.nameHi : persona.nameRoman;

  return (
    <section
      aria-live="polite"
      className="w-full max-w-xl mx-auto py-8 sm:py-14 px-2"
    >
      <div className="rounded-2xl border border-[#E8B84B]/35 bg-[#1B120F] p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.55)] text-center space-y-5">
        <div className="flex items-center justify-center gap-4">
          <div className="relative flex items-center justify-center">
            <CourtLogoMark className="w-12 h-12" />
            {!errorMessage && (
              <span
                aria-hidden="true"
                className="absolute -bottom-1 -right-1 rounded-full bg-[#E8B84B] text-[#140B09] p-1 border border-[#0A080D]"
              >
                <Gavel className="w-3.5 h-3.5 animate-pulse" />
              </span>
            )}
          </div>
          <JudgeAvatarArt judgeId={judgeId} className="w-20 h-20" />
        </div>

        <div className="space-y-2">
          <h1 className="font-editorial font-extrabold uppercase tracking-tight text-2xl sm:text-3xl text-[#FFD84D]">
            PREPARING THE COURTROOM...
          </h1>
          <p className="text-sm sm:text-base font-semibold text-[#FAF4E8]">
            {judgeName} is getting ready to hear your case.
          </p>
          <p className="text-xs sm:text-sm text-[#BFB0A6]">
            Justice is loading. Drama is guaranteed.
          </p>
        </div>

        {!errorMessage ? (
          <div className="space-y-2.5 pt-1">
            {/* Indeterminate loading bar reflecting real connection/audio init (no fake percentages) */}
            <div className="h-2 w-full rounded-full bg-[#120B0A] border border-white/10 overflow-hidden">
              <div className="h-full w-1/2 rounded-full bg-[#E8B84B] animate-pulse" />
            </div>
            <p className="font-mono-label text-xs text-[#D6C7BE]">{statusDetail}</p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onBack}
                className="text-xs font-semibold text-[#BFB0A6] hover:text-[#FAF4E8] underline cursor-pointer"
              >
                Cancel and return to setup
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3 pt-1">
            <div className="rounded-lg border border-[#FF3F91]/60 bg-[#FF3F91]/10 px-4 py-3 text-left text-xs sm:text-sm font-semibold text-[#ffb8d4] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="flex-1 min-h-[44px] rounded-lg bg-[#E8B84B] hover:bg-[#FFD84D] px-4 py-2 text-sm font-bold text-[#140B09] border border-[#0A080D] inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Try Again</span>
                </button>
              )}
              <button
                type="button"
                onClick={onBack}
                className="flex-1 min-h-[44px] rounded-lg border border-white/20 bg-[#120B0A] hover:border-[#E8B84B] px-4 py-2 text-sm font-semibold text-[#FAF4E8] cursor-pointer"
              >
                Back to Setup
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
