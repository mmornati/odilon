/**
 * Épisode 6 : « Le Grand Prix du bobard ». Un fichier par acte ; ici, on les réunit.
 * Les répliques s'écrivent « qui:clé » ; les phrases sont dans locales/<langue>.json.
 *   o Odilon · k Craque · l Léonie · b le baron · j Gérard, quand il ne l'est plus · v Véra · s La Sincère · c Cafard · g le guichet · r le rideau
 *   u un curiste · p une voix dans la salle · d une dame · m un monsieur · q Mme Quittance (par pneumatique) · n le récit
 * Une cocarde rouge ne dit que du faux ; une bleue dit, à chaque réponse, une phrase fausse, une vraie, une fausse.
 */
import type { Episode } from '@odilon/engine/core';
import * as acte1 from './acte1.ts';
import * as acte2 from './acte2.ts';
import * as acte3 from './acte3.ts';
import { goals } from './carnet.ts';

export const episode: Episode = {
  id: 'ep06', nightTitle: true,
  speakers: {
    o: { actors: ['odilon'], color: '#2c5a74' },
    k: { actors: ['craque', 'craque_scene', 'craque_bains', 'craque2', 'craque_duel', 'craque3', 'craque_bloque', 'craque_fin', 'craque_fin2'], color: '#8a6a14', cocarde: 'rouge' },
    l: { actors: ['leonie', 'leonie_micro', 'leonie_emue', 'leonie4', 'leonie5'], color: '#b8461f' },
    b: { actors: ['baron', 'baron2'], color: '#3a3a5e', cocarde: 'rouge' }, j: { actors: ['gerard', 'gerard4', 'gerard5'], color: '#4a5560' },
    v: { actors: ['vera_assise', 'vera_lampe', 'vera'], color: '#8a6a14' }, s: { actors: ['sincere_verte', 'sincere3', 'sincere4', 'sincere'], color: '#6d4a7a' },
    c: { actors: ['cafard'], color: '#3f7a4a' }, g: { actors: ['guichetier'], color: '#4a5560' }, r: { actors: [], color: '#8d2438' },
    u: { actors: ['curiste'], color: '#3f6fb0', cocarde: 'bleue' }, p: { actors: [], color: '#5a6a3a' }, d: { actors: [], color: '#a8405a' }, m: { actors: [], color: '#40627a' },
    q: { actors: [], color: '#a8322f', style: 'pneumatique' }, n: { actors: [], color: '#6b5a52', style: 'recit' },
  },
  // La boue de la fontaine « eau claire » : Léonie la lave entre les deux premiers actes.
  hero: [{ piece: 'boue', hide: true, when: '!boue | a2 | a3' }],
  start: acte1.depart,
  chapters: { acte2: acte2.depart, acte3: acte3.depart },
  acts: ['acte1', 'acte2', 'acte3'],
  goals,
  lies: {
    bain: { truth: 'boue' },
    crois: { truth: 'redit' },
    menteur: { truth: 'officiel' },
    // Celle-ci reste barrée jusqu'à la fin de l'épisode.
    pasmoi: { truth: 'jamais' },
    // Ces deux-là non plus ne deviendront pas vraies, et Odilon ne les note pas.
    oui: { truth: 'jamais' }, bien: { truth: 'jamais' },
  },
  scenes: { ...acte1.scenes, ...acte2.scenes, ...acte3.scenes },
  items: { ...acte1.items, ...acte2.items, ...acte3.items },
  combos: { ...acte1.combos, ...acte2.combos, ...acte3.combos },
  dialogues: { ...acte1.dialogues, ...acte2.dialogues, ...acte3.dialogues },
};
