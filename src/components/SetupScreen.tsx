import { useEffect, useState } from 'react';
import { Gavel, Lock, Smartphone, Users, Zap, Flame, AlertCircle } from 'lucide-react';
import { DEFAULT_PLAYER_NAMES, SAMPLE_CASES } from '../shared/mockJudge';
import type { AppCopy, ScriptMode } from '../lib/copy';

interface SetupScreenProps {
  scriptMode: ScriptMode;
  copy: AppCopy;
  onStart: (data: { player1Name: string; player2Name: string; caseText: string }) => void;
  missingAssetCount: number;
}

export function SetupScreen({
  scriptMode,
  copy,
  onStart,
  missingAssetCount,
}: SetupScreenProps) {
  const defaults = DEFAULT_PLAYER_NAMES[scriptMode];
  const [player1Name, setPlayer1Name] = useState(defaults.player1);
  const [player2Name, setPlayer2Name] = useState(defaults.player2);
  const [caseText, setCaseText] = useState(
    scriptMode === 'roman' ? SAMPLE_CASES[2].textRoman : SAMPLE_CASES[2].textHi
  );
  const [error, setError] = useState<string | null>(null);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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
    });
  };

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
        {/* Fighter Select Row: Player 1 VS Player 2 */}
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-center">
          {/* Player 1 Corner */}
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

          {/* VS Stamp */}
          <div className="flex justify-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl border-[3px] border-[#0b0410] bg-[#ffd21f] text-[#120718] font-display text-lg font-extrabold -rotate-6 shadow-[3px_3px_0_#0b0410]">
              {copy.setup.vs}
            </div>
          </div>

          {/* Player 2 Corner */}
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

        {/* Mode Selector */}
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wide text-[#c7b3d6] mb-2">
            {copy.setup.modeLabel}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="rounded-2xl border-2 border-[#ffd21f] bg-[#2c143a] p-3 flex items-start gap-2.5 shadow-[3px_3px_0_#0b0410]">
              <div className="rounded-xl border-2 border-[#0b0410] bg-[#ffd21f] p-2 text-[#120718] shrink-0">
                <Smartphone className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-[#fff6e5]">
                  {copy.setup.passAndPlay}
                </p>
                <p className="text-xs text-[#e0cef0] mt-0.5">{copy.setup.passAndPlayDesc}</p>
              </div>
            </div>

            <div
              aria-disabled="true"
              className="rounded-2xl border-2 border-[#3a1d4c] bg-[#160a1e] p-3 flex items-start gap-2.5 opacity-65 cursor-not-allowed"
            >
              <div className="rounded-xl border-2 border-[#3a1d4c] bg-[#241230] p-2 text-[#b9a2ca] shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <p className="text-sm font-extrabold text-[#d4c2e2]">{copy.setup.onlineRoom}</p>
                  <span className="inline-flex items-center gap-1 rounded-md border border-[#3a1d4c] bg-[#2a1438] px-1.5 py-0.5 text-[10px] font-bold text-[#ffd21f]">
                    <Lock className="w-2.5 h-2.5" />
                    {copy.setup.onlineRoomBadge}
                  </span>
                </div>
                <p className="text-xs text-[#a58db6] mt-0.5">{copy.setup.onlineRoomDesc}</p>
              </div>
            </div>
          </div>
        </div>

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
          <span>{copy.setup.startButton}</span>
        </button>

        {/* Subtle media readiness pill */}
        {missingAssetCount > 0 && (
          <p className="text-center text-[11px] font-semibold text-[#c7b3d6]">
            {scriptMode === 'roman'
              ? `Real meme audio loaded! Visuals/gavel pending: ${missingAssetCount}/15 files missing in public/memes/.`
              : `असली मीम ऑडियो तैयार है! अभी public/memes/ में ${missingAssetCount}/15 विज़ुअल/गैवल फ़ाइलें बाकी हैं।`}
          </p>
        )}
      </form>
    </section>
  );
}
