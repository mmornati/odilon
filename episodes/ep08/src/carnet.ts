/** Ce que le carnet liste comme restant à trouver, acte par acte, avec une piste pour chaque chose. */
import type { GoalList } from '@odilon/engine/core';

const objet = (id: string, qui: string, trouve: string) => ({ id, done: `rendu_${qui}`, hints: [['rendre', trouve], ['classer', `dit_${qui}`], ['demander']] as [string, string?][] });

export const goals: GoalList[] = [
  {
    id: 'entrer', when: '!rideau', goals: [
      { id: 'dedans', done: 'num', hints: [['numero', 'refuse'], ['porte']] },
      { id: 'tour', done: 'servi', hints: [['guichet', 'huit'], ['roupillon', 'num'], ['avant']] },
      { id: 'demasquer', done: 'rideau', hints: [['recu', 'devise & intact'], ['souches', 'servi'], ['avant']] },
    ],
  },
  {
    id: 'rendre', when: 'rideau & !eteint', goals: [
      { id: 'registre', done: 'reve', hints: [['lire']] },
      objet('sifflet', 'barnabe', 'sifflet_trouve'), objet('bonnet', 'rose', 'bonnet_trouve'), objet('crayon', 'theodule', 'crayon_trouve'), objet('serviette', 'leonie', 'serviette_trouve'),
      { id: 'fermer', done: 'eteint', hints: [['dire', 'rendu_barnabe & rendu_rose & rendu_theodule & rendu_leonie'], ['avant']] },
    ],
  },
  { id: 'retrouver', when: 'eteint', goals: [{ id: 'menteur', done: 'manche', hints: [['dire', 'retrouve'], ['frappe']] }] },
  {
    id: 'asseoir', act: 'acte2', when: '!assis', goals: [
      { id: 'chaise', done: 'decouvert', hints: [['casquette', 'plaque'], ['mur']] },
      { id: 'nature', done: 'nature', hints: [['lire']] },
      { id: 'commencer', done: 'assis', hints: [['asseoir', 'decouvert & nature'], ['avant']] },
    ],
  },
  { id: 'excuses', act: 'acte2', when: 'assis & !dedans', goals: [{ id: 'recus', done: 'e_tard', hints: [['tard', 'e_oublie'], ['oublie', 'e_jamais'], ['jamais', 'e_longtemps'], ['longtemps']] }, { id: 'porte', done: 'dedans', hints: [['aller', 'e_tard'], ['avant']] }] },
  { id: 'phrase', act: 'acte2', when: 'dedans', goals: [{ id: 'fond', done: 'dit_elle', hints: [['aller']] }] },
  {
    id: 'minuit', act: 'acte3', when: '!m3', goals: [
      { id: 'proprietaire', done: 'trouve', hints: [['paie', 'registres'], ['registres']] },
      { id: 'etiquette', done: 'reclassee', hints: [['rapporter', 'jugee'], ['sincere', 'veut_jugement'], ['index', 'trouve'], ['avant']] },
      { id: 'reste_du', done: 'dessert', hints: [['donner', 'mousse'], ['colombe', 'prejudice'], ['dossier', 'trouve'], ['avant']] },
      { id: 'case', done: 'm3', hints: [['essayer', 'm1'], ['dire', 'reclassee & dessert'], ['avant']] },
    ],
  },
];
