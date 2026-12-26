/** Ce que le carnet liste comme restant à trouver, acte par acte, avec une piste pour chaque chose. */
import type { GoalList } from '@odilon/engine/core';

export const goals: GoalList[] = [
  {
    id: 'proprio', goals: [
      { id: 'monter', done: 'semelles', hints: [['ficeler', 'has:pain'], ['mou']] },
      { id: 'ardoise', done: 'has:ardoise', hints: [['bonjour', 'boites'], ['boites', 'semelles'], ['monter']] },
      { id: 'inspection', done: 'inspecteur', hints: [['crier', 'attente'], ['ecrire', 'has:ardoise'], ['cordon']] },
      { id: 'registre', done: 'proprio', hints: [['pencher', 'registre'], ['lire', 'inspecteur'], ['ferme']] },
    ],
  },
  {
    id: 'philomene', when: 'inspecteur', goals: [
      { id: 'attendue', done: 'attendu', hints: [['mot', 'proprio & porte'], ['plaque', 'proprio'], ['registre']] },
      { id: 'hoquet', done: 'gueri', hints: [['promettre', 'compteur'], ['compteur']] },
      { id: 'nuit', done: 'air', hints: [['bocal', 'volets & gueri'], ['volets', 'gueri'], ['cle']] },
      { id: 'soeur', done: 'clotilde', hints: [['vapeur', 'has:ardoise_creuse'], ['prendre', 'pile'], ['pile', 'attendu'], ['entrer']] },
      { id: 'rendre', done: 'crie', hints: [['montrer', 'clotilde & air'], ['avant']] },
    ],
  },
  {
    id: 'bruyante', act: 'acte2', when: '!air_rendu', goals: [
      { id: 'entendre', done: 'pouf', hints: [['pain']] },
      { id: 'tintouin', done: 'reglement', hints: [['dire', 'avion_lu'], ['lire', 'avion'], ['toit']] },
      { id: 'place', done: 'partition', hints: [['fracasse', 'pouf'], ['avant']] },
      { id: 'solo', done: 'soliste', hints: [['jouer', 'partition & girouette & bouilloire & assis'], ['taire', 'partition'], ['avant']] },
      { id: 'air', done: 'air_rendu', hints: [['ouvrir', 'soliste'], ['avant']] },
    ],
  },
  {
    id: 'signature', act: 'acte2', when: 'air_rendu', goals: [
      { id: 'entrer', done: 'porte_ouverte', hints: [['applaudir', 'main'], ['porte']] },
      { id: 'ecouter', done: 'aveu', hints: [['demander', 'cornet & pages'], ['pages', 'cornet'], ['cornet', 'porte_ouverte'], ['avant']] },
      { id: 'signer', done: 'sans_cornets', hints: [['echo', 'condition'], ['demander', 'aveu'], ['avant']] },
    ],
  },
  {
    id: 'echo', act: 'acte3', when: '!recolle', goals: [
      { id: 'echelle', done: 'echelle', hints: [['lancer', 'has:avion_ficelle'], ['lester', 'moities'], ['moities']] },
      { id: 'souffleur', done: 'fini3', hints: [['yeux', 'echelle'], ['monter']] },
      { id: 'trouver', done: 'trouve', hints: [['phrase', 'fini3'], ['souffleur']] },
      { id: 'pardon', done: 'pardonne', hints: [['court', 'trouve'], ['avant']] },
      { id: 'recoller', done: 'recolle', hints: [['reste', 'colle1 | colle2'], ['coller', 'pardonne'], ['avant']] },
    ],
  },
  {
    id: 'soeurs', act: 'acte3', when: 'recolle', goals: [
      { id: 'clotilde', done: 'sonne', hints: [['tarif', 'bruit'], ['cloche', 'cond_c'], ['demander']] },
      { id: 'philomene', done: 'silence', hints: [['partition', 'cond_p'], ['demander']] },
      { id: 'taire', done: 'pardon', hints: [['rien', 'sonne & silence'], ['avant']] },
      { id: 'signature', done: 'signe', hints: [['moitie', 'pardon & recu_lu'], ['recu', 'pardon'], ['avant']] },
    ],
  },
];
