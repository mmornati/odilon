/** Petites aides d'écriture, communes aux trois actes. */
import type { Choice, Hotspot, SceneSpec, Step } from '@odilon/engine/core';

export const vary = (id: string, ...lines: Step[][]): Step => ({ turn: id, of: lines });
export const si = (cond: string, then: Step[], other?: Step[]): Step => ({ if: cond, then, ...(other ? { else: other } : {}) });
/** Odilon essaie de mentir : il bafouille, et la phrase va au carnet si elle peut un jour devenir vraie. */
export const bluff = (line: string, ...after: Step[]): Step[] => [{ mood: 'mensonge' }, line, { mood: 'poli' }, ...after];
/** Un passage vers un autre lieu. */
export const exit = (id: string, rect: [number, number, number, number], stand: [number, number], to: string, look: string, when?: string): SceneSpec['hotspots'][number] =>
  ({ id, rect, stand, ...(when ? { when } : {}), verbs: { look: [look], use: [{ go: to }] }, items: { _: ['o:sortie.objet'] } });

/** La valise suit Odilon partout : la même zone dans chaque lieu, avec ce qu'on peut y faire de plus. */
export const valise = (verbs: Hotspot['verbs'] = {}, items: Record<string, Step[]> = {}, when?: string): Hotspot => ({
  id: 'valise', rect: [-150, -230, 300, 240], stand: [0, 0], follow: true, ...(when ? { when } : {}),
  verbs: { look: [vary('valise', ['o:valise.regard'], ['o:valise.regard2'])], talk: [vary('valise_dit', ['v:valise.grince', 'o:valise.oui'], ['v:valise.grince2', 'o:valise.oui2'])], use: ['o:valise.ouvrir'], ...verbs },
  items: { etiquettes: ['o:valise.etiquette'], ...items, _: ['o:valise.objet'] },
});

/**
 * Une réponse en morceaux : chaque morceau se relève d'un clic. Les innocents ont une plaisanterie ;
 * le détail de trop, relevé trop tôt, donne une note et rien d'autre.
 */
export const morceaux = (all: Record<string, Step[]>): Choice[] => Object.entries(all).map(([id, steps]) => ({ id, piece: true, steps }));
/** Le détail de trop : `preuve` est ce qu'il faut avoir vu pour qu'il serve. */
export const detail = (preuve: string, fait: string, note: string, ensuite: Step[], deja: Step[]): Step[] =>
  [si(fait, deja, [si(preuve, ensuite, ['o:detail.trop', { note }])])];
