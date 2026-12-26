import { describe, expect, it } from 'vitest';
import { newGame, perform } from '../src/core.ts';
import { actOf, progress } from '../src/progress.ts';
import { explore } from '../src/solver.ts';

/** Rejoue la solution d'un épisode et note les étapes que la mesure enverrait. */
async function steps(id: string) {
  const { episode } = await import(`../../../episodes/${id}/src/episode.ts`) as { episode: Parameters<typeof newGame>[0] };
  const seen = new Set<string>();
  let state = newGame(episode).state;
  for (const [i, act] of episode.acts!.entries()) {
    expect(actOf(episode, state)).toBe(act);
    for (const a of explore(episode, i ? act : undefined).solution!) {
      const r = perform(episode, state, a);
      for (const s of progress(episode, state, r.state, r.events)) seen.add(s);
      state = r.state;
    }
  }
  expect(state.done).toBe(true);
  return seen;
}

describe('les étapes de la mesure', () => {
  it.each(['ep01', 'ep02', 'ep03', 'ep04', 'ep05', 'ep06', 'ep07', 'ep08'])('%s : chaque acte se voit avancer', async (id) => {
    const seen = await steps(id);
    expect([...seen].filter((s) => s.startsWith('act:'))).toEqual(['act:acte2', 'act:acte3']);
    expect([...seen].some((s) => s.startsWith('goal:'))).toBe(true);
    expect(seen.size).toBeGreaterThan(12);
    for (const s of seen) expect(s).toMatch(/^(act|scene|goal|truth):[\w.]+$/);
  }, 60_000);
});
