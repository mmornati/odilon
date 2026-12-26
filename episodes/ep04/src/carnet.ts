/** Ce que le carnet liste comme restant à trouver, acte par acte, avec une piste pour chaque chose. */
import type { GoalList } from '@odilon/engine/core';

export const goals: GoalList[] = [
  {
    id: 'monter', when: '!in:wagon6 & !in:couloir', goals: [
      { id: 'etiquete', done: 'etiquete', hints: [['soi']] },
      { id: 'pese', done: 'pese', hints: [['passagere', 'monte'], ['bascule', 'etiquete'], ['avant']] },
      { id: 'range', done: 'defaite', hints: [['dire', 'etiquete & pese'], ['avant']] },
    ],
  },
  {
    id: 'valise', when: 'in:wagon6 | in:couloir', goals: [
      { id: 'sortir', done: 'laisse', hints: [['poignet', 'has:ceinture'], ['ficus']] },
      { id: 'ceinture', done: 'ind_ceinture', hints: [['feuille', 'soucoupe'], ['soucoupe']] },
      { id: 'savon', done: 'ind_violette', hints: [['monter', 'oeil'], ['oeil', 'frein'], ['couloir']] },
      { id: 'date', done: 'ind_vingt', hints: [['inquietude', 'bouquet'], ['bouquet']] },
      { id: 'rendre', done: 'rendue', hints: [['donner', 'ind_ceinture & ind_violette & ind_vingt'], ['avant']] },
    ],
  },
  {
    id: 'sept', act: 'acte2', goals: [
      { id: 'coups', done: 'repas', hints: [['mot']] },
      { id: 'toit', done: 'pile', hints: [['nappe', 'neige'], ['calendrier']] },
      { id: 'passer', done: 'aide', hints: [['bout', 'pile'], ['avant']] },
    ],
  },
  {
    id: 'preuves', act: 'acte2', goals: [
      { id: 'bol', done: 'bol_vu', hints: [['cabine', 'bol'], ['etiquette', 'nuit'], ['six', 'compte'], ['compter']] },
      { id: 'billet', done: 'en_regle', hints: [['montrer', 'has:billet'], ['donner', 'certifie'], ['objets', 'deux_billets'], ['hortense', 'aide'], ['avant']] },
      { id: 'reve', done: 'reve', hints: [['annoncer', 'has:cloche & has:horaire'], ['cabine', 'aide'], ['avant']] },
      { id: 'controle', done: 'controle', hints: [['demander', 'bol_vu & en_regle & reve'], ['avant']] },
    ],
  },
  {
    id: 'terminus', act: 'acte3', when: '!ouverte', goals: [
      { id: 'chaine', done: 'chaine', hints: [['postes', 'v_pingouins & v_tampon & v_roupillon & v_sanzavis'], ['volontaires', 'reserve'], ['berthe']] },
      { id: 'cote', done: 'plan_ok', hints: [['placer', 'annonce'], ['annonce']] },
      { id: 'berthe', done: 'attend', hints: [['demander', 'chaine & plan_ok'], ['avant']] },
      { id: 'taire', done: 'ouverte', hints: [['gants', 'attend'], ['avant']] },
    ],
  },
  {
    id: 'regle', act: 'acte3', when: 'ouverte', goals: [
      { id: 'amende', done: 'regle', hints: [['rendre', 'has:amende_reglee'], ['sanzavis', 'has:amende_tampon'], ['tampon', 'service'], ['service']] },
      { id: 'alarme', done: 'pendue', hints: [['poids', 'coince'], ['essayer', 'regle'], ['avant']] },
      { id: 'droite', done: 'rail_pris', hints: [['tirer', 'pendue'], ['avant']] },
    ],
  },
];
