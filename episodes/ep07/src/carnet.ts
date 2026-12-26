/** Ce que le carnet liste comme restant à trouver, acte par acte, avec une piste pour chaque chose. */
import type { GoalList } from '@odilon/engine/core';

export const goals: GoalList[] = [
  { id: 'partir', when: '!trois', goals: [{ id: 'cabine', done: 'trois', hints: [['groupe', 'compte & tarif'], ['tarif', 'compte'], ['parler']] }] },
  {
    id: 'retrouver', when: 'trois & !conf', goals: [
      { id: 'porte', done: 'passe', hints: [['dos', 'vu_sortie'], ['file', 'salue'], ['parler']] },
      { id: 'lignes', done: 'l1 & l2 & l3', hints: [['etiquette']] },
      { id: 'relier', done: 'conf', hints: [['attendre', 'l1 & l2 & l3 & !passe'], ['brancher', 'l1 & l2 & l3'], ['avant']] },
    ],
  },
  {
    id: 'rattraper', when: 'conf', goals: [
      { id: 'guichet', done: 'ouvert', hints: [['quart', 'ferme'], ['essayer']] },
      { id: 'express', done: 'servi', hints: [['dire', 'express & coince'], ['tenir', 'express & etire'], ['fatigue', 'express'], ['avant']] },
      { id: 'vigile', done: 'laisse', hints: [['citer', 'temoin'], ['parler']] },
      { id: 'hier', done: 'gaspard', hints: [['scrupule', 'laisse & servi & avance & !has:scrupule'], ['pupitre', 'laisse & servi & avance'], ['celerine', 'laisse & servi'], ['avant']] },
    ],
  },
  {
    id: 'reste', act: 'acte2', goals: [
      { id: 'entrer', done: 'vu_reste', hints: [['perdu']] },
      { id: 'nommer', done: 'nomme', hints: [['ecrire', 'nom'], ['nom_piste', 'onze'], ['etiquettes', 'refus'], ['prendre', 'vu_reste'], ['avant']] },
      { id: 'trier', done: 'trie', hints: [['rendre', 'pris'], ['sourcils', 'nomme'], ['avant']] },
      { id: 'chaussure', done: 'chausse', hints: [['finir', 'bateau'], ['parapluie', 'nomme'], ['avant']] },
      { id: 'essayer', done: 'elle', hints: [['asseoir', 'chausse'], ['avant']] },
      { id: 'diner', done: 'mere', hints: [['demander', 'rond & depuis'], ['regarder', 'dine'], ['chemin']] },
      { id: 'dire', done: 'dit_mere', hints: [['monter', 'mere & elle & trie'], ['avant']] },
      { id: 'citer', done: 'a3', hints: [['tube', 'dit_mere'], ['avant']] },
    ],
  },
  { id: 'pied', act: 'acte3', when: '!pose', goals: [{ id: 'rendre', done: 'pose', hints: [['envoyer']] }] },
  {
    id: 'table', act: 'acte3', when: 'pose & !dinent', goals: [
      { id: 'ombre', done: 'ombre', hints: [['donner', 'apres_donne'], ['honore', 'veut_apres'], ['parler']] },
      { id: 'heure', done: 'temps', hints: [['dire', 'constat'], ['temoigner', 'demande_heure & heure_vue'], ['horloge', 'demande_heure'], ['borne']] },
      { id: 'merci', done: 'merci', hints: [['mot', 'vient'], ['avant']] },
      { id: 'gratin', done: 'chaud', hints: [['four', 'emporte'], ['prendre']] },
    ],
  },
  { id: 'adeux', act: 'acte3', when: 'dinent', goals: [{ id: 'manteau', done: 'fini', hints: [['partir', 'essaye'], ['complet', 'vote'], ['parler']] }] },
];
