/**
 * Épisode 4 : « La valise du wagon 6 ». Un fichier par acte ; ici, on les réunit.
 * Les répliques s'écrivent « qui:clé » ; les phrases sont dans locales/<langue>.json.
 *   o Odilon · a M. Aiguillon · u M. Aiguillon, derrière une porte ou dans le haut-parleur · h Hortense · r Roupillon · t Tampon-7 · s Sanzavis
 *   b Berthe · v la valise · j la boîte à chapeau · q Mme Quittance (par pneumatique) · n le récit
 * Une réponse en morceaux (« grid: 'morceaux' ») est dite en entier (« nie.<passager> »), puis reste affichée : ses morceaux, mis bout à bout, redonnent la phrase.
 */
import type { Episode } from '@odilon/engine/core';
import * as acte1 from './acte1.ts';
import * as acte2 from './acte2.ts';
import * as acte3 from './acte3.ts';
import { goals } from './carnet.ts';

export const episode: Episode = {
  id: 'ep04', nightTitle: true,
  speakers: {
    o: { actors: ['odilon'], color: '#2c5a74' }, a: { actors: ['aiguillon_sans', 'aiguillon_emu', 'aiguillon_panique', 'aiguillon'], color: '#2f6354' }, u: { actors: [], color: '#2f6354' },
    h: { actors: ['hortense_peine', 'hortense'], color: '#6a4a8a' }, r: { actors: ['roupillon'], color: '#5b5796' }, t: { actors: ['tampon'], color: '#3f6156' }, s: { actors: ['sanzavis_nu', 'sanzavis'], color: '#6d5a4a' },
    b: { actors: ['berthe2', 'berthe_gants', 'berthe'], color: '#a05a12' }, v: { actors: ['valise', 'valise_ouverte'], color: '#8a4a28' }, j: { actors: [], color: '#8a2546' },
    q: { actors: [], color: '#a8322f', style: 'pneumatique' }, n: { actors: [], color: '#6b5a52', style: 'recit' },
  },
  hero: [{ piece: 'etiquette-soi', hide: true, when: '!etiquete' }],
  // La valise suit Odilon dans tous les lieux, jusqu'à ce qu'elle retrouve son propriétaire.
  companion: {
    id: 'valise', rig: 'valise', scale: 1, head: 330, gap: 330, shadow: 150, held: 'monte & !pese', when: '!ouverte',
    dress: [
      { piece: 'ceinture', hide: true, when: 'defaite' }, { piece: 'gants', hide: true, when: '!gants_poses' },
      { piece: 'regard-sage', hide: true, when: 'frein | defaite' }, { piece: 'regard-contente', hide: true, when: '!defaite & !frein | in:locomotive & !gants_poses | in:wagon7' }, { piece: 'regard-inquiete', hide: true, when: '!in:locomotive & !in:wagon7 | gants_poses' },
    ],
  },
  start: acte1.depart,
  chapters: { acte2: acte2.depart, acte3: acte3.depart },
  acts: ['acte1', 'acte2', 'acte3'],
  goals,
  lies: {
    bagage: { truth: 'etiquete & pese' },
    billet: { truth: 'en_regle' },
    attend: { truth: 'attend' },
    // Celles-ci ne deviendront jamais vraies, et Odilon ne les note pas.
    personne: { truth: 'jamais' }, pleure: { truth: 'jamais' }, train: { truth: 'jamais' },
  },
  scenes: { ...acte1.scenes, ...acte2.scenes, ...acte3.scenes },
  items: { ...acte1.items, ...acte2.items, ...acte3.items },
  combos: { ...acte1.combos, ...acte2.combos, ...acte3.combos },
  dialogues: { ...acte1.dialogues, ...acte2.dialogues, ...acte3.dialogues },
};
