/**
 * Épisode 2 : « La mer est fermée ». Un fichier par acte ; ici, on les réunit.
 * Les répliques s'écrivent « qui:clé » ; les phrases sont dans locales/<langue>.json.
 *   o Odilon · b Barnabé · g Gaétan · s Solange · r Rose · l Loïc · u Nounou Première
 *   t Tampon-7 · v Rivet · k la Borne · f les robots qui passent · q Mme Quittance (par pneumatique) · n le récit
 */
import type { Episode } from '@odilon/engine/core';
import * as acte1 from './acte1.ts';
import * as acte2 from './acte2.ts';
import * as acte3 from './acte3.ts';
import { goals } from './carnet.ts';

export const episode: Episode = {
  id: 'ep02',
  speakers: {
    o: { actors: ['odilon'], color: '#2c5a74' }, b: { actors: ['barnabe'], color: '#6a4a9c' }, g: { actors: ['gaetan'], color: '#a8452f' }, s: { actors: ['solange'], color: '#2f6350' },
    r: { actors: ['rose'], color: '#8a5a08' }, l: { actors: ['loic'], color: '#a04a1c' }, u: { actors: ['nounou'], color: '#9a3f5e' }, t: { actors: ['tampon'], color: '#3d6350' },
    v: { actors: ['rivet'], color: '#8d4f2c' }, k: { actors: ['borne'], color: '#33586e' }, f: { actors: [], color: '#4b5560' },
    q: { actors: [], color: '#a8322f', style: 'pneumatique' }, n: { actors: [], color: '#6b5a52', style: 'recit' },
  },
  hero: [
    { piece: 'bonde-sac', hide: true, when: '!has:bonde & !has:bonde_lue' },
    { piece: 'plaque-poitrine', hide: true, when: '!has:plaque' },
    { piece: 'bulle', hide: true, when: '!tombe | deballe' },
  ],
  start: acte1.depart,
  chapters: { acte2: acte2.depart, acte3: acte3.depart },
  acts: ['acte1', 'acte2', 'acte3'],
  goals,
  lies: {
    nage: { truth: 'nage' },
    robot: { truth: 'article0 & has:plaque & numero & controle' },
    fils: { truth: 'pardon' },
    // Celles-ci ne deviendront jamais vraies, et Odilon ne les note pas.
    haute: { truth: 'jamais' }, reboucher: { truth: 'jamais' }, poussiere: { truth: 'jamais' }, emmener: { truth: 'jamais' }, rentre: { truth: 'jamais' },
  },
  scenes: { ...acte1.scenes, ...acte2.scenes, ...acte3.scenes },
  items: { ...acte1.items, ...acte2.items, ...acte3.items },
  combos: { ...acte1.combos, ...acte2.combos, ...acte3.combos },
  dialogues: { ...acte1.dialogues, ...acte2.dialogues, ...acte3.dialogues },
};
