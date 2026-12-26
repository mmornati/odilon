/** Ce que le carnet liste comme restant à trouver, acte par acte, avec une piste pour chaque chose. */
import type { GoalList } from '@odilon/engine/core';

export const goals: GoalList[] = [
  {
    id: 'ville', when: '!inscrit', goals: [
      { id: 'cocardes', done: 'regle', hints: [['dos']] },
      { id: 'palais', done: 'ouvert', hints: [['maire', 'regle'], ['avant']] },
      { id: 'inscrire', done: 'inscrit', hints: [['guichet', 'ouvert'], ['avant']] },
    ],
  },
  {
    id: 'retrouver', when: 'inscrit', goals: [
      { id: 'heure', done: 'su_heure', hints: [['curiste', 'horloge'], ['horloge']] },
      { id: 'manche', done: 'manche1', hints: [['souvenir', 'su_heure'], ['avant']] },
      { id: 'trouver', done: 'su_leonie & t_curiste & t_cafard', hints: [['perroquet', 'su_leonie & t_curiste'], ['curiste', 'su_leonie'], ['maire']] },
      { id: 'comptoir', done: 'client', hints: [['redire', 'boue'], ['fontaine']] },
      { id: 'rendre', done: 'vol', hints: [['dire', 'nommee & manche1'], ['micro', 'nommee'], ['nom_dit', 'client'], ['avant']] },
    ],
  },
  {
    id: 'preuve', act: 'acte2', when: '!soir', goals: [
      { id: 'rallumer', done: 'branchee', hints: [['prise', 'housse'], ['demander']] },
      { id: 'regler', done: 'vraie & fausse', hints: [['interroger', 'craque_vient & vraie'], ['vraie', 'craque_vient'], ['inviter', 'demande'], ['fausse', 'reglee_dit'], ['parler', 'branchee'], ['avant']] },
      { id: 'ruban', done: 'has:ruban', hints: [['coller', 'morceau_a & morceau_b & morceau_c'], ['chercher', 'rubans'], ['finale', 'vraie & fausse'], ['avant']] },
      { id: 'laver', done: 'essuye', hints: [['front', 'has:serviette'], ['serviette', 'manchettes'], ['baron']] },
      { id: 'duel', done: 'duel', hints: [['micro', 'essuye'], ['avant']] },
      { id: 'montrer', done: 'soir', hints: [['leonie', 'has:ruban & duel'], ['avant']] },
    ],
  },
  {
    id: 'croire', act: 'acte2', when: 'soir', goals: [
      { id: 'dire', done: 'cru', hints: [['crois', 'redit'], ['attendre']] },
      { id: 'suivre', done: 'photo', hints: [['vera', 'cru'], ['avant']] },
    ],
  },
  {
    id: 'demi', act: 'acte3', when: '!demi', goals: [{ id: 'bloquer', done: 'demi', hints: [['question', 'su_regle'], ['reglement']] }],
  },
  {
    id: 'preparer', act: 'acte3', when: 'demi & !vera_place', goals: [
      { id: 'panneau', done: 'panneau', hints: [['poser', 'has:ecoutez'], ['chaise']] },
      { id: 'rires', done: 'silence', hints: [['remettre', 'envers'], ['gerard', 'onze'], ['sincere', 'demande_duree'], ['montrer', 'rouleau_pris'], ['rouleau']] },
      { id: 'diplome', done: 'finaliste', hints: [['dire', 'officiel'], ['officiel', 'sig_c & sig_g & refuse'], ['sincere', 'sig_c & sig_g'], ['signer', 'diplome_eu'], ['guichet']] },
      { id: 'temoin', done: 'vera_place', hints: [['vera', `fauteuil & finaliste & panneau & silence`], ['fauteuil', 'finaliste & panneau & silence'], ['avant']] },
    ],
  },
  {
    id: 'phrase', act: 'acte3', when: 'vera_place & !dite', goals: [{ id: 'dire', done: 'dite', hints: [['micro']] }],
  },
  {
    id: 'rendre', act: 'acte3', when: 'dite', goals: [
      { id: 'graver', done: 'grave', hints: [['gerard']] },
      { id: 'rendre', done: 'rendue', hints: [['leonie', 'grave'], ['avant']] },
    ],
  },
];
