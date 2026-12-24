import { useEffect, useState } from 'react';
import { Scale, Languages } from 'lucide-react';
import type { PlayerSlot, ReactionKey, Room, Turn, Verdict } from './shared/types';
import { getCopy, type ScriptMode } from './lib/copy';
import { requestJudgeRoast, requestJudgeVerdict } from './lib/judgeClient';
import {
  auditMemeAssets,
  preloadMemeAssets,
  stopMemeAudio,
  type MemeAvailabilityReport,
} from './lib/memeMap';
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

function makeJoinCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < 4; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export default function App() {
  const [scriptMode, setScriptMode] = useState<ScriptMode>('roman');
  const [room, setRoom] = useState<Room | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [verdict, setVerdict] = useState<Verdict | null>(null);

  const [isBuffering, setIsBuffering] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [activeReaction, setActiveReaction] = useState<ReactionKey>('court_open');
  const [reactionTriggerId, setReactionTriggerId] = useState(0);
  const [activeJudgeLine, setActiveJudgeLine] = useState('');
  const [usedFallbackLast, setUsedFallbackLast] = useState(false);

  const [muted, setMuted] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const [assetReport, setAssetReport] = useState<MemeAvailabilityReport | null>(null);

  const copy = getCopy(scriptMode);
  const ttsSupported = isSpeechSynthesisSupported();

  // Audit local public/memes/ files on mount & preload core visuals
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
    };
  }, []);

  const triggerReaction = (key: ReactionKey, line = '') => {
    setActiveReaction(key);
    setActiveJudgeLine(line);
    setReactionTriggerId((prev) => prev + 1);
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

  const handleStartCourt = (data: {
    player1Name: string;
    player2Name: string;
    caseText: string;
  }) => {
    const newRoom: Room = {
      id: makeLocalId('room'),
      joinCode: makeJoinCode(),
      status: 'p1_turn',
      player1Name: data.player1Name,
      player2Name: data.player2Name,
      currentTurn: 'player1',
      caseText: data.caseText,
      createdAt: new Date().toISOString(),
    };
    setRoom(newRoom);
    setTurns([]);
    setVerdict(null);
    setIsBuffering(false);
    setIsListening(false);
    setUsedFallbackLast(false);
    triggerReaction('court_open');
  };

  const handleSubmitTurn = async (transcript: string) => {
    if (!room || isBuffering) return;
    const speaker: PlayerSlot = turns.length === 0 ? 'player1' : 'player2';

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

    // Show roast text immediately & trigger local meme clip in parallel
    triggerReaction(data.reactionKey, data.judgeLine);

    if (ttsEnabled && !muted) {
      const roastSummary = data.roasts.map((r) => r.line).join(' ');
      speakAccessibilityFallback(`${data.judgeLine} ${roastSummary}`, true);
    }
  };

  const handleRequestVerdict = async () => {
    if (!room || isBuffering || turns.length < 2) return;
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

    if (ttsEnabled && !muted) {
      speakAccessibilityFallback(`${data.ruling} ${data.punishment}`, true);
    }
  };

  const handleReplaySameCase = () => {
    if (!room) return;
    stopMemeAudio();
    stopAccessibilityFallback();
    setTurns([]);
    setVerdict(null);
    setIsBuffering(false);
    setIsListening(false);
    setUsedFallbackLast(false);
    setRoom({
      ...room,
      id: makeLocalId('room'),
      status: 'p1_turn',
      currentTurn: 'player1',
      createdAt: new Date().toISOString(),
    });
    triggerReaction('court_open');
  };

  const handleResetToSetup = () => {
    stopMemeAudio();
    stopAccessibilityFallback();
    setRoom(null);
    setTurns([]);
    setVerdict(null);
    setIsBuffering(false);
    setIsListening(false);
    setUsedFallbackLast(false);
    setActiveJudgeLine('');
  };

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
                : 'text-[#d8c6e6] hover:text-[#fff6e5]'
            }`}
          >
            {copy.scriptToggleRoman}
          </button>
          <button
            type="button"
            onClick={() => setScriptMode('devanagari')}
            className={`min-h-[32px] px-2.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
              scriptMode === 'devanagari'
                ? 'bg-[#22e6ff] text-[#120718]'
                : 'text-[#d8c6e6] hover:text-[#fff6e5]'
            }`}
          >
            {copy.scriptToggleDevanagari}
          </button>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-6 py-3 sm:py-5 flex flex-col justify-center">
        {currentStatus === 'setup' && (
          <SetupScreen
            scriptMode={scriptMode}
            copy={copy}
            onStart={handleStartCourt}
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
            onToggleMute={handleToggleMute}
            onToggleTts={handleToggleTts}
            onListeningChange={setIsListening}
            onSubmitTurn={(text) => void handleSubmitTurn(text)}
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
            onToggleMute={handleToggleMute}
            onReplaySameCase={handleReplaySameCase}
            onNewCase={handleResetToSetup}
          />
        )}
      </main>

      {/* Minimal footer */}
      <footer className="w-full max-w-5xl mx-auto px-3 sm:px-6 py-3 text-center text-[11px] font-semibold text-[#9a81ab]">
        Court Kalesh · Pass &amp; Play MVP · No AI keys in browser
      </footer>
    </div>
  );
}
