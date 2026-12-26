/** Petites aides d'écriture, communes aux trois actes. */
import { type Choice, LIDS, type Lid, type SceneSpec, type Step } from '@odilon/engine/core';

export const vary = (id: string, ...lines: Step[][]): Step => ({ turn: id, of: lines });
export const si = (cond: string, then: Step[], other?: Step[]): Step => ({ if: cond, then, ...(other ? { else: other } : {}) });
/** Odilon essaie de mentir : il bafouille, et la phrase va au carnet si elle peut un jour devenir vraie. */
export const bluff = (line: string, ...after: Step[]): Step[] => [{ mood: 'mensonge' }, line, { mood: 'poli' }, ...after];
/** Un passage vers un autre lieu. */
export const exit = (id: string, rect: [number, number, number, number], stand: [number, number], to: string, look: string, when?: string): SceneSpec['hotspots'][number] =>
  ({ id, rect, stand, ...(when ? { when } : {}), verbs: { look: [look], use: [{ go: to }] }, items: { _: ['o:sortie.objet'] } });

/**
 * Une phrase à dire à l'écho, avec les trois réglages du couvercle. Le texte est « choix.<dialogue>.<phrase> », coupes marquées par des « | ».
 * Fermé, le bocal ne rend rien ; un quart de tour, le dernier morceau ; un demi-tour, les deux derniers.
 */
export const phrase = (dialogue: string, id: string, quart: Step[], demi: Step[], when?: string): Choice[] => LIDS.map((lid: Lid) => ({
  id: `${id}_${lid}`, pick: [id, lid], ...(when ? { when } : {}),
  steps: [`o:choix.${dialogue}.${id}`, ...(lid === 'ferme' ? [vary('ferme', ['o:echo.ferme'], ['o:echo.ferme2'])] : [{ sfx: 'echo' }, `e:choix.${dialogue}.${id}@${lid}`, ...(lid === 'quart' ? quart : demi)])],
}));
/** Des phrases sans conséquence, pour apprendre le couvercle. */
export const essais = (dialogue: string): Choice[] => [
  ...phrase(dialogue, 'bien', ['o:echo.bien'], ['o:echo.tresbien']),
];

/** Acte 2, pendant le solo : le bocal rend l'air plein de trous, et Clotilde chante la note qui manque. */
export const airRendu: Step[] = [
  'o:solo.ouvrir', { sfx: 'verre' }, 'n:solo.air', { sfx: 'harpe' }, 'n:solo.note', { lose: 'bocal_air' }, { give: 'bocal' }, 't:solo.neige', 'c:solo.vent', 'c:solo.troptot', 'o:solo.qui', 'c:solo.levent', { set: 'air_rendu' }, { sfx: 'dong' }, 'n:solo.rentre',
  { sfx: 'cymbales' }, { go: 'tintamarre' }, 'f:solo.fini', { note: 'clotilde_chante' },
];
