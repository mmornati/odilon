/**
 * Épisode 8 : « La boîte n° 0 », le dernier. Un fichier par acte ; ici, on les réunit.
 * Les répliques s'écrivent « qui:clé » ; les phrases sont dans locales/<langue>.json, avec « clé@note » pour une note de bas de page.
 *   o Odilon · m le Menteur · q Mme Quittance · i Index · z la boîte n° 0 · b Barnabé · r Rose · t Théodule · l Léonie · u M. Roupillon · w Tampon-7
 *   j l'enfant · f la petite fille du guichet · y le jury · s M. Sanzavis · v La Sincère et k Colombe (par le tube) · a l'annonce · c la cliente · n le récit
 * Mme Quittance dit tout ; la note dit ce que la phrase ne disait pas. Son prénom ne se dit pas avant la dernière réplique de l'acte 2.
 */
import type { Episode } from '@odilon/engine/core';
import * as acte1 from './acte1.ts';
import * as acte2 from './acte2.ts';
import * as acte3 from './acte3.ts';
import { goals } from './carnet.ts';

export const episode: Episode = {
  id: 'ep08', nightTitle: true,
  speakers: {
    o: { actors: ['odilon_assis', 'odilon_guichet', 'odilon'], color: '#2c5a74' }, m: { actors: ['menteur_guichet', 'menteur_assis', 'menteur', 'compagnon'], color: '#6a2f9c' },
    q: { actors: ['quittance', 'quittance_emue', 'quittance_lampe', 'quittance_veille', 'quittance_sourire', 'quittance_guichet'], color: '#5a2f86' }, i: { actors: ['index'], color: '#a8432f' }, z: { actors: [], color: '#8a5a24' },
    b: { actors: ['barnabe_amiral'], color: '#5b639a' }, r: { actors: ['rose_mer'], color: '#a87a10' }, t: { actors: ['theodule_diplome'], color: '#40627a' }, l: { actors: ['leonie_reine'], color: '#b8402a' },
    u: { actors: ['roupillon'], color: '#5a5f96' }, w: { actors: ['tampon'], color: '#3f6455' }, j: { actors: ['odenfant_montre', 'odenfant'], color: '#2c5a74' }, f: { actors: ['constance'], color: '#5a2f86' }, y: { actors: [], color: '#a8322f' },
    s: { actors: ['sanzavis'], color: '#6d5a4a' }, v: { actors: [], color: '#3f7a3a', style: 'pneumatique' }, k: { actors: [], color: '#8a4a6a', style: 'pneumatique' }, a: { actors: [], color: '#2f5a4e' }, c: { actors: ['cliente'], color: '#8a5a1f' }, n: { actors: [], color: '#6b5a52', style: 'recit' },
  },
  hero: [{ piece: 'casquette', hide: true, when: 'decouvert' }],
  // Le Menteur a pris la manche gauche, comme on prend une rampe. Il ne la lâche plus.
  companion: { id: 'compagnon', rig: 'menteur', scale: 0.97, head: 960, gap: 270, when: 'manche & !rentre', shadow: 170, walks: true },
  // La réponse donnée dans la salle de recomposition, à la fin de l'épisode 7. Sans elle, Odilon s'était tu.
  recall: { from: 'ep07', flags: ['vote_nous', 'vote_convenables', 'vote_taire'] },
  start: acte1.depart,
  chapters: { acte2: acte2.depart, acte3: acte3.depart },
  acts: ['acte1', 'acte2', 'acte3'],
  goals,
  lies: {
    personne: { truth: 'rendu_barnabe & rendu_rose & rendu_theodule & rendu_leonie | a2 | a3' },
    // La phrase ne change pas d'un mot. C'est la question qui change.
    elle: { truth: 'question2' },
    complet: { truth: 'choisi' },
  },
  scenes: { ...acte1.scenes, ...acte2.scenes, ...acte3.scenes },
  items: { ...acte1.items, ...acte2.items, ...acte3.items },
  combos: { ...acte1.combos, ...acte2.combos, ...acte3.combos },
  dialogues: { ...acte1.dialogues, ...acte2.dialogues, ...acte3.dialogues },
};
