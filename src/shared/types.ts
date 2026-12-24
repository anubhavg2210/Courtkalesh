export type LanguageMode = 'hi-en' | 'hi'; // 'hi-en' = Roman Hindi/Hinglish (default), 'hi' = Devanagari

export type PlayerSlot = 'player1' | 'player2';

export type RoomStatus =
  | 'setup'
  | 'p1_turn'
  | 'p2_turn'
  | 'verdict'
  | 'closed';

export type ReactionKey =
  | 'court_open'
  | 'poor_me'
  | 'weak_excuse'
  | 'contradiction'
  | 'judge_buffering'
  | 'verdict_win'
  | 'verdict_lose';

export interface PlayerNames {
  player1: string;
  player2: string;
}

export interface Room {
  id: string;
  joinCode: string;
  status: RoomStatus;
  player1Name: string;
  player2Name: string;
  currentTurn: PlayerSlot;
  caseText: string;
  language: LanguageMode;
  createdAt: string;
}

export interface PlayerRoast {
  player: string;
  text: string;
}

export interface Turn {
  roomId: string;
  player: PlayerSlot;
  speakerName: string;
  transcript: string;
  submittedAt: string;
  judgeLine: string;
  roasts: PlayerRoast[];
  reactionKey: ReactionKey;
}

export interface Verdict {
  roomId: string;
  winner: string;
  ruling: string;
  punishment: string;
  roasts: PlayerRoast[];
  reactionKey: ReactionKey;
  createdAt: string;
}

export interface SampleDispute {
  id: string;
  title: string;
  caseText: string;
  caseTextRoman: string;
}

export interface RoastRequest {
  action: 'roast';
  caseText: string;
  playerNames: PlayerNames;
  speaker: PlayerSlot;
  transcript: string;
  priorTurns: Pick<Turn, 'speakerName' | 'transcript' | 'judgeLine'>[];
  language?: LanguageMode;
}

export interface RoastResponse {
  roasts: PlayerRoast[];
  judgeLine: string;
  reactionKey: ReactionKey;
}

export interface VerdictRequest {
  action: 'verdict';
  caseText: string;
  playerNames: PlayerNames;
  turns: Pick<Turn, 'speakerName' | 'transcript' | 'judgeLine'>[];
  language?: LanguageMode;
}

export interface VerdictResponse {
  winner: string;
  ruling: string;
  punishment: string;
  roasts: PlayerRoast[];
  reactionKey: ReactionKey;
}

export type JudgeApiRequest = RoastRequest | VerdictRequest;
export type JudgeApiResponse = RoastResponse | VerdictResponse;

export type RealtimeEvent =
  | { type: 'CASE_OPENED'; payload: Room }
  | { type: 'TURN_SUBMITTED'; payload: Turn }
  | { type: 'VERDICT_READY'; payload: Verdict }
  | { type: 'GAME_RESET' }
  | { type: 'SYNC_REQUEST'; payload: { requester: PlayerSlot } };

export interface MemeAsset {
  id: string;
  title: string;
  eventTags: ReactionKey[];
  mediaType: 'gif' | 'webp' | 'mp4';
  src: string;
  audioSrc?: string;
  durationMs: number;
  volume: number;
  language: LanguageMode;
  fallbackCaption: string;
  cooldownMs: number;
  sourceNote: string;
}
