/**
 * Acte 2 : la lune qui n'écoute pas. Se faire entendre, trouver une place dans la fanfare, jouer du silence.
 * Puis entrer chez Clotilde, et obtenir sa signature avec une phrase vraie coupée au mauvais endroit : la faute d'Odilon.
 */
import type { Dialogue, ItemSpec, SceneSpec, StartSpec, Step } from '@odilon/engine/core';
import { airRendu, bluff, essais, exit, phrase, si, vary } from './outils.ts';

/** Tant que les cymbales sonnent, tout s'entend de travers. */
const entendu = (vrai: Step[], ...travers: Step[]): Step => si('pouf', vrai, [{ sfx: 'cymbales' }, ...travers]);
const faute: Step[] = [
  { set: 'sans_cornets' }, 'n:faute.couvert', 'c:faute.elle', { talk: 'faute' },
];
const jouer: Step[] = [
  si('girouette & bouilloire & assis', [
    'o:solo.leve', { set: 'soliste' }, { go: 'solo' }, 'n:solo.place', 'n:solo.plafond', { note: 'soliste' },
  ], [
    'o:solo.essai',
    si('!girouette', [{ sfx: 'girouette' }, 'n:solo.girouette']), si('!bouilloire', [{ sfx: 'bouilloire' }, 'n:solo.bouilloire']), si('!assis', [{ sfx: 'genoux' }, 'n:solo.genoux']),
    'o:solo.tout', { note: 'trois_bruits' },
  ]),
];

export const depart: StartSpec = {
  scene: 'tintamarre', items: ['bocal_air', 'pain', 'etiquettes', 'recu', 'ardoise'], flags: ['attendu'],
  script: [{ sfx: 'cymbales' }, 'n:chute.discret', 'o:chute.bonjour', 'f:chute.gateau', 'o:chute.echo', 'f:chute.deux', { note: 'fanfare' }],
};

const clotildeDehors = { rig: 'clotilde', at: [2030, 1350] as [number, number], scale: 0.6, head: 850, mirror: true };

export const scenes: Record<string, SceneSpec> = {
  tintamarre: {
    music: 'fanfare', walk: [240, 1150, 2460, 1405], depth: [0.58, 0.72], enter: { start: [1300, 1330], toit: [2224, 1190], clotilde: [2400, 1190], solo: [1380, 1380] },
    actors: {
      fracasse: { rig: 'fracasse', at: [960, 1385], scale: 0.66, head: 830, when: '!assis', dress: [{ piece: 'pain-cymbales', hide: true, when: '!pouf' }, { piece: 'cymbales', shake: true, when: '!pouf' }] },
      fracasse_assis: { rig: 'fracasse_assis', at: [960, 1385], scale: 0.66, head: 760, when: 'assis', dress: [{ piece: 'pain-cymbales', hide: true, when: '!pouf' }] },
      tintouin: { rig: 'tintouin', at: [1570, 1390], scale: 0.7, head: 470 },
      clotilde: { ...clotildeDehors, when: '!air_rendu' },
    },
    props: [
      { image: 'notes' }, { image: 'girouette', when: '!girouette', shake: '!girouette' }, { image: 'girouette_bloquee', when: 'girouette' },
      { image: 'bouilloire', when: '!bouilloire', shake: '!bouilloire' }, { image: 'bouilloire_posee', when: 'bouilloire' }, { image: 'chaise', when: '!chaise' }, { image: 'porte_ouverte', when: 'porte_ouverte' },
    ],
    labels: [],
    hotspots: [
      { id: 'plafond2', rect: [160, 60, 2250, 380], stand: [1300, 1200], verbs: { look: ['o:plafond2.regard'] }, items: { _: ['o:plafond.objet'] } },
      { id: 'kiosque', rect: [960, 340, 1180, 420], stand: [1400, 1180], verbs: { look: ['o:kiosque.regard'] }, items: { _: ['o:kiosque.objet'] } },
      { id: 'girouette', rect: [320, 300, 340, 290], stand: [480, 1180], verbs: { look: [si('girouette', ['o:girouette.muette'], [{ sfx: 'girouette' }, 'o:girouette.regard'])] }, items: {
        cuillere: ['o:girouette.monter', { sfx: 'girouette' }, { sfx: 'dong' }, { lose: 'cuillere' }, { set: 'girouette' }, 'n:girouette.bloquee'], etiquettes: ['o:girouette.etiquette'], pain: ['o:girouette.pain'], _: ['o:girouette.objet'],
      } },
      { id: 'bouilloire', rect: [170, 830, 370, 360], stand: [560, 1200], when: '!bouilloire', verbs: { look: [{ sfx: 'bouilloire' }, 'o:bouilloire.regard'], take: ['o:bouilloire.retirer', { set: 'bouilloire' }, 'n:bouilloire.soupir'] }, items: { pain: ['o:bouilloire.pain'], _: ['o:bouilloire.objet'] } },
      { id: 'bouilloire_posee', rect: [450, 1000, 240, 170], stand: [560, 1220], when: 'bouilloire', verbs: { look: ['o:bouilloire.calme'] }, items: { _: ['o:bouilloire.objet'] } },
      { id: 'chaise', rect: [1610, 740, 165, 280], stand: [1690, 1180], when: '!chaise', verbs: { look: ['o:chaise.regard'], take: ['o:chaise.prendre', { set: 'chaise' }, { give: 'chaise' }] }, items: { _: ['o:chaise.objet'] } },
      { id: 'pupitres', rect: [1080, 740, 200, 280], stand: [1300, 1190], verbs: { look: ['o:pupitres.regard'] }, items: { _: ['o:pupitres.objet'] } },
      exit('echelle_toit', [2160, 430, 128, 580], [2224, 1190], 'toit', 'o:sortie.toit'),
      {
        id: 'porte_doree', rect: [2340, 770, 165, 245], stand: [2400, 1185],
        verbs: {
          look: ['o:doree.regard', { set: 'main' }, { note: 'main' }],
          use: [si('porte_ouverte', [{ go: 'clotilde' }], [si('air_rendu', [{ anim: 'frappe', actor: 'odilon' }, { sfx: 'dong' }, 'o:doree.frappe'], ['o:doree.dehors'])])],
        },
        items: { bocal: [{ talk: 'echo_tintamarre' }], ardoise: ['o:doree.ardoise'], _: ['o:doree.objet'] },
      },
      {
        id: 'fracasse', rect: [700, 640, 480, 740], stand: [1290, 1395],
        verbs: {
          look: [si('assis', ['o:fracasse.assis'], ['o:fracasse.regard'])],
          talk: [entendu([vary('fracasse', ['f:fracasse.salut'], ['f:fracasse.salut2'], ['f:fracasse.salut3']), { talk: 'fracasse' }], vary('sourd_f', ['o:sourd.clotilde', 'f:sourd.clotilde2'], ['o:sourd.signature', 'f:sourd.signature2'], ['o:sourd.bruit', 'f:sourd.bruit2']))],
        },
        items: {
          pain: ['o:pouf.glisser', { sfx: 'pouf' }, { lose: 'pain' }, { set: 'pouf' }, 'n:pouf.pouf', 'f:pouf.entendre', 'o:pouf.enfin', { note: 'pouf' }],
          ardoise: [entendu(['f:fracasse.ardoise'], 'f:sourd.ardoise')],
          chaise: [entendu([si('partition', ['o:chaise.offrir', { lose: 'chaise' }, { set: 'assis' }, { sfx: 'genoux' }, 'f:chaise.assis'], ['f:chaise.debout'])], 'f:sourd.chaise')],
          partition: ['f:fracasse.partition'], cuillere: ['f:fracasse.cuillere'], bocal_air: ['f:fracasse.bocal'], bocal: ['f:fracasse.bocal'], _: [entendu(['f:fracasse.objet'], 'f:sourd.objet')],
        },
      },
      {
        id: 'tintouin', rect: [1430, 920, 290, 470], stand: [1260, 1400],
        verbs: { look: ['o:tintouin.regard'], talk: [entendu([vary('tintouin', ['t:tintouin.salut'], ['t:tintouin.salut2']), { talk: 'tintouin' }], vary('sourd_t', ['o:sourd.echo', 't:sourd.echo2'], ['o:sourd.moins', 't:sourd.moins2']))] },
        items: { avion: [entendu([{ talk: 'tintouin' }], 't:sourd.avion')], cuillere: ['t:tintouin.cuillere'], ardoise: ['t:tintouin.ardoise'], _: [entendu(['t:tintouin.objet'], 't:sourd.objet_t')] },
      },
      {
        id: 'clotilde', rect: [1890, 530, 270, 810], stand: [1740, 1400], when: '!air_rendu',
        verbs: { look: ['o:clotilde.regard'], talk: [entendu([vary('clotilde', ['c:clotilde.musique'], ['c:clotilde.jouez'], ['c:clotilde.vent'])], vary('sourd_c', ['o:sourd.soeur', 'c:sourd.soeur2'], ['o:sourd.recu', 'c:sourd.recu2']))] },
        items: { ardoise: ['c:clotilde.ardoise'], recu: ['c:clotilde.recu'], bocal_air: ['c:clotilde.bocal'], _: ['c:clotilde.objet'] },
      },
    ],
  },

  // Le même endroit, sans un bruit : le solo d'Odilon. On n'en sort qu'en rendant l'air au bon moment.
  solo: {
    art: 'tintamarre', music: 'silence', walk: [1220, 1330, 1420, 1405], depth: [0.66, 0.72], enter: { tintamarre: [1300, 1390] },
    actors: {
      fracasse_assis: { rig: 'fracasse_assis', at: [960, 1385], scale: 0.66, head: 760 }, tintouin: { rig: 'tintouin', at: [1570, 1390], scale: 0.7, head: 470 }, clotilde: clotildeDehors,
    },
    props: [{ image: 'girouette_bloquee' }, { image: 'bouilloire_posee' }], labels: [],
    hotspots: [
      { id: 'plafond_solo', rect: [160, 60, 2250, 430], stand: [1300, 1390], verbs: { look: ['o:solo.ecouter', { note: 'blanc' }] }, items: { bocal_air: airRendu, _: ['o:solo.objet'] } },
      { id: 'fracasse_solo', rect: [700, 640, 480, 740], stand: [1300, 1390], verbs: { look: ['o:solo.fracasse'], talk: ['f:solo.compte'] }, items: { bocal_air: airRendu, _: ['o:solo.objet'] } },
      { id: 'tintouin_solo', rect: [1430, 920, 290, 470], stand: [1300, 1390], verbs: { look: ['o:solo.tintouin'], talk: ['t:solo.trou'] }, items: { bocal_air: airRendu, _: ['o:solo.objet'] } },
      { id: 'clotilde_solo', rect: [1890, 530, 270, 810], stand: [1300, 1390], verbs: { look: ['o:solo.clotilde'], talk: ['o:solo.chut'] }, items: { bocal_air: airRendu, _: ['o:solo.objet'] } },
    ],
  },

  toit: {
    music: 'toit', walk: [560, 1210, 2100, 1405], depth: [0.62, 0.74], enter: { tintamarre: [640, 1290] }, actors: {},
    props: [{ image: 'avions', when: '!avion' }, { image: 'demi_bas' }, { image: 'demi_haut' }], labels: [],
    hotspots: [
      { id: 'enface2', rect: [0, 60, 1040, 520], stand: [900, 1230], verbs: { look: ['o:enface2.regard'] }, items: { _: ['o:plafond.objet'] } },
      { id: 'demi_haut', rect: [1200, 60, 180, 390], stand: [1290, 1240], verbs: { look: ['o:demi.haut'] }, items: { _: ['o:demi.objet'] } },
      { id: 'demi_bas', rect: [1200, 740, 180, 470], stand: [1290, 1240], verbs: { look: ['o:demi.bas'], use: ['o:demi.monter'] }, items: { _: ['o:demi.objet'] } },
      { id: 'avions', rect: [610, 1220, 460, 200], stand: [1160, 1390], when: '!avion', verbs: { look: ['o:avions.regard'], take: ['o:avions.prendre', { sfx: 'papier' }, { set: 'avion' }, { give: 'avion' }] }, items: { _: ['o:avions.objet'] } },
      { id: 'cheminee', rect: [2160, 830, 250, 350], stand: [2040, 1240], verbs: { look: ['o:cheminee.regard'] }, items: { bocal_air: ['o:cheminee.bocal'], _: ['o:cheminee.objet'] } },
      exit('trappe', [190, 1090, 330, 250], [600, 1300], 'tintamarre', 'o:sortie.trappe'),
    ],
  },

  clotilde: {
    music: 'salon', walk: [320, 1190, 2260, 1405], depth: [0.62, 0.74], enter: { tintamarre: [380, 1230] },
    actors: { clotilde: { rig: 'clotilde', at: [1720, 1390], scale: 0.66, head: 930, mirror: true, dress: [{ piece: 'cornet-loin', hide: true, when: 'sans_cornets' }, { piece: 'cornet-pres', hide: true, when: 'sans_cornets' }] } },
    props: [{ image: 'cornet_envers', when: '!cornet' }, { image: 'cornet_endroit', when: 'cornet' }], labels: [],
    hotspots: [
      { id: 'mur', rect: [40, 40, 1750, 480], stand: [900, 1200], verbs: { look: ['o:mur.regard', { note: 'mur' }] }, items: { _: ['o:mur.objet'] } },
      { id: 'fenetre2', rect: [1860, 60, 500, 560], stand: [1960, 1200], verbs: { look: ['o:fenetre2.regard'] }, items: { _: ['o:fenetre.objet'] } },
      exit('sortie_clotilde', [75, 530, 235, 585], [340, 1200], 'tintamarre', 'o:sortie.tintamarre'),
      { id: 'table', rect: [780, 900, 720, 260], stand: [700, 1260], verbs: { look: ['o:table.regard', { set: 'couverts' }, { note: 'couverts' }] }, items: { _: ['o:table.objet'] } },
      {
        id: 'cornet2', rect: [1970, 620, 300, 480], stand: [2100, 1200],
        verbs: { look: [si('cornet', ['o:cornet2.ecouter'], ['o:cornet2.regard'])], use: [si('cornet', ['o:cornet2.ecouter'], ['o:cornet2.tourner', { set: 'cornet' }, { sfx: 'harpe' }, 'n:cornet2.philomene', 'o:cornet2.elle', { note: 'cornet' }])] },
        items: { bocal: ['o:cornet2.bocal'], _: ['o:cornet2.objet'] },
      },
      { id: 'pages', rect: [2360, 590, 200, 520], stand: [2240, 1220], verbs: { look: ['o:pages.regard', 'o:pages.compte', { set: 'pages' }, { note: 'pages' }], take: ['c:pages.non'] }, items: { etiquettes: ['o:pages.etiquette'], _: ['o:pages.objet'] } },
      {
        id: 'clotilde2', rect: [1570, 520, 300, 860], stand: [1330, 1395],
        verbs: { look: ['o:clotilde2.regard'], talk: [vary('clotilde2', ['c:clotilde2.salut'], ['c:clotilde2.salut2'], ['c:clotilde2.salut3']), { talk: 'clotilde' }] },
        items: { recu: [si('aveu', ['c:signer.pardon', { set: 'condition' }, { note: 'condition' }], ['c:clotilde2.recu'])], bocal: [si('condition', [{ talk: 'echo_clotilde' }], ['c:clotilde2.bocal'])], ardoise: ['c:clotilde2.ardoise'], etiquettes: ['c:clotilde2.etiquettes'], _: ['c:clotilde.objet'] },
      },
    ],
  },
};

export const items: Record<string, ItemSpec> = {
  avion: { look: ['o:avion.regard', { set: 'avion_lu' }, { note: 'avion' }], use: ['o:avion.lancer'] },
  cuillere: { look: ['o:cuillere.regard'], use: ['o:cuillere.taper'] },
  chaise: { look: ['o:chaise.sac'], use: ['o:chaise.essayer'] },
  partition: { look: ['o:partition.regard', { note: 'partition' }], use: [si('in:tintamarre & !soliste', jouer, ['o:partition.ailleurs'])] },
};

export const combos: Record<string, Step[]> = {
  'avion+etiquettes': [si('moities', ['o:combo.lester', { sfx: 'papier' }, { lose: 'avion' }, { give: 'avion_ficelle' }], ['o:combo.avion_etiquette'])],
  'avion+_': ['o:combo.papier'], 'cuillere+_': ['o:combo.cuillere'], 'chaise+_': ['o:combo.chaise'], 'partition+_': ['o:combo.papier'],
};

export const dialogues: Record<string, Dialogue> = {
  fracasse: {
    with: 'fracasse',
    choices: [
      { id: 'clotilde', when: '!air_rendu', steps: ['o:fracasse.q_clotilde', 'f:fracasse.r_clotilde', { note: 'jouer' }] },
      { id: 'place', when: '!partition', steps: ['o:fracasse.q_place', 'f:fracasse.r_place', { talk: 'instrument' }] },
      { id: 'silence', when: 'partition & !soliste', steps: ['o:fracasse.q_silence', 'f:fracasse.r_silence', { sfx: 'genoux' }, 'n:fracasse.genoux'] },
      { id: 'trente', steps: ['o:fracasse.q_trente', 'f:fracasse.r_trente'] },
      { id: 'moustache', steps: ['o:fracasse.q_moustache', 'f:fracasse.r_moustache'] },
      { id: 'main', when: 'main & !porte_ouverte', steps: ['o:fracasse.q_main', 'f:fracasse.r_main', { note: 'applaudir' }] },
    ],
  },
  instrument: {
    with: 'fracasse',
    choices: [
      { id: 'soliste', lie: 'soliste', steps: bluff('o:instrument.faux', 'f:instrument.encore', { lie: 'soliste' }) },
      { id: 'rien', steps: ['o:instrument.rien', 'f:instrument.dehors'] },
      { id: 'modeste', steps: ['o:instrument.modeste', 'f:instrument.modeste2', { sfx: 'papier' }, { set: 'partition' }, { give: 'partition' }, 'f:instrument.partition', 'o:instrument.erreur', { sfx: 'genoux' }, 'f:instrument.trente', { note: 'partition' }, { talk: null }] },
    ],
  },
  tintouin: {
    with: 'tintouin',
    choices: [
      {
        id: 'mirette', when: 'avion_lu & !reglement',
        steps: ['o:tintouin.q_mirette', 't:tintouin.r_mirette', 'o:tintouin.elle', 't:tintouin.elle2', { set: 'reglement' }, { give: 'cuillere' }, 't:tintouin.cuillere_don', 't:tintouin.reglement', { note: 'reglement' }],
      },
      { id: 'avions', when: '!avion_lu', steps: ['o:tintouin.q_avions', 't:tintouin.r_avions'] },
      { id: 'metier', steps: ['o:tintouin.q_metier', 't:tintouin.r_metier'] },
      { id: 'neige', steps: ['o:tintouin.q_neige', 't:tintouin.r_neige'] },
      { id: 'clotilde', steps: ['o:tintouin.q_clotilde', 't:tintouin.r_clotilde'] },
      { id: 'main', when: 'main & !porte_ouverte', steps: ['o:tintouin.q_main', 't:tintouin.r_main'] },
    ],
  },
  echo_tintamarre: {
    with: 'fracasse', grid: 'echo',
    choices: [
      ...phrase('echo_tintamarre', 'applaudir', ['f:applaudir.dire', { sfx: 'cymbales' }], [
        'g:applaudir.foule', { sfx: 'cymbales' }, 'n:applaudir.porte', { sfx: 'porte' }, { set: 'porte_ouverte' }, 'o:applaudir.contraire', { note: 'porte_ouverte' }, { talk: null },
      ], 'main & !porte_ouverte'),
      ...essais('echo_tintamarre'),
    ],
  },
  echo_clotilde: {
    with: 'clotilde', grid: 'echo',
    choices: [
      ...phrase('echo_clotilde', 'pardon', ['c:pardon.qui', 'o:pardon.qui2'], faute, 'condition'),
      ...essais('echo_clotilde'),
    ],
  },
  clotilde: {
    with: 'clotilde',
    choices: [
      { id: 'pardon', lie: 'pardon', when: 'condition', steps: bluff('o:pardon.faux', 'c:pardon.comment', { lie: 'pardon' }) },
      { id: 'commencer', when: 'condition', steps: ['o:clotilde2.q_commencer', 'c:clotilde2.r_commencer'] },
      { id: 'signer', when: 'aveu & !condition', steps: ['o:clotilde2.q_signer', 'c:signer.pardon', { set: 'condition' }, { note: 'condition' }] },
      { id: 'soeur', when: 'cornet & pages & !aveu', steps: ['o:clotilde2.q_soeur', 'c:clotilde2.r_soeur', { set: 'aveu' }, { note: 'aveu' }] },
      { id: 'couverts', when: 'couverts', steps: ['o:clotilde2.q_couverts', 'c:clotilde2.r_couverts'] },
      { id: 'cornets', steps: ['o:clotilde2.q_cornets', 'c:clotilde2.r_cornets'] },
      { id: 'echo', steps: ['o:clotilde2.q_echo', 'c:clotilde2.r_echo'] },
    ],
  },
  faute: {
    with: 'clotilde', stay: true,
    choices: [{
      id: 'non',
      steps: [
        'o:faute.non', 'c:faute.vous', 'o:faute.coupee', 'o:faute.mauvais', { lie: 'pardon' }, 'n:faute.range', { sfx: 'verre' }, 'n:faute.file', { lose: 'bocal' }, { give: 'bocal_vide' }, 'c:faute.honte', { sfx: 'cymbales' }, { dark: true }, { sfx: 'porte' }, 'n:faute.lunes', 'o:faute.bonjour', 'n:faute.rien',
        { dark: false }, { act: 'acte3' },
      ],
    }],
  },
};
