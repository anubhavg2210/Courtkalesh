import type { PlayerAvatarId } from './avatars';
import type { JudgePersonaId } from './judges';

export type { JudgePersonaId, PlayerAvatarId };

export type ReactionKey =
  | 'court_open'
  | 'poor_me'
  | 'weak_excuse'
  | 'contradiction'
  | 'valid_point'
  | 'judge_buffering'
  | 'verdict_win'
  | 'verdict_lose';

export type PlayerSlot = 'player1' | 'player2';
export type RoomStatus = 'setup' | 'p1_turn' | 'p2_turn' | 'verdict';
export type JudgeSource = 'live' | 'fallback';
export type SamosaAward = 1 | 3 | 5;

export const SAMOSA_TO_CHAI = 5;
export const SLAP_COST_CHAI = 8; // 1 samosa (5 chai) + 3 chai
export const SLAP_COST_SAMOSAS = SLAP_COST_CHAI;

export function splitSnacks(totalChai: number): { samosas: number; chai: number } {
  const safe = Math.max(0, Math.floor(totalChai));
  return {
    samosas: Math.floor(safe / SAMOSA_TO_CHAI),
    chai: safe % SAMOSA_TO_CHAI,
  };
}

export interface SlapEventPayload {
  attacker: PlayerSlot;
  victim: PlayerSlot;
  slappedAt: string;
}

export interface Room {
  id: string;
  joinCode: string;
  roomTag?: string;
  judgeId?: JudgePersonaId;
  status: RoomStatus;
  player1Name: string;
  player2Name: string;
  player1Avatar?: PlayerAvatarId;
  player2Avatar?: PlayerAvatarId;
  currentTurn: PlayerSlot;
  caseText: string;
  createdAt: string;
}

export interface PlayerRoast {
  player: PlayerSlot;
  line: string;
}

export interface Turn {
  roomId: string;
  player: PlayerSlot;
  transcript: string;
  submittedAt: string;
  judgeRoasts: PlayerRoast[]; // must contain both players
  reactionKey: ReactionKey;
  judgeLine?: string;
  handoffPrompt?: string;
  samosaAward?: SamosaAward;
  judgeSource?: JudgeSource;
}

export interface Verdict {
  roomId: string;
  winner: PlayerSlot;
  ruling: string;
  punishment: string;
  roasts: PlayerRoast[]; // final roast for both players
  reactionKey: 'verdict_win' | 'verdict_lose';
  createdAt: string;
  judgeSource?: JudgeSource;
}

export interface RoastRequest {
  caseText: string;
  playerNames: { player1: string; player2: string };
  speaker: PlayerSlot;
  transcript: string;
  voiceInput?: boolean;
  voiceAlternatives?: string[];
  priorTurns: Turn[];
  judgeId?: JudgePersonaId;
}

export interface RoastResponse {
  roasts: PlayerRoast[]; // exactly one roast for each player
  judgeLine: string;
  handoffPrompt?: string;
  reactionKey: ReactionKey;
  samosaAward?: SamosaAward;
  normalizedTranscript?: string;
}

export interface VerdictRequest {
  caseText: string;
  playerNames: { player1: string; player2: string };
  turns: Turn[];
  judgeId?: JudgePersonaId;
}

export interface VerdictResponse {
  winner: PlayerSlot;
  ruling: string;
  punishment: string;
  roasts: PlayerRoast[];
  reactionKey: 'verdict_win' | 'verdict_lose';
}

export interface RoomLobbyInfo {
  joinCode: string;
  roomTag: string;
  hostName?: string;
}

export interface ParticipantProfilePayload {
  playerSlot: PlayerSlot;
  displayName?: string;
  avatarId?: PlayerAvatarId;
}

export type RealtimeEvent =
  | { type: 'ROOM_CREATED'; payload: RoomLobbyInfo }
  | { type: 'PARTICIPANT_UPDATED'; payload: ParticipantProfilePayload }
  | { type: 'CASE_OPENED'; payload: Room }
  | { type: 'TURN_SUBMITTED'; payload: Turn }
  | { type: 'PLAYER_SLAPPED'; payload: SlapEventPayload }
  | { type: 'VERDICT_REQUESTED'; payload: { requestedBy: PlayerSlot } }
  | { type: 'VERDICT_READY'; payload: Verdict }
  | { type: 'GAME_RESET' }
  | { type: 'SYNC_REQUEST'; payload: { requester: PlayerSlot } };
