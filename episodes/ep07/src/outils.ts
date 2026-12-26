/** Petites aides d'écriture, communes aux trois actes. */
import type { ActorSpec, Dialogue, Hotspot, LabelSpec, Step } from '@odilon/engine/core';

export type Heros = 'poli' | 'presse' | 'menteur';
/** La lettre des répliques de chacun. */
export const voix = { poli: 'p', presse: 'r', menteur: 'm' } as const;

export const vary = (id: string, ...lines: Step[][]): Step => ({ turn: id, of: lines });
export const si = (cond: string, then: Step[], other?: Step[]): Step => ({ if: cond, then, ...(other ? { else: other } : {}) });
/** Une réponse différente selon celui des trois que l'on dirige. */
export const selon = (r: Record<Heros, Step[]>): Step => si('is:poli', r.poli, [si('is:presse', r.presse, r.menteur)]);
/** La même remarque, dite par chacun à sa façon : « clé.poli », « clé.presse », « clé.menteur ». */
export const chacun = (key: string): Step => selon({ poli: [`p:${key}.poli`], presse: [`r:${key}.presse`], menteur: [`m:${key}.menteur`] });
/** La même chose là où le Menteur n'est pas. */
export const lesDeux = (key: string): Step => si('is:poli', [`p:${key}.poli`], [`r:${key}.presse`]);
/** Le Poli essaie de mentir : il bafouille, et la phrase va au carnet si elle peut un jour devenir vraie. */
export const bluff = (line: string, ...after: Step[]): Step[] => [{ mood: 'mensonge' }, line, { mood: 'poli' }, ...after];
/** Un passage vers un autre lieu. */
export const exit = (id: string, rect: Hotspot['rect'], stand: [number, number], use: Step[], look: string, objet: string): Hotspot =>
  ({ id, rect, stand, verbs: { look: [look], use }, items: { _: [objet] } });

/** Un objet part par le tube et arrive aussitôt, un peu tiède, dans la sacoche d'un autre. */
export const envoi = (item: string, to: Heros, ...then: Step[]): Step[] =>
  [{ sfx: 'tube_part' }, { lose: item }, { give: item, to }, { sfx: 'tube_arrive' }, `n:tube.arrive_${to}`, ...then, { talk: null }];
/** Celui qui le reçoit n'en veut pas : l'objet revient. */
export const retour = (line: string): Step[] => [{ sfx: 'tube_part' }, line, { sfx: 'tube_arrive' }, 'n:tube.revient', { talk: null }];
/** On choisit un destinataire pour cet objet. */
export const destinataires = (to: Partial<Record<Heros, Step[]>>): Dialogue =>
  ({ with: 'tube', choices: Object.entries(to).map(([id, steps]) => ({ id, quiet: true, steps })) });

/** Un autre Odilon, quand il est au même endroit que celui que l'on dirige. */
export const frere = (qui: Heros, lieu: string, at: [number, number], mirror = false): ActorSpec =>
  ({ rig: qui, at, scale: 0.88, head: 960, mirror, when: `!is:${qui} & at:${qui}/${lieu}` });

const lignes = (rows: [string, string][], x: [number, number], y: number, dy: number, size: number, w: [number, number]): LabelSpec[] =>
  rows.flatMap(([a, b], i) => [{ key: `panneau.${a}`, at: [x[0], y + i * dy], size, width: w[0], color: '#f6ecd2' }, { key: `panneau.${b}`, at: [x[1], y + i * dy], size: size - 2, width: w[1], color: '#f2bd45' }] as LabelSpec[]);
/** Les panneaux de chaque lieu : les mêmes dans tous les actes. */
export const panneaux = {
  tour: [
    { key: 'panneau.enseigne', at: [1215, 222], size: 78, width: 1080, color: '#a8322f' }, { key: 'panneau.presque', at: [1660, 306], size: 25, width: 200, color: '#8a7a86' },
    { key: 'panneau.voyageurs', at: [2050, 250], size: 38, width: 190, color: '#f6ecd2' }, { key: 'panneau.trois', at: [2226, 250], size: 74, color: '#a8322f' },
    ...lignes([['apresvous', 'hier'], ['daredare', 'avanthier'], ['reste', 'tiret']], [1900, 2240], 452, 66, 42, [240, 220]),
  ],
  apresvous: [{ key: 'panneau.apres', at: [1500, 406], size: 45, width: 330, color: '#fbf6e8' }],
  soir: [{ key: 'panneau.apres', at: [1330, 406], size: 45, width: 330, color: '#fbf6e8' }],
  daredare: [
    { key: 'panneau.ferme', at: [335, 494], size: 36, width: 190, color: '#fbf6e8' }, { key: 'panneau.express', at: [1055, 472], size: 34, width: 190, color: '#a8322f' },
    ...lignes([['lundi', 'h1'], ['mardi', 'h2'], ['mercredi', 'h3']], [1420, 1710], 502, 70, 40, [220, 170]),
  ],
  bureau: [
    { key: 'panneau.affiche', at: [2400, 392], size: 30, width: 220, color: '#a8322f' }, { key: 'panneau.presque', at: [2400, 536], size: 30, width: 120, color: '#a8322f' },
    { key: 'panneau.hier_bureau', at: [1730, 1000], size: 34, width: 170, top: true },
  ],
  colombe: [{ key: 'panneau.gaspard', at: [1508, 1148], size: 30, width: 170, hand: true, top: true }],
} satisfies Record<string, LabelSpec[]>;

/** Les voyageurs du hall, chacun privé de quelque chose. */
export const voyageurs: Record<string, ActorSpec> = Object.fromEntries((
  [[1, 150, 1350, 1.1], [2, 380, 1300, 1.04], [3, 560, 1250, 0.98], [4, 1330, 1236, 0.96], [5, 1490, 1290, 1.02]] as const
).map(([i, x, y, scale]) => [`voyageur${i}`, { rig: `voyageur${i}`, at: [x, y] as [number, number], scale, head: 530, shadow: 80 }]));
export const borne: ActorSpec = { rig: 'borne', at: [1720, 1380], scale: 1.1, head: 760, shadow: 200 };
export const vigile: ActorSpec = { rig: 'vigile', at: [2100, 1360], scale: 0.84, head: 1000, shadow: 190, mirror: true };
export const honore: ActorSpec = { rig: 'honore', at: [2080, 1390], scale: 0.88, head: 1170, shadow: 190, mirror: true };
export const celerine: ActorSpec = { rig: 'celerine', at: [2240, 1345], scale: 0.98, head: 940, shadow: 200, mirror: true };
/** L'endroit par où chacun parle aux autres. */
export const bouches = { tour: [320, 860], apresvous: [2300, 1160], daredare: [2420, 1100], colombe: [140, 970], bureau: [150, 980], reste: [860, 220], recomposition: [2330, 700] } satisfies Record<string, [number, number]>;
