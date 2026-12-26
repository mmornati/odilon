import { type Episode, type Event, type State, check } from './core.ts';

/** La mesure des visites, fournie par la page. L'engine n'envoie que des noms et des nombres, jamais un texte. */
export interface Measure {
  /** Le navigateur demande à ne pas être suivi : le joueur n'a rien à régler. */
  readonly blocked: boolean;
  on: boolean;
  track(name: string, data?: Record<string, string | number | boolean>): void;
  /** Ce qui accompagne tous les événements suivants. */
  about(data: Record<string, string>): void;
}

export const actOf = (ep: Episode, s: State) => s.act ?? ep.acts?.[0] ?? 'acte1';

/** Ce qu'une action vient de faire avancer : un acte, un lieu, un mensonge devenu vrai ou un but du carnet. */
export function progress(ep: Episode, before: State, after: State, events: Event[]): string[] {
  const steps = events.flatMap((e) => e.e === 'act' ? [`act:${e.act}`] : e.e === 'scene' ? [`scene:${e.scene}`] : e.e === 'toast' && e.kind === 'truth' ? [`truth:${e.id}`] : []);
  // D'un acte à l'autre, les conditions repartent de zéro : les comparer n'aurait pas de sens.
  if (before.act === after.act) for (const l of ep.goals ?? []) if (l.act === after.act) for (const g of l.goals) if (check(after, g.done) && !check(before, g.done)) steps.push(`goal:${l.id}.${g.id}`);
  return [...new Set(steps)];
}
