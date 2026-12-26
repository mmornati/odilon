/**
 * Épisode 5 : « La planète oubliée ». Un fichier par acte ; ici, on les réunit.
 * Les répliques s'écrivent « qui:clé » ; les phrases sont dans locales/<langue>.json.
 *   o Odilon · t Théodule · m Mme Parangon · v Vrac · p Paulette · g Germaine · f Frère Virgule · h un habitant · k le gardien du bord · c le pêcheur
 *   a les Patients · b les Coursiers · z tout Rature · j la boîte · q Mme Quittance (par pneumatique) · y un voyageur · n le récit
 * « planete », « planete2 » et « planete3 » sont le même gros plan, vu de la cour, de l'atelier, puis du bureau.
 */
import type { Episode } from '@odilon/engine/core';
import * as acte1 from './acte1.ts';
import * as acte2 from './acte2.ts';
import * as acte3 from './acte3.ts';
import { goals } from './carnet.ts';

export const episode: Episode = {
  id: 'ep05', nightTitle: true,
  speakers: {
    o: { actors: ['odilon'], color: '#2c5a74' },
    t: { actors: ['theodule_peur', 'theodule', 'theodule2', 'theodule_obs', 'theodule_nu', 'theodule_port', 'theodule4', 'theodule_fier', 'theodule5', 'theodule6'], color: '#4a5f86' },
    m: { actors: ['parangon', 'parangon3', 'parangon2', 'parangon4'], color: '#4f4a7e' }, v: { actors: ['vrac'], color: '#8a5a28' },
    p: { actors: ['paulette', 'paulette2', 'paulette3', 'paulette4', 'paulette5', 'paulette6'], color: '#a8405a' },
    g: { actors: ['germaine', 'germaine2'], color: '#a8622f' }, f: { actors: ['virgule', 'virgule2'], color: '#6a4a38' },
    h: { actors: ['rat1'], color: '#8a3a2a' }, k: { actors: ['gardien'], color: '#8a6a14' }, c: { actors: ['pecheur'], color: '#40627a' },
    a: { actors: ['rat0'], color: '#40627a' }, b: { actors: ['rat1'], color: '#8a3a2a' }, z: { actors: [], color: '#6d4a7a' }, j: { actors: [], color: '#8a2546' },
    q: { actors: [], color: '#a8322f', style: 'pneumatique' }, y: { actors: [], color: '#5a6a3a' }, n: { actors: [], color: '#6b5a52', style: 'recit' },
  },
  // Prêtée à Théodule jusqu'à la fin de l'acte 2.
  hero: [{ piece: 'casquette', hide: true, when: 'venu & !reconnu' }],
  start: acte1.depart,
  chapters: { acte2: acte2.depart, acte3: acte3.depart },
  acts: ['acte1', 'acte2', 'acte3'],
  goals,
  lies: {
    geant: { truth: 'oeil' },
    oublies: { truth: 'cachee' },
    termine: { truth: 'signe' },
    // Celle-ci ne deviendra jamais vraie, et Odilon ne la note pas.
    regarde: { truth: 'jamais' },
  },
  scenes: { ...acte1.scenes, ...acte2.scenes, ...acte3.scenes },
  items: { ...acte1.items, ...acte2.items, ...acte3.items },
  combos: { ...acte1.combos, ...acte2.combos, ...acte3.combos },
  dialogues: { ...acte1.dialogues, ...acte2.dialogues, ...acte3.dialogues },
};
