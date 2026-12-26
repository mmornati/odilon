/** Ce que le carnet liste comme restant à trouver : les aveux de l'acte 2, puis les preuves et la corde de l'acte 3. */
import type { GoalList } from '@odilon/engine/core';

export const goals: GoalList[] = [
  {
    id: 'aveux', act: 'acte2', when: 'has:aveux', goals: [
      { id: 'corde', done: 'aveu_h', hints: [['montrer', 'has:preuve'], ['comparer', 'has:bout_corde & has:demi_sandwich'], ['corde', 'has:demi_sandwich'], ['couper', 'has:bout_corde'], ['monter']] },
      { id: 'porte', done: 'aveu_b', hints: [['donner', 'has:carte'], ['perdue', 'egaree'], ['ranger', 'carte_vue'], ['poste']] },
      { id: 'lumiere', done: 'aveu_m', hints: [['rendre', 'has:lunettes'], ['prendre', 'decouverte'], ['ruban', 'has:ciseaux'], ['repeter', 'repet'], ['statue']] },
      { id: 'lettre', done: 'aveu_p', hints: [['montrer', 'has:lettre_ouverte'], ['ouvrir', 'has:lettre'], ['prendre', 'droit'], ['signer', 'droit_vu'], ['mairie']] },
    ],
  },
  {
    id: 'preuves', act: 'acte3', when: '!aveux', goals: [
      { id: 'contrat', done: 'clause', hints: [['lire', 'has:lunettes'], ['lunettes', 'contrat_vu'], ['sol']] },
      { id: 'encoches', done: 'has:total', hints: [['donner', 'has:centaines & ernestine'], ['ouvrir', 'has:centaines'], ['cent']] },
      { id: 'tampon', done: 'has:buvard_marque', hints: [['poudrer', 'has:buvard & has:farine'], ['poudre', 'has:buvard'], ['poste']] },
      { id: 'bougies', done: 'has:bougies', hints: [['parler', 'fouille'], ['sac']] },
    ],
  },
  {
    id: 'cloche', act: 'acte3', when: 'aveux & !aube', goals: [
      { id: 'echarpe', done: 'noue | has:echarpe', hints: [['ou']] },
      { id: 'tablier', done: 'noue | has:tablier', hints: [['ou']] },
      { id: 'ficelle', done: 'noue | has:ficelle', hints: [['ou']] },
      { id: 'ruban', done: 'noue | has:ruban', hints: [['ou']] },
      { id: 'noeud', done: 'noue', hints: [['ou']] },
      { id: 'battant', done: 'pose', hints: [['ou']] },
    ],
  },
];
