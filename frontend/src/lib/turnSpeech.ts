import type { PlayerSlot, Turn } from '../../../shared/types';

export type TurnSpeechMode = 'roman' | 'devanagari';

/**
 * Builds one shared courtroom response from the current speaker's roast and the
 * judge's contextual handoff question. It intentionally does not depend on the
 * local player's slot, so online clients speak the same response for a turn.
 */
export function buildTurnVoiceSpeech(
  turn: Turn,
  playerNames: { player1: string; player2: string },
  mode: TurnSpeechMode,
): string {
  const nextSlot: PlayerSlot = turn.player === 'player1' ? 'player2' : 'player1';
  const nextName = playerNames[nextSlot];
  const currentSpeakerRoast = turn.judgeRoasts.find((roast) => roast.player === turn.player)?.line ?? '';
  const snippet = turn.transcript.trim().replace(/\s+/g, ' ').slice(0, 70);

  const handoff = turn.handoffPrompt?.trim() || (mode === 'devanagari'
    ? `${nextName}, कटघरे में बताइए—"${snippet}" वाले बयान का आपके पास क्या सबूत है?`
    : `${nextName}, katghare mein batao—"${snippet}" wale bayaan ka tumhare paas kya saboot hai?`);

  return [currentSpeakerRoast, handoff].filter(Boolean).join(' ');
}
