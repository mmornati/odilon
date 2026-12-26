/** Petites aides d'écriture, communes aux trois actes. */
import type { Dialogue, Hotspot, LabelSpec, SceneSpec, Step } from '@odilon/engine/core';

export const vary = (id: string, ...lines: Step[][]): Step => ({ turn: id, of: lines });
export const si = (cond: string, then: Step[], other?: Step[]): Step => ({ if: cond, then, ...(other ? { else: other } : {}) });
/** Odilon essaie de mentir : il bafouille, et la phrase va au carnet si elle peut un jour devenir vraie. */
export const bluff = (line: string, ...after: Step[]): Step[] => [{ mood: 'mensonge' }, line, { mood: 'poli' }, ...after];
/** Un passage vers un autre lieu. */
export const exit = (id: string, rect: Hotspot['rect'], stand: [number, number], to: string, look: string): Hotspot =>
  ({ id, rect, stand, verbs: { look: [look], use: [{ go: to }] }, items: { _: ['o:sortie.objet'] } });

/**
 * Une phrase entendue, à noter telle quelle ou à retourner. Le contraire n'est proposé qu'une fois la règle des cocardes lue ;
 * il est écrit d'avance dans les textes. `suite` : la conversation où l'on revient après l'avoir retournée.
 */
export const phrase = (qui: string, suite: string, contraire: Step[], tel: Step[]): Dialogue => ({
  with: qui, choices: [
    { id: 'contraire', flip: true, when: 'regle', steps: [{ sfx: 'papier' }, ...contraire, { talk: suite }] },
    { id: 'telle', quiet: true, steps: [{ sfx: 'papier' }, ...tel] },
  ],
});

/** Une erreur de lecture, un mauvais panneau : on se retrouve dans le placard. Toujours le même. Quelqu'un finit par y mettre une chaise. */
export const auPlacard = (lieu = 'placard'): Step[] => [
  { sfx: 'placard' }, { go: lieu },
  si('pl2', [vary('placard', ['o:placard.trois'], ['o:placard.quatre'])], [si('pl1', [{ set: 'pl2' }, 'o:placard.encore'], [{ set: 'pl1' }, 'o:placard.un'])]),
];

/** L'écharpe du maire, écrite par-dessus son dessin. x, y : ses pieds ; s : sa taille. */
export const echarpe = (x: number, y: number, s: number, mirror: boolean, when?: string): LabelSpec =>
  ({ key: 'panneau.echarpe', at: [x + (mirror ? -1 : 1) * 6 * s, y - 466 * s], size: 40 * s, width: 330 * s, angle: mirror ? -49.5 : 49.5, color: '#a8322f', z: y + 1, ...(when ? { when } : {}) });
/** Le nom de la machine, sur son fronton. */
export const fronton = (x: number, y: number, s: number, when?: string): LabelSpec =>
  ({ key: 'panneau.sincere', at: [x, y - 910 * s], size: 46 * s, width: 250 * s, color: '#4a2f5a', z: y + 1, ...(when ? { when } : {}) });

/** Les panneaux de chaque lieu : les mêmes dans tous les actes. */
export const panneaux = {
  promenade: [
    { key: 'panneau.quittez', at: [630, 300], size: 52, width: 760, color: '#a8322f' }, { key: 'panneau.bobard', at: [630, 368], size: 60, width: 800 },
    { key: 'panneau.heure', at: [380, 742], size: 38, width: 220 }, { key: 'panneau.eau', at: [2130, 1222], size: 48, width: 290 },
    { key: 'panneau.grand_hotel', at: [1490, 482], size: 33, width: 270, angle: -3, color: '#fbf6e8' }, { key: 'panneau.palais', at: [1500, 602], size: 38, width: 290, angle: 3, color: '#fbf6e8' },
    { key: 'panneau.sortie', at: [1530, 722], size: 38, width: 250, angle: -2, color: '#fbf6e8' }, { key: 'panneau.interet', at: [1960, 520], size: 50, width: 400, color: '#f6ecd2' },
  ],
  hall: [
    { key: 'panneau.championne', at: [480, 652], size: 32, width: 440 }, { key: 'panneau.closes', at: [1420, 485], size: 42, width: 510, color: '#f6ecd2' },
    { key: 'panneau.honnetes', at: [1420, 952], size: 34, width: 410, z: 1002 }, { key: 'panneau.sortie', at: [2220, 396], size: 44, width: 290, color: '#f6ecd2' },
  ],
  scene: [{ key: 'panneau.grand_prix', at: [1280, 268], size: 58, width: 380, color: '#f6ecd2' }, { key: 'panneau.du_bobard', at: [1280, 344], size: 68, width: 400, color: '#f2bd45' }],
  bains: [{ key: 'panneau.serviette', at: [1970, 94], size: 50, width: 560, color: '#f6ecd2' }],
} satisfies Record<string, LabelSpec[]>;

/** Le guichetier, derrière son comptoir. */
export const guichetier = { rig: 'guichetier', at: [1400, 1000] as [number, number], scale: 0.86, head: 400, shadow: 0 };

/** Le placard, d'où l'on sort toujours par la même porte. */
export const placard = (sortie: Step[], plus: SceneSpec['hotspots'] = [], accessoires: SceneSpec['props'] = []): SceneSpec => ({
  art: 'placard', music: 'bobard_dedans', walk: [420, 1180, 2060, 1400], depth: [0.78, 0.9], enter: { start: [700, 1330] }, actors: {},
  props: [{ image: 'chaise', when: 'pl2' }, { image: 'coussin', when: 'pl3' }, ...accessoires], labels: [],
  hotspots: [
    { id: 'porte_placard', rect: [350, 230, 520, 860], stand: [620, 1210], verbs: { look: ['o:porte_placard.regard'], use: sortie }, items: { _: ['o:sortie.objet'] } },
    { id: 'balai', rect: [2230, 420, 240, 820], stand: [2020, 1300], verbs: { look: ['o:balai.regard'], talk: ['o:balai.parler'], take: ['o:balai.prendre'] }, items: { _: ['o:balai.objet'] } },
    { id: 'etagere', rect: [1550, 190, 680, 210], stand: [1800, 1220], verbs: { look: ['o:etagere.regard'] }, items: { _: ['o:balai.objet'] } },
    ...plus,
  ],
});
