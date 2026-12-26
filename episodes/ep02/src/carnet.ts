/** Ce que le carnet liste comme restant à trouver, acte par acte, avec une piste pour chaque chose. */
import type { GoalList } from '@odilon/engine/core';

export const goals: GoalList[] = [
  {
    id: 'proprio', goals: [
      { id: 'drapeau', done: 'vert', hints: [['calme']] },
      { id: 'inscription', done: 'has:bonde_lue', hints: [['verser', 'has:vinaigre'], ['vinaigre']] },
      { id: 'phare', done: 'ouvert', hints: [['souffler', 'has:corne'], ['assembler', 'has:coquillage & has:entonnoir'], ['bateau', 'phare_vu'], ['frapper']] },
      { id: 'aveu', done: 'page', hints: [['demander', 'grave & journal & lampe'], ['regarder', 'grave'], ['montrer', 'ouvert & has:bonde_lue'], ['ouvrir']] },
    ],
  },
  {
    id: 'brevet', when: 'brevet_su', goals: [
      { id: 'baignoire', done: 'baignoire', hints: [['coller', 'has:carte'], ['carte', 'vue_su'], ['hotel']] },
      { id: 'mer', done: 'cri', hints: [['crier', 'sel'], ['saler', 'eau'], ['verser', 'has:seau_plein'], ['remplir', 'has:seau'], ['seau', 'baignoire'], ['recette']] },
      { id: 'metres', done: 'brevet', hints: [['gaetan', 'attele'], ['atteler', 'cri'], ['reglement']] },
    ],
  },
  {
    id: 'guichet', act: 'acte2', when: '!homologue', goals: [
      { id: 'sortir', done: 'deballe', hints: [['colis']] },
      { id: 'ticket', done: 'ticket', hints: [['borne']] },
      { id: 'parler', done: 'pieces', hints: [['robot', 'ticket'], ['numero']] },
    ],
  },
  {
    id: 'robot', act: 'acte2', when: 'pieces', goals: [
      { id: 'definition', done: 'article0', hints: [['tenir', 'has:parapluie'], ['secher', 'articles'], ['affiche']] },
      { id: 'plaque', done: 'has:plaque', hints: [['bulle']] },
      { id: 'numero', done: 'numero', hints: [['tube']] },
      { id: 'controle', done: 'controle', hints: [['calin', 'huile & paradoxe'], ['ordre', 'huile'], ['sardines', 'has:sardines'], ['huile']] },
      { id: 'dire', done: 'homologue', hints: [['pret', 'article0 & has:plaque & numero & controle'], ['avant']] },
    ],
  },
  {
    id: 'fils', act: 'acte2', when: 'homologue', goals: [
      { id: 'etoile', done: 'mere', hints: [['page']] },
      { id: 'bonde', done: 'bonde', hints: [['guichet', 'has:fiche_signee'], ['signer', 'has:fiche'], ['reclamer']] },
      { id: 'partir', done: 'question', hints: [['loic', 'mere & bonde'], ['avant']] },
    ],
  },
  {
    id: 'preuves', act: 'acte3', goals: [
      { id: 'soupirs', done: 'soupirs', hints: [['mer', 'suivre'], ['barnabe', 'compteur_vu'], ['compteur']] },
      { id: 'dessins', done: 'dessins', hints: [['pousser']] },
      { id: 'genou', done: 'certificat', hints: [['bras', 'has:bras'], ['tampon', 'genou_su'], ['loic']] },
      { id: 'ordre', done: 'ordre', hints: [['demander', 'dessins'], ['avant']] },
      { id: 'formulaire', done: 'libre', hints: [['nounou', 'soupirs & dessins & certificat & ordre'], ['avant']] },
    ],
  },
  {
    id: 'retour', act: 'acte3', when: 'libre', goals: [
      { id: 'coque', done: 'etanche', hints: [['nounou', 'has:coussins'], ['coussins', 'trous'], ['coque']] },
      { id: 'pardon', done: 'fils_dit', hints: [['redire', 'pardon'], ['page', 'colere'], ['loic', 'corne'], ['corne']] },
      { id: 'verite', done: 'verite', hints: [['dire', 'fils_dit & sac'], ['sac', 'fils_dit'], ['avant']] },
      { id: 'bonde', done: 'accrochee', hints: [['cote', 'verite'], ['avant']] },
      { id: 'parapluies', done: 'retournes', hints: [['etiquettes', 'verite'], ['avant']] },
    ],
  },
];
