/** Petites aides d'écriture, communes aux trois actes. */
import type { ActorSpec, Hotspot, LabelSpec, Step } from '@odilon/engine/core';

export const vary = (id: string, ...lines: Step[][]): Step => ({ turn: id, of: lines });
export const si = (cond: string, then: Step[], other?: Step[]): Step => ({ if: cond, then, ...(other ? { else: other } : {}) });
/** Odilon essaie de mentir : il bafouille, et rien ne sort. */
export const bluff = (line: string, ...after: Step[]): Step[] => [{ mood: 'mensonge' }, line, { mood: 'poli' }, ...after];
/** Un passage vers un autre lieu. */
export const exit = (id: string, rect: Hotspot['rect'], stand: [number, number], use: Step[], look: string, objet: string): Hotspot =>
  ({ id, rect, stand, verbs: { look: [look], use }, items: { _: [objet] } });

/** Les panneaux de chaque lieu : les mêmes dans tous les actes. */
export const panneaux = {
  guichets: [
    { key: 'panneau.enseigne', at: [1280, 115], size: 78, width: 1230, color: '#a8322f' }, { key: 'panneau.un', at: [1240, 302], size: 70, color: '#3a2418' },
    { key: 'panneau.douze', at: [260, 350], size: 48, color: '#3a2418' }, { key: 'panneau.deux', at: [2300, 350], size: 50, color: '#3a2418' },
    { key: 'panneau.ferme', at: [260, 684], size: 38, width: 190, color: '#fbf6e8' }, { key: 'panneau.ferme', at: [2300, 684], size: 38, width: 190, color: '#fbf6e8' },
  ],
  bureau: [{ key: 'panneau.decouvre', at: [1130, 193], size: 36, width: 520, color: '#fbf6e8' }, { key: 'panneau.dos', at: [1825, 288], size: 46, width: 210, color: '#d9b98a', hand: true }],
  dernier: [{ key: 'panneau.zero', at: [1200, 908], size: 66, width: 160, angle: -3, color: '#2a1f2a' }],
} satisfies Record<string, LabelSpec[]>;

export const index: ActorSpec = {
  rig: 'index', at: [1700, 1390], scale: 0.94, head: 1330, shadow: 230,
  dress: ([['sifflet', 1], ['bonnet', 2], ['crayon', 3], ['serviette', 4]] as const).flatMap(([o, i]) => [{ piece: `ouvert-${i}`, hide: true, when: `!${o}_trouve & !a3` }, { piece: `tiroir-${i}`, hide: true, when: `${o}_trouve | a3` }]),
};
