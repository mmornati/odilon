/** Petites aides d'écriture, communes aux trois actes. */
import type { Hotspot, LabelSpec, PropSpec, SceneSpec, Step } from '@odilon/engine/core';

export const vary = (id: string, ...lines: Step[][]): Step => ({ turn: id, of: lines });
export const si = (cond: string, then: Step[], other?: Step[]): Step => ({ if: cond, then, ...(other ? { else: other } : {}) });
/** Odilon essaie de mentir : il bafouille, et la phrase va au carnet si elle peut un jour devenir vraie. */
export const bluff = (line: string, ...after: Step[]): Step[] => [{ mood: 'mensonge' }, line, { mood: 'poli' }, ...after];
/** Un passage vers un autre lieu. */
export const exit = (id: string, rect: Hotspot['rect'], stand: [number, number], to: string, look: string): Hotspot =>
  ({ id, rect, stand, verbs: { look: [look], use: [{ go: to }] }, items: { _: ['o:sortie.objet'] } });

/** Entrer par le petit bout de la lorgnette, puis ce qui arrive en bas. */
export const entrer = (to: string, ...then: Step[]): Step[] => [{ set: 'entre' }, { go: to, by: 'lorgnette' }, ...then];

/** Les endroits de la planète vue de dessus, où l'on peut entrer ou poser quelque chose. */
const ZONES = {
  z_ville: [860, 800, 330, 310], z_mont: [1185, 815, 125, 100], z_desert: [1330, 830, 460, 300], z_mer: [890, 355, 390, 360],
  z_vallee: [1420, 330, 230, 290], z_pres: [1300, 630, 260, 175], z_bord: [600, 480, 170, 520],
} satisfies Record<string, Hotspot['rect']>;
export type Zone = keyof typeof ZONES;
/**
 * La planète, en gros plan. Chaque zone a son regard, son arrivée par la lorgnette (absente : une phrase le dit),
 * et une réponse par objet que l'on pourrait y poser. Aucune ne casse rien : Paulette veille.
 */
export const planete = (retour: string, zones: Partial<Record<Zone, { look: Step[]; vers?: Step[]; talk?: Step[]; items?: Record<string, Step[]>; when?: string }>>, props: PropSpec[], night?: string): SceneSpec => ({
  art: 'planete', music: 'manege_doux', walk: [0, 1300, 2560, 1400], depth: [1, 1], close: [2240, 520], enter: { start: [1280, 1350] }, actors: {}, props,
  ...(night ? { night, dusk: 0.8 } : {}),
  labels: [{ key: 'panneau.redresser', at: [2260, 1210], size: 62, width: 420, hand: true, angle: -4, color: '#f6ecd2' }],
  hotspots: [
    ...Object.entries(zones).map(([id, z]): Hotspot => {
      const vers = z.vers ? [si('has:lorgnette', z.vers, ['o:petit.trop_grand'])] : [`o:${id}.entrer`];
      return {
        id, rect: ZONES[id as Zone], stand: [1280, 1350], ...(z.when ? { when: z.when } : {}),
        verbs: { look: z.look, ...(z.talk ? { talk: z.talk } : {}), use: vers }, items: { lorgnette: vers, ...z.items, _: ['o:poser.non'] },
      };
    }),
    { id: 'redresser', rect: [2060, 1120, 420, 180], stand: [1280, 1350], verbs: { look: ['o:redresser.regard'], use: [{ go: retour }] }, items: { _: ['o:poser.table'] } },
  ],
});

/** L'étiquette de la boîte à chapeau, posée sur son dessin (x, y : le bas de la boîte ; s : sa taille). */
export const etiquetteBoite = (x: number, y: number, s: number, z?: number): LabelSpec[] =>
  ([['panneau.fragile', -137, 44, '#a8322f'], ['panneau.habite', -95, 34, undefined]] as const)
    .map(([key, dy, size, color]) => ({ key, at: [x + 41 * s, y + dy * s], size: size * s, width: 195 * s, angle: -4, ...(color ? { color } : {}), ...(z ? { z } : {}) }));
