/**
 * Épisode 3 : « L'écho de personne ». Un fichier par acte ; ici, on les réunit.
 * Les répliques s'écrivent « qui:clé » ; les phrases sont dans locales/<langue>.json.
 *   o Odilon · e l'écho · l Placide · m Mirette · p Philomène à la craie · v Philomène à voix haute · f Fracasse · t Tintouin
 *   c Clotilde · a Amorce · g les gens · j le bocal, à la fin · q Mme Quittance (par pneumatique) · n le récit
 * Une phrase dite à l'écho porte ses coupes dans le texte (« Je ne suis pas |l’in|specteur ! ») ; « clé@demi » est ce qu'il en rend.
 */
import type { Episode } from '@odilon/engine/core';
import * as acte1 from './acte1.ts';
import * as acte2 from './acte2.ts';
import * as acte3 from './acte3.ts';
import { goals } from './carnet.ts';

export const episode: Episode = {
  id: 'ep03', nightTitle: true,
  speakers: {
    o: { actors: ['odilon'], color: '#2c5a74' }, e: { actors: ['echo', 'sacoche'], color: '#2f6f78' }, l: { actors: ['placide'], color: '#5d5790' }, m: { actors: ['mirette'], color: '#8a5a08' },
    p: { actors: ['philomene', 'philomene_crie'], color: '#cfc3dd', style: 'ardoise' }, v: { actors: ['philomene_crie', 'philomene'], color: '#8a2546' }, f: { actors: ['fracasse_assis', 'fracasse'], color: '#a8322f' }, t: { actors: ['tintouin'], color: '#a04a1c' },
    c: { actors: ['clotilde'], color: '#2f6268' }, a: { actors: ['amorce'], color: '#6d4a5e' }, g: { actors: [], color: '#4b5560' }, j: { actors: ['bocal'], color: '#2f6f78' },
    q: { actors: [], color: '#a8322f', style: 'pneumatique' }, n: { actors: [], color: '#6b5a52', style: 'recit' },
  },
  hero: [
    // Sur la scène du Milieu, une fois l'écho revenu, le bocal est posé près du souffleur.
    { piece: 'bocal-sac', hide: true, when: '!has:bocal & !has:bocal_air & !has:bocal_vide | in:milieu & pardonne' },
    { piece: 'echo', hide: true, when: 'has:bocal_vide | in:milieu & pardonne | in:quai_nuit' },
    // Les tranches de pain sous les souliers, le temps de l'acte 1.
    { piece: 'pain-arriere', hide: true, when: '!semelles' }, { piece: 'pain-avant', hide: true, when: '!semelles' },
  ],
  start: acte1.depart,
  chapters: { acte2: acte2.depart, acte3: acte3.depart },
  acts: ['acte1', 'acte2', 'acte3'],
  goals,
  lies: {
    attendu: { truth: 'attendu' },
    soliste: { truth: 'soliste' },
    pardon: { truth: 'pardon' },
    // Celles-ci ne deviendront jamais vraies, et Odilon ne les note pas.
    inspecteur: { truth: 'jamais' }, cornichons: { truth: 'jamais' }, faute: { truth: 'jamais' },
  },
  scenes: { ...acte1.scenes, ...acte2.scenes, ...acte3.scenes },
  items: { ...acte1.items, ...acte2.items, ...acte3.items },
  combos: { ...acte1.combos, ...acte2.combos, ...acte3.combos },
  dialogues: { ...acte1.dialogues, ...acte2.dialogues, ...acte3.dialogues },
};
