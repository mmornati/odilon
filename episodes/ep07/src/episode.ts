/**
 * Épisode 7 : « Odilon en trois exemplaires ». Un fichier par acte ; ici, on les réunit.
 * Les répliques s'écrivent « qui:clé » ; les phrases sont dans locales/<langue>.json.
 *   o Odilon, quand il est entier · p le Poli · r le Pressé · m le Menteur · c la cabine · b la Borne · v le vigile · s le guichet · e Célérine
 *   h Honoré · g Gaspard · k Colombe · z Balthazar · f les fins de phrases · a i j l d les cinq voyageurs du hall · u un enfant · q Mme Quittance (par pneumatique) · n le récit
 * Le Poli ne ment jamais, mais il peut citer. Le Pressé ne finit aucune phrase. Le Menteur dit tout, et personne ne le croit.
 */
import type { Episode } from '@odilon/engine/core';
import * as acte1 from './acte1.ts';
import * as acte2 from './acte2.ts';
import * as acte3 from './acte3.ts';
import { goals } from './carnet.ts';

export const episode: Episode = {
  id: 'ep07', nightTitle: true,
  speakers: {
    o: { actors: ['odilon'], color: '#2c5a74' }, p: { actors: ['poli'], color: '#3b6f9c' }, r: { actors: ['presse'], color: '#b8402a' }, m: { actors: ['menteur'], color: '#6a2f9c' },
    c: { actors: [], color: '#8a6a14' }, b: { actors: ['borne'], color: '#40627a' }, v: { actors: ['vigile'], color: '#3a3f6a' }, s: { actors: [], color: '#3f6a7a' }, e: { actors: ['celerine'], color: '#1f6f6a' },
    h: { actors: ['honore', 'honore_libre'], color: '#4a6455' }, g: { actors: ['gaspard', 'gaspard_scrupule'], color: '#8a6a14' }, k: { actors: ['colombe', 'colombe_sans'], color: '#8a4a6a' }, z: { actors: ['balthazar'], color: '#7a4a24' },
    f: { actors: [], color: '#4a6a8a' }, a: { actors: ['voyageur1'], color: '#8a5a1f' }, i: { actors: ['voyageur2'], color: '#40627a' }, j: { actors: ['voyageur3'], color: '#6d3a5a' }, l: { actors: ['voyageur4'], color: '#4a6a3a' }, d: { actors: ['voyageur5'], color: '#a8322f' },
    u: { actors: ['voyageur3'], color: '#6d3a5a' }, q: { actors: [], color: '#a8322f', style: 'pneumatique' }, n: { actors: [], color: '#6b5a52', style: 'recit' },
  },
  heroes: {
    poli: { rig: 'poli', speaker: 'p', music: 'poli' }, presse: { rig: 'presse', speaker: 'r', music: 'presse' }, menteur: { rig: 'menteur', speaker: 'm', music: 'menteur' },
  },
  start: acte1.depart,
  chapters: { acte2: acte2.depart, acte3: acte3.depart },
  acts: ['acte1', 'acte2', 'acte3'],
  goals,
  lies: {
    presse: { truth: 'coince | a2 | a3' },
    scrupule: { truth: 'porte | a3' },
    temps: { truth: 'constat' },
    // Celle-ci reste barrée jusqu'à la fin de l'épisode : il en manque un.
    complet: { truth: 'jamais' },
  },
  scenes: { ...acte1.scenes, ...acte2.scenes, ...acte3.scenes },
  items: { ...acte1.items, ...acte2.items, ...acte3.items },
  combos: { ...acte1.combos, ...acte2.combos, ...acte3.combos },
  dialogues: { ...acte1.dialogues, ...acte2.dialogues, ...acte3.dialogues },
};
