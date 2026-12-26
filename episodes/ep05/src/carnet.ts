/** Ce que le carnet liste comme restant à trouver, acte par acte, avec une piste pour chaque chose. */
import type { GoalList } from '@odilon/engine/core';

export const goals: GoalList[] = [
  {
    id: 'plainte', when: '!geant_ok', goals: [
      { id: 'ouvrir', done: 'ouverte', hints: [['demander', 'noeud'], ['regarder']] },
      { id: 'entrer', done: 'entre', hints: [['petit', 'echange'], ['cale', 'has:reglement'], ['longueur']] },
      { id: 'geant', done: 'geant_ok', hints: [['redire', 'oeil'], ['cligner', 'guichet'], ['guichet']] },
    ],
  },
  {
    id: 'demandes', when: 'geant_ok', goals: [
      { id: 'recu', done: 'place', hints: [['desert', 'has:etiquette_recu & barrieres'], ['grand', 'has:etiquette_recu'], ['tampon', 'has:etiquette'], ['etiquette']] },
      { id: 'manger', done: 'mont', hints: [['cote', 'faim'], ['menu']] },
      { id: 'createur', done: 'entree', hints: [['dire', 'pouce'], ['tasse', 'empreinte & carte_don'], ['bord', 'carte_don'], ['paulette', 'place & mont'], ['avant']] },
    ],
  },
  {
    id: 'liste', act: 'acte2', when: '!peur', goals: [
      { id: 'girafes', done: 'k_girafes', hints: [['dire', 'pluie'], ['boire', 'lac'], ['poser', 'has:goutte'], ['vrac', 'soif'], ['germaine', 'poireaux'], ['pres']] },
      { id: 'mer', done: 'k_coins', hints: [['montrer', 'has:registre'], ['pecheur']] },
      { id: 'soleil', done: 'k_soleil', hints: [['montrer', 'has:tableau'], ['appuyer', 'tour_pris'], ['paulette', 'tour'], ['port']] },
    ],
  },
  {
    id: 'retour', act: 'acte2', when: 'peur & !suite_ok', goals: [
      { id: 'preuve', done: 'invite', hints: [['paulette', 'cachee'], ['lorgnette', 'bache'], ['bache']] },
      { id: 'venir', done: 'venu', hints: [['casquette', 'hesite'], ['inviter', 'invite'], ['avant']] },
      { id: 'phrase', done: 'suite_ok', hints: [['parler', 'gomme_sue'], ['demander', 'question & venu'], ['virgule', 'venu'], ['avant']] },
    ],
  },
  {
    id: 'page', act: 'acte2', when: 'suite_ok', goals: [
      { id: 'dessins', done: 'dessins', hints: [['suivant', 'd0'], ['premier']] },
      { id: 'trouver', done: 'page_prise', hints: [['voile', 'manque'], ['plainte', '!dessins'], ['port']] },
      { id: 'lire', done: 'reconnu', hints: [['donner', 'dessins & page_prise'], ['avant']] },
    ],
  },
  {
    id: 'midi', act: 'acte3', when: '!dedans', goals: [
      { id: 'parler', done: 'sourd', hints: [['bureau']] },
      { id: 'voix', done: 'choeur', hints: [['virgule', 'pv'], ['paulette', 'sourd'], ['avant']] },
      { id: 'oreille', done: 'cornet_mis', hints: [['poser', 'cornet_eu'], ['vrac', 'sourd'], ['avant']] },
      { id: 'porte', done: 'ferme', hints: [['cale']] },
      { id: 'entrer', done: 'dedans', hints: [['porte', 'entendu & !ferme'], ['lentille', 'entendu'], ['ecouter', 'choeur & cornet_mis'], ['avant']] },
    ],
  },
  {
    id: 'presque', act: 'acte3', when: 'dedans', goals: [
      { id: 'temoins', done: 'averse', hints: [['qui']] },
      { id: 'cale', done: 'attendrie', hints: [['rendre', 'averse'], ['avant']] },
      { id: 'signer', done: 'signe', hints: [['gomme', 'nom_dit'], ['plume', 'sorti'], ['avant']] },
      { id: 'recu', done: 'recu_ok', hints: [['sens', 'signe'], ['avant']] },
    ],
  },
];
