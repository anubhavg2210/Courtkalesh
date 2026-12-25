/** Local development timing only; never sends transcript or player data anywhere. */
export function logJudgeTiming(stage: string, elapsedMs: number, detail?: string): void {
  if (!import.meta.env.DEV) return;
  const suffix = detail ? ` · ${detail}` : '';
  console.info(`[Court Kalesh timing] ${stage}: ${Math.round(elapsedMs)}ms${suffix}`);
}
