/** Le testeur automatique : essaie toutes les actions possibles depuis tous les états possibles. */
import { type Action, type Episode, type State, actions, goals, newGame, perform } from './core.ts';

/** Le carnet ne compte dans l'état que si une condition le consulte (« lie:… »). */
const idFor = (ep: Episode) => {
  const lies = JSON.stringify([ep.scenes, ep.dialogues, ep.items, ep.combos]).includes('lie:');
  return (s: State) => JSON.stringify([s.scene, [...s.flags].sort(), [...s.items].sort(), lies ? [...s.lies].sort() : [], s.talk, s.done,
    ...(s.others ? [s.hero, Object.entries(s.others).sort(([a], [b]) => (a < b ? -1 : 1)).map(([h, o]) => [h, o.scene, [...o.items].sort()])] : [])]);
};

export interface Report {
  states: number;
  tried: number;
  /** États d'où la fin n'est plus atteignable : doit rester vide. */
  stuck: State[];
  /** Actions qui ne répondent rien : doit rester vide. */
  silent: string[];
  /** Répliques, notes et objets rencontrés, pour vérifier les fichiers de langue et le contenu mort. */
  keys: Set<string>;
  /** Un plus court chemin jusqu'à la fin. */
  solution: Action[] | null;
}

/** Essaie un acte entier ; l'arrivée à l'acte suivant compte comme une fin. */
export function explore(ep: Episode, chapter?: string, limit = 120_000, recalled: string[] = []): Report {
  const id = idFor(ep);
  const first = newGame(ep, chapter, recalled);
  const seen = new Map<string, State>([[id(first.state), first.state]]);
  const parents = new Map<string, Set<string>>();
  const via = new Map<string, [string, Action]>();
  const keys = new Set<string>();
  const silent = new Set<string>();
  const queue = [first.state];
  const ends: string[] = [];
  let tried = 0;
  const collect = (events: typeof first.events) => {
    for (const e of events) {
      if (e.e === 'say') keys.add(e.key);
      if (e.e === 'toast') keys.add(`${e.kind}:${e.id}`);
    }
  };
  collect(first.events);
  for (let state = queue.shift(); state; state = queue.shift()) {
    const from = id(state);
    for (const l of goals(ep, state)) for (const g of l.goals) keys.add(`but.${l.id}.${g.id}.${g.hint ?? 'fait'}`);
    if (state.done || state.act !== first.state.act) { ends.push(from); continue; }
    for (const a of actions(ep, state)) {
      const turns = { ...state.turns };
      const r = perform(ep, state, a);
      collect(r.events);
      if (a.t !== 'leave' && r.events.length < 2) silent.add(JSON.stringify(a));
      // Refaire la même action fait défiler les répliques « turn », sans changer l'histoire.
      for (let i = 0, again = r; i < 4 && JSON.stringify(again.state.turns) !== JSON.stringify(turns); i++) {
        Object.assign(turns, again.state.turns);
        again = perform(ep, { ...state, turns }, a);
        collect(again.events);
        if (id(again.state) !== id(r.state)) throw new Error(`Une réplique « turn » modifie l’histoire : ${JSON.stringify(a)}`);
      }
      tried++;
      const to = id(r.state);
      if (!parents.has(to)) parents.set(to, new Set());
      parents.get(to)!.add(from);
      if (!seen.has(to)) {
        seen.set(to, r.state); via.set(to, [from, a]); queue.push(r.state);
        if (seen.size > limit) throw new Error('Trop d’états à explorer.');
      }
    }
  }
  const ok = new Set(ends);
  const back = [...ends];
  for (let k = back.pop(); k; k = back.pop()) for (const p of parents.get(k) ?? []) if (!ok.has(p)) { ok.add(p); back.push(p); }
  let solution: Action[] | null = null;
  if (ends[0]) {
    solution = [];
    for (let k = ends[0]; via.has(k); k = via.get(k)![0]) solution.unshift(via.get(k)![1]);
  }
  return { states: seen.size, tried, stuck: [...seen].filter(([k]) => !ok.has(k)).map(([, s]) => s), silent: [...silent], keys, solution };
}
