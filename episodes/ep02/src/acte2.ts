/**
 * Acte 2 : la fuite au plafond. Odilon est trop fragile pour circuler : il lui faut devenir un robot, pour de vrai.
 * Quatre pièces dans l'ordre que l'on veut (définition, plaque, numéro, contrôle), puis Loïc, puis la bonde.
 */
import type { Dialogue, ItemSpec, SceneSpec, StartSpec, Step } from '@odilon/engine/core';
import { si, vary } from './acte1.ts';

/** Tant qu'il est emballé, Odilon ne passe aucune porte. */
const libre = (steps: Step[]): Step[] => [si('deballe', steps, ['o:emballe.coince'])];
/** Les deux premières épreuves faites, Nounou vient pour la troisième. */
const epreuves: Step = si('huile & paradoxe & !controle', ['t:controle.emotion', { set: 'calin' }, { sfx: 'bulles' }, 'u:controle.courageux', 'o:controle.non', 't:controle.joue', { talk: 'joue' }]);
const separation: Step[] = [
  'o:emmener.oui', 'u:emmener.article', { sfx: 'porte' }, 'u:emmener.ferme', 'l:emmener.bien', { sfx: 'soupir' }, { dark: true }, { sfx: 'mer' }, 'n:emmener.trou', { sfx: 'plouf' }, 'n:emmener.canard', { dark: false }, { act: 'acte3' },
];

export const depart: StartSpec = {
  scene: 'parapluies', from: 'chute', flags: ['nage', 'tombe'], items: ['etiquettes', 'recu', 'page', 'brevet'],
  script: ['n:ciel.tombe', 'u:ciel.humain', 'o:ciel.proche', 'u:ciel.emballez', { sfx: 'papier' }, 'o:ciel.emballe', { note: 'planete' }],
};

export const scenes: Record<string, SceneSpec> = {
  parapluies: {
    art: 'place', music: 'robots', walk: [260, 1120, 2420, 1400], depth: [0.46, 0.68],
    enter: { chute: [760, 1330], accueil: [640, 1140], rivet: [2050, 1140], zone: [2400, 1150] },
    actors: { nounou: { rig: 'nounou', at: [1140, 1310], scale: 0.55, head: 640, shadow: 330, when: '!calin | homologue', dress: [{ piece: 'visage-tendre', hide: true, when: '!deballe' }, { piece: 'visage-alerte', hide: true, when: 'deballe' }, { piece: 'visage-triste', hide: true }] } },
    props: [{ image: 'article_efface', when: '!article0' }, { image: 'sardines_sol', when: '!sardines' }, { image: 'colis' }, { image: 'parapluies' }],
    labels: [
      { key: 'panneau.accueil', at: [640, 730], size: 42, width: 226, angle: -1 },
      { key: 'panneau.reglement', at: [1700, 716], size: 32, width: 310 },
      { key: 'panneau.article0', at: [1700, 862], size: 30, width: 310, color: '#a8322f', when: 'article0' },
    ],
    hotspots: [
      { id: 'accueil', rect: [530, 640, 230, 390], stand: [640, 1140], verbs: { look: ['o:accueil.regard'], use: libre([{ go: 'accueil' }]) }, items: { _: ['o:porte.objet'] } },
      { id: 'boutique', rect: [1880, 590, 340, 440], stand: [2050, 1140], verbs: { look: ['o:boutique.regard'], use: libre([{ go: 'rivet' }]) }, items: { _: ['o:porte.objet'] } },
      {
        id: 'zone', rect: [2290, 600, 270, 430], stand: [2400, 1150],
        verbs: { look: ['o:zone.regard'], use: libre([si('homologue', [{ go: 'zone' }], ['u:zone.robots', 'o:zone.robots2', { note: 'zone' }])]) },
        items: { plaque: ['o:zone.plaque'], _: ['o:porte.objet'] },
      },
      { id: 'ciel', rect: [980, 20, 880, 200], stand: [1400, 1260], verbs: { look: ['o:ciel.regard'], use: ['o:ciel.sauter'] }, items: { _: ['o:ciel.objet'] } },
      {
        id: 'affiche', rect: [1525, 600, 345, 310], stand: [1700, 1150],
        verbs: { look: [si('article0', ['o:affiche.lue'], ['o:affiche.regard', 'o:affiche.effacee', { note: 'affiche' }]), { set: 'articles' }] },
        items: {
          parapluie: libre([
            'o:affiche.tenir', { dark: true }, { sfx: 'tictac' }, 'n:affiche.seche', { set: 'article0' }, { set: 'articles' }, { lose: 'parapluie' }, { dark: false }, 'o:affiche.article0', 'n:affiche.assis', 'o:affiche.contrat', { note: 'article0' },
          ]),
          papier_bulle: ['o:affiche.bulle'], etiquettes: ['o:affiche.etiquette'], _: ['o:affiche.objet'],
        },
      },
      { id: 'colis', rect: [230, 1160, 200, 150], stand: [560, 1320], verbs: { look: ['o:colis.regard', 'n:colis.retourne', { note: 'colis' }], take: ['o:colis.prendre'] }, items: { etiquettes: ['o:colis.etiquette'], _: ['o:colis.objet'] } },
      { id: 'sardines', rect: [1640, 1230, 160, 110], stand: [1860, 1310], when: '!sardines', verbs: { look: ['o:sardines.sol'], take: libre(['o:sardines.prendre', { set: 'sardines' }, { give: 'sardines' }]) }, items: { _: ['o:sardines.objet'] } },
      { id: 'passants', rect: [330, 860, 170, 230], stand: [540, 1190], verbs: { look: ['o:passants.regard'], talk: [vary('passants', ['f:passants.un'], ['f:passants.deux'], ['f:passants.trois'])] }, items: { etiquettes: ['o:passants.etiquette'], _: ['o:passants.objet'] } },
      {
        id: 'nounou', rect: [980, 660, 330, 640], stand: [700, 1360], when: '!calin | homologue',
        verbs: { look: ['o:nounou.regard'], talk: [si('homologue', ['u:nounou.robot'], [si('deballe', ['u:nounou.deballe'], ['u:nounou.salut'])]), { talk: 'nounou' }] },
        items: { page: ['u:nounou.page'], sardines: ['u:nounou.sardines'], parapluie: ['u:nounou.parapluie'], papier_bulle: ['u:nounou.bulle'], brevet: ['u:nounou.brevet'], plaque: ['u:nounou.plaque'], etiquettes: ['u:nounou.etiquettes'], _: ['u:nounou.objet'] },
      },
    ],
  },

  accueil: {
    music: 'accueil', walk: [260, 1170, 2440, 1400], depth: [0.66, 0.8], enter: { parapluies: [300, 1230] },
    actors: {
      borne: { rig: 'borne', at: [980, 1260], scale: 0.8, head: 560, shadow: 120 },
      tampon: { rig: 'tampon', at: [1870, 1290], scale: 0.8, head: 640, shadow: 240 },
      nounou: { rig: 'nounou', at: [1090, 1390], scale: 0.56, head: 650, shadow: 310, when: 'calin & !homologue', dress: [{ piece: 'visage-alerte', hide: true }, { piece: 'visage-triste', hide: true }] },
    },
    props: [{ image: 'parapluies_poses' }, { image: 'robot_attente' }],
    labels: [
      { key: 'panneau.bureau', at: [1882, 118], size: 62, width: 600, angle: -1 },
      { key: 'panneau.numero', at: [764, 300], size: 50, width: 370, hand: true, color: '#f6ecd2' },
    ],
    hotspots: [
      { id: 'sortie_accueil', rect: [100, 490, 320, 600], stand: [300, 1230], verbs: { look: ['o:sortie.place'], use: [{ go: 'parapluies' }] }, items: { _: ['o:sortie.objet'] } },
      {
        id: 'porte_parapluies', rect: [470, 700, 160, 430], stand: [400, 1240],
        verbs: { look: ['o:rangement.regard'], take: [si('parapluie', ['o:rangement.assez'], ['o:rangement.prendre', { set: 'parapluie' }, { give: 'parapluie' }])] },
        items: { _: ['o:rangement.objet'] },
      },
      { id: 'attente', rect: [660, 780, 210, 350], stand: [560, 1300], verbs: { look: ['o:attente.regard'], talk: [vary('attente', ['o:attente.demande', 'f:attente.un'], ['f:attente.deux'], ['f:attente.trois'])] }, items: { ticket: ['f:attente.ticket'], _: ['f:attente.objet'] } },
      { id: 'tableau_attente', rect: [560, 165, 405, 270], stand: [760, 1230], verbs: { look: ['o:numero.regard'] }, items: { _: ['o:numero.objet'] } },
      { id: 'seau_accueil', rect: [1070, 1110, 200, 140], stand: [1330, 1320], verbs: { look: ['o:fuite.regard', { note: 'fuite' }] }, items: { _: ['o:fuite.objet'] } },
      {
        id: 'borne', rect: [860, 680, 240, 580], stand: [1260, 1350],
        verbs: { look: ['o:borne.regard'], talk: [si('ticket', ['k:borne.encore'], [si('test2', ['k:borne.trois'], [si('test1', ['k:borne.deux'], ['k:borne.un'])]), { talk: 'borne' }])] },
        items: { ticket: ['k:borne.ticket'], plaque: ['k:borne.plaque'], _: ['k:borne.objet'] },
      },
      {
        id: 'tube', rect: [1320, 300, 160, 470], stand: [1360, 1200],
        verbs: {
          look: ['o:tube.regard'],
          use: [si('numero', ['o:tube.deja'], [si('pieces', ['o:tube.demande', { sfx: 'pneumatique' }, 'q:tube.matricule', 'q:tube.pied', { set: 'numero' }, 'o:tube.trois', { note: 'numero' }], ['o:tube.rien'])])],
        },
        items: { etiquettes: ['o:tube.etiquette'], _: ['o:tube.objet'] },
      },
      { id: 'rayons', rect: [1560, 290, 920, 330], stand: [2360, 1240], verbs: { look: ['o:rayons.regard', 't:rayons.classe'], take: ['t:rayons.prendre'] }, items: { _: ['o:rayons.objet'] } },
      {
        id: 'derriere', rect: [2230, 700, 260, 400], stand: [2350, 1260], when: 'homologue & !bonde',
        verbs: { look: ['o:derriere.regard'], use: ['o:derriere.passer'] },
        items: {
          fiche: ['o:derriere.vide'],
          fiche_signee: ['n:derriere.passe', 'o:derriere.bonjour', 'o:derriere.bonjour2', 'o:derriere.preuve', 'o:derriere.confiance', { sfx: 'tampon' }, { lose: 'fiche_signee' }, 't:derriere.double', { set: 'bonde' }, { give: 'bonde_lue' }, 'o:derriere.deuxcotes', { note: 'deuxcotes' }],
          _: ['o:derriere.objet'],
        },
      },
      { id: 'nounou3', rect: [960, 780, 270, 590], stand: [1420, 1395], when: 'calin & !homologue', verbs: { talk: [si('controle', ['u:joue.sage'], ['u:controle.courageux', 'o:controle.non'])] }, items: { _: ['u:nounou.objet'] } },
      {
        id: 'tampon', rect: [1600, 620, 540, 660], stand: [1440, 1300],
        verbs: { look: ['o:tampon.regard'], talk: [si('ticket', [vary('tampon', ['t:tampon.salut'], ['t:tampon.salut2']), { talk: 'tampon' }], ['t:tampon.numero'])] },
        items: {
          ticket: ['t:tampon.ticket'],
          sardines: [si('huile', ['t:controle.assez'], [si('pieces', ['t:controle.huile_test', 'o:controle.huile', { sfx: 'plouf' }, { set: 'huile' }, 'o:controle.gout', 't:controle.recu', { sfx: 'tampon' }, epreuves], ['t:tampon.sardines'])])],
          fiche: ['t:tampon.fiche_vide'], fiche_signee: ['t:tampon.fiche_agent', { note: 'agent' }],
          brevet: ['t:tampon.brevet'], recu: ['t:tampon.recu'], plaque: ['t:tampon.plaque'], page: ['t:tampon.page'], etiquettes: ['t:tampon.etiquettes', 'o:tampon.etiquettes2'], _: ['t:tampon.objet'],
        },
      },
    ],
  },

  rivet: {
    music: 'robots', walk: [260, 1180, 2380, 1400], depth: [0.7, 0.82], enter: { parapluies: [330, 1230] },
    actors: { rivet: { rig: 'rivet', at: [1190, 1330], scale: 0.95, head: 600 } },
    props: [{ image: 'trous_coque' }], labels: [{ key: 'panneau.aurevoir', at: [1960, 590], size: 74, width: 520, angle: -4, color: '#f1e6cc', wear: 0.3 }],
    hotspots: [
      { id: 'sortie_rivet', rect: [80, 490, 310, 600], stand: [330, 1230], verbs: { look: ['o:sortie.place'], use: [{ go: 'parapluies' }] }, items: { _: ['o:sortie.objet'] } },
      { id: 'etagere', rect: [460, 295, 620, 740], stand: [760, 1240], verbs: { look: ['o:etagere.regard'], take: ['v:etagere.prendre'] }, items: { etiquettes: ['v:etagere.etiquette'], _: ['o:etagere.objet'] } },
      { id: 'coque', rect: [1340, 640, 1000, 480], stand: [1640, 1240], verbs: { look: ['o:coque.regard', 'v:coque.cadeau', { note: 'bateau' }] }, items: { _: ['o:coque.objet'] } },
      { id: 'corne_bateau', rect: [1800, 215, 260, 220], stand: [1900, 1240], verbs: { look: ['o:corne_bateau.regard'], use: ['v:corne_bateau.non'] }, items: { _: ['o:corne_bateau.objet'] } },
      {
        id: 'rivet', rect: [1010, 690, 330, 640], stand: [800, 1360],
        verbs: { look: ['o:rivet.regard'], talk: [vary('rivet', ['v:rivet.salut'], ['v:rivet.salut2']), { talk: 'rivet' }] },
        items: {
          papier_bulle: ['o:rivet.bulle', { sfx: 'bulles' }, 'v:rivet.fabrique', 'v:rivet.emu', { lose: 'papier_bulle' }, { give: 'plaque' }, 'v:rivet.plaque', 'o:rivet.grillepain', { note: 'plaque' }],
          sardines: ['v:rivet.tombe'], etiquettes: ['v:rivet.etiquettes'], page: ['v:rivet.tombe'], brevet: ['v:rivet.tombe'], recu: ['v:rivet.tombe'], parapluie: ['v:rivet.parapluie'], ticket: ['v:rivet.ticket'], plaque: ['v:rivet.rends'], _: ['v:rivet.objet'],
        },
      },
    ],
  },

  zone: {
    music: 'zone', walk: [340, 1190, 2380, 1400], depth: [0.7, 0.82], enter: { parapluies: [420, 1250] },
    actors: {
      loic: { rig: 'loic', at: [1860, 1310], scale: 0.8, head: 780, dress: [{ piece: 'coussin-ventre', hide: true, when: 'mere' }] },
      nounou: { rig: 'nounou', at: [900, 1370], scale: 0.66, head: 760, shadow: 360, when: 'question', dress: [{ piece: 'visage-tendre', hide: true }, { piece: 'visage-triste', hide: true }] },
    },
    props: [{ image: 'armoire' }], labels: [],
    hotspots: [
      { id: 'sortie_zone', rect: [120, 580, 310, 520], stand: [420, 1250], when: '!question', verbs: { look: ['o:sortie.place'], use: [{ go: 'parapluies' }] }, items: { _: ['o:sortie.objet'] } },
      { id: 'fourchette', rect: [780, 720, 250, 380], stand: [900, 1240], when: '!question', verbs: { look: ['o:fourchette.regard'], take: ['o:fourchette.prendre'] }, items: { _: ['o:fourchette.objet'] } },
      { id: 'lit', rect: [1070, 750, 600, 350], stand: [1360, 1240], when: '!question', verbs: { look: ['o:lit.regard'], use: ['o:lit.asseoir'] }, items: { _: ['o:lit.objet'] } },
      { id: 'hublot', rect: [1210, 60, 460, 350], stand: [1440, 1230], when: '!question', verbs: { look: ['o:hublot.regard', { set: 'hublot' }, { note: 'etoile' }] }, items: { page: ['o:hublot.page'], _: ['o:hublot.objet'] } },
      { id: 'armoire', rect: [2130, 460, 400, 690], stand: [2160, 1260], when: '!question', verbs: { look: ['o:armoire.regard', 'l:armoire.rien', { note: 'armoire' }], use: ['l:armoire.non'] }, items: { _: ['o:armoire.objet'] } },
      {
        id: 'loic', rect: [1690, 500, 330, 800], stand: [1470, 1360], when: '!question',
        verbs: { look: ['o:loic.regard'], talk: [vary('loic', ['l:loic.salut'], ['l:loic.salut2'], ['l:loic.salut3']), { talk: 'loic' }] },
        items: {
          page: [si('mere', ['l:loic.relire'], [
            'l:etoile.cligne', 'o:etoile.lire', 'l:etoile.heures', 'o:etoile.mere', { sfx: 'soupir' }, 'l:etoile.vabien', 'o:etoile.savait', { set: 'mere' }, 'n:etoile.coussin', { note: 'mere' },
          ])],
          bonde_lue: [si('mere', ['l:loic.bonde'], ['l:loic.bonde0'])], sardines: ['l:loic.sardines'], brevet: ['l:loic.brevet'], etiquettes: ['l:loic.etiquettes'], recu: ['l:loic.recu'], _: ['l:loic.objet'],
        },
      },
      { id: 'nounou2', rect: [740, 560, 330, 800], stand: [1260, 1390], when: 'question', verbs: { talk: ['u:emmener.question', { talk: 'emmener' }] }, items: { _: ['u:emmener.question', { talk: 'emmener' }] } },
    ],
  },
};

export const items: Record<string, ItemSpec> = {
  papier_bulle: { look: ['o:papier_bulle.regard'], use: [{ sfx: 'bulles' }, 'o:papier_bulle.eclater'] },
  ticket: { look: ['o:ticket.regard'] },
  parapluie: { look: ['o:parapluie.regard'], use: ['o:parapluie.ouvrir'] },
  sardines: { look: ['o:sardines.regard'], use: ['o:sardines.manger'] },
  plaque: { look: ['o:plaque.regard'] },
  fiche: { look: ['o:fiche.regard'], use: ['o:fiche.signer', { sfx: 'papier' }, { lose: 'fiche' }, { give: 'fiche_signee' }, 'o:fiche.signee'] },
  fiche_signee: { look: ['o:fiche.signee'] },
};

export const combos: Record<string, Step[]> = {
  'papier_bulle+sardines': ['o:combo.bulle_sardines'], 'papier_bulle+parapluie': ['o:combo.bulle_parapluie'], 'etiquettes+plaque': ['o:combo.plaque_etiquettes'], 'etiquettes+fiche': ['o:combo.fiche_etiquettes'], 'brevet+plaque': ['o:combo.plaque_brevet'],
  'papier_bulle+_': ['o:combo.bulle'], 'ticket+_': ['o:combo.papier'], 'parapluie+_': ['o:combo.parapluie'], 'sardines+_': ['o:combo.liquide'], 'plaque+_': ['o:combo.plaque'], 'fiche+_': ['o:combo.papier'], 'fiche_signee+_': ['o:combo.papier'],
};

export const dialogues: Record<string, Dialogue> = {
  nounou: {
    with: 'nounou',
    choices: [
      { id: 'libre', when: '!deballe', steps: ['o:nounou.q_libre', 'u:nounou.r_libre', 'u:nounou.r_libre2'] },
      { id: 'humain', steps: ['o:nounou.q_humain', 'u:nounou.r_humain', { note: 'loic' }] },
      { id: 'marche', steps: ['o:nounou.q_marche', 'u:nounou.r_marche'] },
      { id: 'articles', when: 'articles', steps: ['o:nounou.q_articles', 'u:nounou.r_articles'] },
      { id: 'pluie', steps: ['o:nounou.q_pluie', 'u:nounou.r_pluie'] },
    ],
  },
  borne: {
    with: 'borne',
    choices: [
      { id: 'pietons', when: '!test1', steps: ['o:borne.pietons', 'k:borne.pietons2', { set: 'test1' }, 'k:borne.deux'] },
      { id: 'toutes', when: '!test1', steps: ['o:borne.toutes', 'k:borne.toutes2'] },
      { id: 'humain', when: 'test1 & !test2', steps: ['o:borne.humain', 'k:borne.humain2', { set: 'test2' }, 'k:borne.trois'] },
      { id: 'robot', when: 'test1 & !test2', steps: ['o:borne.robot', 'k:borne.robot2'] },
      { id: 'laquelle', when: 'test2', steps: ['o:borne.laquelle', 'k:borne.avoue', 'k:borne.ennui', 'o:borne.revenir', 'k:borne.ticket_donne', { set: 'ticket' }, { give: 'ticket' }, { note: 'ticket' }, { talk: null }] },
    ],
  },
  tampon: {
    with: 'tampon',
    choices: [
      { id: 'bonde', when: '!homologue', steps: ['o:tampon.q_bonde', 't:tampon.r_bonde', { note: 'plafond' }] },
      {
        id: 'robot', lie: 'robot', when: '!homologue',
        steps: [si('article0 & has:plaque & numero & controle',
          ['o:robot.vrai', { lie: 'robot' }, 't:robot.verifie', { sfx: 'tampon' }, { set: 'homologue' }, 't:robot.homologue', 't:robot.piece', 'o:robot.sans', 't:robot.deja', { note: 'homologue' }],
          [{ mood: 'mensonge' }, 'o:robot.faux', { mood: 'poli' }, 't:robot.refus', { lie: 'robot' }, 't:robot.pieces', { set: 'pieces' }, { note: 'pieces' }])],
      },
      { id: 'epreuve', when: 'pieces & !controle', steps: ['o:tampon.q_controle', 't:tampon.r_controle', si('!huile', ['t:controle.huile_test']), si('paradoxe', [epreuves], ['t:controle.ordre', { talk: 'ordre' }]), { note: 'controle' }] },
      { id: 'definition', when: 'pieces & !article0', steps: ['o:tampon.q_definition', 't:tampon.r_definition'] },
      { id: 'reclamer', when: 'homologue & !fiche', steps: ['o:tampon.q_reclamer', 't:tampon.r_reclamer', { set: 'fiche' }, { give: 'fiche' }, { note: 'fiche' }] },
      { id: 'formulaire3', when: 'articles', steps: ['o:tampon.q_formulaire3', 't:tampon.r_formulaire3', 't:tampon.r_formulaire3b'] },
      { id: 'metier', steps: ['o:tampon.q_metier', 't:tampon.r_metier', 'o:tampon.metier2'] },
    ],
  },
  ordre: {
    with: 'tampon',
    choices: [
      { id: 'obeir', steps: ['o:ordre.obeir', 't:ordre.obeir2'] },
      { id: 'refuser', steps: ['o:ordre.refuser', 't:ordre.refuser2'] },
      { id: 'formulaire3', when: 'articles', steps: ['o:ordre.formulaire3', 't:ordre.beau', { sfx: 'tampon' }, { set: 'paradoxe' }, { talk: 'tampon' }, epreuves] },
    ],
  },
  joue: {
    with: 'tampon',
    choices: [
      { id: 'poussiere', lie: 'poussiere', steps: [{ mood: 'mensonge' }, 'o:joue.poussiere', { mood: 'poli' }, 't:joue.poussiere2'] },
      { id: 'pleure', steps: ['o:joue.pleure', 't:joue.pleure2'] },
      { id: 'fuite', steps: ['o:joue.fuite', 't:joue.repandu', { sfx: 'tampon' }, { set: 'controle' }, 'u:joue.sage', { note: 'controle_ok' }, { talk: null }] },
    ],
  },
  rivet: {
    with: 'rivet',
    choices: [
      { id: 'bonjour', steps: ['o:rivet.q_bonjour', 'v:rivet.r_bonjour'] },
      { id: 'cadeaux', steps: ['o:rivet.q_cadeaux', 'v:rivet.r_cadeaux', 'v:rivet.r_cadeaux2', { note: 'cadeaux' }] },
      { id: 'plaque', when: 'pieces & !has:plaque', steps: ['o:rivet.q_plaque', 'v:rivet.r_plaque', { note: 'echange' }] },
      { id: 'parapluie', steps: ['o:rivet.q_parapluie', 'v:rivet.r_parapluie'] },
    ],
  },
  loic: {
    with: 'loic',
    choices: [
      { id: 'ici', steps: ['o:loic.q_ici', { sfx: 'soupir' }, 'l:loic.r_ici'] },
      { id: 'casque', steps: ['o:loic.q_casque', 'l:loic.r_casque'] },
      { id: 'etoile', when: 'hublot & !mere', steps: ['o:loic.q_etoile', 'l:etoile.heures', 'l:loic.r_etoile', { note: 'dessins' }] },
      { id: 'bateau', steps: ['o:loic.q_bateau', 'l:loic.r_bateau'] },
      { id: 'partir', when: 'mere & has:bonde_lue', steps: ['o:loic.q_partir', 'l:loic.r_partir', { set: 'question' }, 'u:emmener.entre', 'u:emmener.question', { talk: 'emmener' }] },
      { id: 'attendre', when: 'mere & !has:bonde_lue', steps: ['o:loic.q_attendre', 'l:loic.r_attendre', { note: 'reclamer' }] },
    ],
  },
  emmener: {
    with: 'nounou',
    choices: [
      { id: 'non', lie: 'emmener', steps: [{ mood: 'mensonge' }, 'o:emmener.nnn', { mood: 'poli' }, 'u:emmener.question2'] },
      { id: 'lui', steps: ['o:emmener.lui', 'u:emmener.lui2'] },
      { id: 'oui', steps: separation },
    ],
  },
};
