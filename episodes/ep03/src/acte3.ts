/**
 * Acte 3 : entre les deux. Nouer l'échelle, finir les phrases du souffleur, demander pardon à l'écho.
 * Puis recoller la dispute, faire venir les deux sœurs, et se taire.
 */
import type { Choice, Dialogue, ItemSpec, SceneSpec, StartSpec, Step } from '@odilon/engine/core';
import { bluff, exit, si, vary } from './outils.ts';

export const depart: StartSpec = {
  scene: 'toit3', items: ['bocal_vide', 'partition', 'etiquettes', 'recu'], flags: ['attendu', 'soliste'], lies: ['pardon'],
  script: ['n:loin.toit', 'o:loin.metre', 't:loin.vide', 'm:loin.pareil', { note: 'loin' }],
};

const lancer: Step[] = [
  'o:lancer.vol', { sfx: 'papier' }, 'n:lancer.croise', { lose: 'avion_ficelle' }, { set: 'echelle' }, 'n:lancer.noue', 'm:lancer.mirette', 't:lancer.tintouin', { note: 'echelle' },
];
const venues = 'sonne & silence';
const chanter: Step[] = [
  'n:cri.pose', { set: 'crie' }, { sfx: 'cri' }, 'v:cri.jamais', { sfx: 'echo' }, 'e:cri.jamais2', { set: 'sans_cornets' }, 'n:cri.cornets', 'c:cri.elle', 'o:cri.avant', 'o:cri.oui', { set: 'pardon' },
  { sfx: 'cri' }, 'c:cri.manque', { sfx: 'echo' }, 'e:cri.manque2', 'v:cri.expres', 'c:cri.aussi', 'v:cri.tard', 'c:cri.tot', 'a:cri.sivous', 'n:cri.attendent', { sfx: 'harpe' }, 'n:cri.note', { talk: null }, { note: 'pardon' },
];
const epilogue: Step[] = [
  'o:signer.une', { sfx: 'craie' }, 'n:signer.contre', 'n:signer.ut', 'v:signer.affreux', 'c:signer.lisible', { set: 'signe' }, { dark: true },
  'n:fin.recu', 'n:fin.placide', 'n:fin.fracasse', 'n:fin.enfants', 'n:fin.amorce', { sfx: 'pneumatique' }, 'q:fin.billet', 'q:fin.pied', { lose: 'bocal' }, { go: 'quai_nuit' }, { dark: false }, 'n:fin.quai', 'o:fin.vide', 'j:fin.pasmoi', 'o:fin.pardon', 'n:fin.attend', { sfx: 'corne' }, 'n:fin.train',
  { end: true },
];

/** Énigme 22 : quatre débuts, quatre fins. Deux phrases sont vraies ; les autres sont dites avec le plus grand sérieux. */
export const DEBUTS = ['dit', 'croire', 'public', 'entracte'];
export const FINS = ['voir', 'soupe', 'mieux', 'tenor'];
const VRAIES: Record<string, string> = { dit_voir: 'colle1', croire_mieux: 'colle2' };
const colle = (id: string, autre: string): Step[] => [
  `a:recoller.${id}`, { set: VRAIES[id]! }, `n:recoller.${id}2`,
  si(autre, ['o:recoller.contraire', 'a:recoller.seulement', 'o:recoller.demande', { set: 'recolle' }, { note: 'recolle' }, { talk: null }], ['o:recoller.encore']),
];
const recoller: Choice[] = DEBUTS.flatMap((d) => FINS.map((f): Choice => {
  const id = `${d}_${f}`;
  // Une moitié déjà bien collée ne se propose plus.
  const libre = [['dit', 'voir', 'colle1'], ['croire', 'mieux', 'colle2']].filter(([a, b]) => d === a || f === b).map(([, , k]) => `!${k}`).join(' & ');
  return {
    id, pick: [d, f], ...(libre ? { when: libre } : {}),
    steps: id === 'dit_voir' ? colle(id, 'colle2') : id === 'croire_mieux' ? colle(id, 'colle1') : [`a:choix.recoller.${d}`, { sfx: 'echo' }, `e:choix.recoller.${f}`, `o:recoller.${id}`],
  };
}));
/** « Se taire », trois fois : la réponse change de numéro, pas de texte. */
const taire = (n: number, steps: Step[]): Choice => ({ id: `taire${n}`, quiet: true, when: [n > 1 ? `tu${n - 1}` : '', n < 3 ? `!tu${n}` : ''].filter(Boolean).join(' & '), steps });

export const scenes: Record<string, SceneSpec> = {
  toit3: {
    art: 'toit', music: 'toit', walk: [560, 1210, 2100, 1405], depth: [0.62, 0.74], enter: { start: [1000, 1380], tintamarre3: [640, 1290], milieu: [1290, 1260] },
    actors: {
      mirette: { rig: 'mirette', at: [1800, 80], scale: 0.66, head: 450, mirror: true, upside: true },
      tintouin: { rig: 'tintouin', at: [1680, 1390], scale: 0.7, head: 470, mirror: true },
    },
    props: [{ image: 'avions', when: '!avion' }, { image: 'demi_bas' }, { image: 'demi_haut' }, { image: 'echelle_nouee', when: 'echelle' }], labels: [],
    hotspots: [
      { id: 'vide', rect: [900, 480, 780, 270], stand: [1290, 1240], when: '!echelle', verbs: { look: ['o:vide.regard', { note: 'croise' }] }, items: { avion: ['o:lancer.leger'], avion_ficelle: lancer, etiquettes: ['o:vide.etiquettes'], _: ['o:vide.objet'] } },
      { id: 'demi_haut', rect: [1200, 60, 180, 390], stand: [1290, 1240], when: '!echelle', verbs: { look: ['o:demi.haut'] }, items: { avion_ficelle: lancer, avion: ['o:lancer.leger'], _: ['o:demi.objet'] } },
      { id: 'demi_bas', rect: [1200, 760, 180, 450], stand: [1290, 1240], when: '!echelle', verbs: { look: ['o:demi.bas'], use: ['o:demi.court'] }, items: { avion_ficelle: ['o:demi.attacher'], _: ['o:demi.objet'] } },
      exit('monter', [1190, 60, 200, 1150], [1290, 1230], 'milieu', 'o:monter.regard', 'echelle'),
      { id: 'avions', rect: [610, 1220, 460, 200], stand: [1160, 1390], when: '!avion', verbs: { look: ['o:avions.regard'], take: ['o:avions.reprendre', { sfx: 'papier' }, { set: 'avion' }, { give: 'avion' }] }, items: { _: ['o:avions.objet'] } },
      { id: 'cheminee', rect: [2160, 830, 250, 350], stand: [2040, 1240], verbs: { look: ['o:cheminee.regard'] }, items: { bocal_vide: ['o:cheminee.bocal_vide'], _: ['o:cheminee.objet'] } },
      exit('trappe', [190, 1090, 330, 250], [600, 1300], 'tintamarre3', 'o:sortie.trappe'),
      {
        id: 'mirette3', rect: [1660, 60, 280, 430], stand: [2010, 1260],
        verbs: { look: ['o:mirette3.regard'], talk: [vary('mirette3', ['m:mirette3.salut'], ['m:mirette3.salut2']), { talk: 'mirette3' }] },
        items: { avion_ficelle: lancer, avion: ['o:lancer.leger'], bocal_vide: ['m:mirette3.bocal'], _: ['m:mirette3.objet'] },
      },
      {
        id: 'tintouin3', rect: [1540, 920, 280, 470], stand: [1400, 1395],
        verbs: { look: ['o:tintouin.regard'], talk: [vary('tintouin3', ['t:tintouin3.salut'], ['t:tintouin3.salut2']), { talk: 'tintouin3' }] },
        items: { avion_ficelle: lancer, avion: ['t:tintouin3.avion'], bocal_vide: ['t:tintouin3.bocal'], _: ['t:tintouin.objet'] },
      },
    ],
  },

  tintamarre3: {
    art: 'tintamarre', music: 'fanfare', walk: [240, 1150, 2460, 1405], depth: [0.58, 0.72], enter: { toit3: [2224, 1190] },
    actors: {
      fracasse: { rig: 'fracasse_assis', at: [960, 1385], scale: 0.66, head: 760 },
      clotilde: { rig: 'clotilde', at: [1900, 1370], scale: 0.62, head: 870, mirror: true, when: '!sonne' },
    },
    props: [{ image: 'notes', when: '!silence' }, { image: 'girouette_bloquee' }, { image: 'bouilloire_posee' }], labels: [],
    hotspots: [
      { id: 'plafond2', rect: [160, 60, 2250, 380], stand: [1300, 1200], verbs: { look: ['o:plafond2.loin'] }, items: { _: ['o:plafond.objet'] } },
      { id: 'kiosque', rect: [960, 340, 1180, 420], stand: [1400, 1180], verbs: { look: [si('silence', ['o:kiosque.silence'], ['o:kiosque.regard'])] }, items: { _: ['o:kiosque.objet'] } },
      { id: 'porte_doree3', rect: [2340, 770, 165, 245], stand: [2400, 1185], verbs: { look: ['o:doree.fermee'], use: ['o:doree.fermee'] }, items: { _: ['o:doree.objet'] } },
      exit('echelle_toit', [2160, 430, 128, 580], [2224, 1190], 'toit3', 'o:sortie.toit'),
      {
        id: 'fracasse3', rect: [700, 640, 480, 740], stand: [1290, 1395],
        verbs: { look: ['o:fracasse.assis'], talk: [vary('fracasse3', ['f:fracasse3.salut'], ['f:fracasse3.salut2']), { talk: 'fracasse3' }] },
        items: {
          partition: [si('cond_p', [
            'o:fracasse3.donner', 'f:fracasse3.seul', 'o:fracasse3.genoux', 'f:fracasse3.leve', { lose: 'partition' }, { set: 'silence' }, 'n:fracasse3.solo', 't:fracasse3.fort', 'n:fracasse3.enface', { note: 'silence' },
          ], ['f:fracasse3.garder'])],
          bocal_vide: ['f:fracasse3.bocal'], _: ['f:fracasse.objet'],
        },
      },
      {
        id: 'clotilde3', rect: [1760, 520, 280, 840], stand: [1540, 1400], when: '!sonne',
        verbs: { look: ['o:clotilde3.regard'], talk: [vary('clotilde3', ['c:clotilde3.salut'], ['c:clotilde3.salut2']), { talk: 'clotilde3' }] },
        items: { recu: ['c:clotilde3.recu'], bocal_vide: ['c:clotilde3.bocal'], bocal: ['c:clotilde3.bocal2'], _: ['c:clotilde.objet'] },
      },
    ],
  },

  milieu: {
    music: 'milieu', walk: [560, 1330, 2300, 1420], depth: [0.62, 0.68], enter: { toit3: [640, 1370], place3: [640, 1370] },
    actors: {
      amorce: {
        rig: 'amorce', at: [1370, 1425], scale: 0.7, head: 430, shadow: 0,
        dress: [
          { piece: 'yeux', hide: true, when: '!fini3' }, { piece: 'yeux-toiles', hide: true, when: 'fini1' }, { piece: 'yeux-salle', hide: true, when: '!fini1 | fini2' }, { piece: 'yeux-brochure', hide: true, when: '!fini2 | fini3' },
        ],
      },
      echo: { rig: 'echo', at: [2300, 760], scale: 0.6, head: 130, shadow: 0, mirror: true, when: 'trouve & !pardonne' },
      philomene: { rig: 'philomene', at: [860, 1395], scale: 0.6, head: 720, when: `${venues} & !crie` },
      philomene_crie: { rig: 'philomene_crie', at: [860, 1395], scale: 0.6, head: 720, when: `${venues} & crie` },
      clotilde: { rig: 'clotilde', at: [1330, 100], scale: 0.62, head: 640, mirror: true, upside: true, when: venues, dress: [{ piece: 'cornet-loin', hide: true, when: 'sans_cornets' }, { piece: 'cornet-pres', hide: true, when: 'sans_cornets' }] },
    },
    props: [{ image: 'bocal_scene', when: 'pardonne' }],
    labels: [{ key: 'panneau.duo', at: [1908, 792], size: 38, width: 270 }, { key: 'panneau.duo2', at: [1908, 838], size: 28, width: 250, color: '#a8322f' }],
    hotspots: [
      { id: 'salle', rect: [560, 200, 1300, 560], stand: [1100, 1390], verbs: { look: [si('trouve', ['o:salle.regard2'], ['o:salle.regard'])], talk: [si('trouve', ['o:salle.regard2'], ['n:salle.appeler', { talk: 'appel' }])] }, items: { bocal_vide: [si('trouve', ['o:salle.regard2'], [{ talk: 'appel' }])], _: ['o:salle.objet'] } },
      { id: 'affiche', rect: [1725, 745, 350, 430], stand: [1700, 1390], verbs: { look: ['o:affiche.regard', { note: 'affiche' }] }, items: { etiquettes: ['o:affiche.etiquette'], _: ['o:affiche.objet'] } },
      exit('vers_place', [340, 100, 160, 560], [560, 1360], 'place3', 'o:vers_place.regard'),
      exit('vers_toit', [340, 670, 160, 660], [560, 1360], 'toit3', 'o:vers_toit.regard'),
      { id: 'rideau', rect: [2130, 480, 400, 560], stand: [2080, 1390], when: '!trouve | pardonne', verbs: { look: [si('pardonne', ['o:rideau.vide'], ['o:rideau.regard'])] }, items: { bocal_vide: ['o:rideau.bocal'], _: ['o:rideau.objet'] } },
      {
        id: 'echo', rect: [2130, 560, 340, 320], stand: [2020, 1390], when: 'trouve & !pardonne',
        verbs: { look: ['o:echo3.regard'], talk: ['n:echo3.cache', { talk: 'excuse' }] }, items: { bocal_vide: ['o:echo3.bocal', 'n:echo3.cache2'], _: ['n:echo3.cache2'] },
      },
      {
        id: 'amorce', rect: [1160, 1060, 420, 330], stand: [1720, 1400],
        verbs: {
          look: [si('!fini1', ['n:amorce.toiles'], [si('!fini2', ['n:amorce.salle'], [si('!fini3', ['n:amorce.brochure'], ['o:amorce.regard'])])])],
          talk: [
            si(`${venues} & !pardon`, ['a:soeurs.onpeut', { sfx: 'echo' }, 'n:soeurs.phrases', 'n:soeurs.bouge', { talk: 'soeurs' }], [
              si('!fini1', ['a:amorce.un', 'n:amorce.toiles', { talk: 'amorce1' }], [si('!fini2', ['a:amorce.deux', 'n:amorce.salle', { talk: 'amorce2' }], [si('!fini3', ['a:amorce.trois', 'n:amorce.brochure', { talk: 'amorce3' }], [
                si('pardonne & !recolle', ['a:recoller.brochure', 'o:recoller.dispute', { talk: 'recoller' }], [vary('amorce', ['a:amorce.fini'], ['a:amorce.fini2'])]),
              ])])]),
            ]),
          ],
        },
        items: { bocal: [si('!recolle', ['a:recoller.brochure', { talk: 'recoller' }], ['a:amorce.bocal'])], bocal_vide: ['a:amorce.vide'], etiquettes: ['a:amorce.etiquettes'], recu: ['a:amorce.recu'], _: ['a:amorce.objet'] },
      },
      {
        id: 'philomene4', rect: [640, 700, 420, 640], stand: [1720, 1400], when: venues,
        verbs: { look: [si('pardon', ['o:soeurs.chantent'], ['o:soeurs.regard'])], talk: [si('pardon', ['v:signer.quoi'], ['n:soeurs.bouge', { talk: 'soeurs' }])] },
        items: { recu: [si('pardon', ['v:signer.moi', 'c:signer.moiaussi', { talk: 'signer' }], ['n:soeurs.recu'])], _: ['n:soeurs.recu'] },
      },
      {
        id: 'clotilde4', rect: [1190, 60, 290, 700], stand: [1720, 1400], when: venues,
        verbs: { look: [si('pardon', ['o:soeurs.chantent'], ['o:soeurs.regard'])], talk: [si('pardon', ['c:signer.quoi2'], ['n:soeurs.bouge', { talk: 'soeurs' }])] },
        items: { recu: [si('pardon', ['c:signer.moi2', 'v:signer.moiaussi2', { talk: 'signer' }], ['n:soeurs.recu'])], _: ['n:soeurs.recu'] },
      },
    ],
  },

  place3: {
    art: 'place', music: 'silence', walk: [180, 1140, 2440, 1405], depth: [0.56, 0.72], enter: { milieu: [960, 1250] },
    actors: {
      placide: { rig: 'placide', at: [1400, 1370], scale: 0.7, head: 440 },
      philomene: { rig: 'philomene', at: [2040, 1370], scale: 0.6, head: 720, mirror: true, when: '!silence' },
    },
    props: [{ image: 'boites' }, { image: 'cloche_nue', when: 'sonne' }, { image: 'tricot_sol', when: 'sonne' }],
    labels: [
      { key: 'panneau.quai', at: [764, 740], size: 40, width: 150 }, { key: 'panneau.milieu', at: [786, 840], size: 34, width: 168 }, { key: 'panneau.amendes', at: [986, 682], size: 34, width: 146, angle: -1, color: '#f6ecd2' },
      { key: 'panneau.registre', at: [1762, 626], size: 44, width: 300, angle: -1 }, { key: 'panneau.personne', at: [2190, 870], size: 34, width: 200, angle: -2, hand: true, color: '#f4f0e2' },
    ],
    hotspots: [
      { id: 'plafond', rect: [200, 60, 1840, 370], stand: [1200, 1200], verbs: { look: ['o:plafond.loin'] }, items: { _: ['o:plafond.objet'] } },
      exit('vers_milieu', [655, 695, 255, 190], [830, 1180], 'milieu', 'o:sortie.milieu'),
      { id: 'cloche', rect: [1140, 560, 260, 280], stand: [1270, 1180], verbs: { look: [si('sonne', ['o:cloche.nue'], ['o:cloche.regard'])], use: [si('sonne', ['o:cloche.nue'], ['o:cloche.non'])] }, items: { _: ['o:cloche.objet'] } },
      { id: 'registre3', rect: [1590, 550, 345, 540], stand: [1560, 1190], verbs: { look: ['o:registre.apres'] }, items: { _: ['o:registre.objet'] } },
      { id: 'porte3', rect: [2320, 790, 165, 230], stand: [2380, 1160], verbs: { look: ['o:porte.fermee'], use: ['o:porte.fermee'] }, items: { _: ['o:porte.objet'] } },
      {
        id: 'placide4', rect: [1230, 930, 340, 440], stand: [1080, 1390],
        verbs: { look: ['o:placide4.regard'], talk: [si('sonne', ['l:placide4.apres'], [vary('placide4', ['l:placide4.salut'], ['l:placide4.salut2']), { talk: 'placide4' }])] },
        items: { bocal: ['l:placide4.bocal'], recu: ['l:placide.recu'], _: ['l:placide.objet'] },
      },
      {
        id: 'philomene3', rect: [1820, 680, 420, 690], stand: [1680, 1400], when: '!silence',
        verbs: { look: ['o:philomene3.regard'], talk: [{ sfx: 'craie' }, vary('philomene3', ['p:philomene3.salut'], ['p:philomene3.salut2']), { talk: 'philomene3' }] },
        items: { recu: ['p:philomene.recu'], bocal_vide: ['p:philomene3.bocal'], bocal: ['p:philomene3.bocal'], _: ['p:philomene.objet'] },
      },
    ],
  },

  quai_nuit: {
    music: 'nuit', walk: [600, 1230, 1300, 1320], depth: [0.62, 0.68], enter: { milieu: [1060, 1290] }, actors: { bocal: { rig: 'echo', at: [1420, 1290], scale: 0.01, head: 330, shadow: 0 } },
    props: [{ image: 'bocal_quai' }], labels: [{ key: 'panneau.train', at: [2002, 566], size: 62, width: 520, angle: -1, color: '#f6ecd2' }], hotspots: [],
  },
};

export const items: Record<string, ItemSpec> = {
  bocal_vide: { look: ['o:bocal_vide.regard'], use: [si('in:milieu & !trouve', [{ talk: 'appel' }], ['o:bocal_vide.appeler'])] },
  avion_ficelle: { look: ['o:avion.ficelle'], use: [si('in:toit3', lancer, ['o:lancer.ici'])] },
};

export const combos: Record<string, Step[]> = {
  'bocal_vide+etiquettes': ['o:combo.vide_etiquette'],
  'bocal_vide+_': ['o:combo.vide'], 'avion_ficelle+_': ['o:combo.papier'],
};

/** Les trois débuts d'Amorce : la bonne fin est celle que ses yeux montrent. */
const finir = (n: 1 | 2 | 3, bonne: string, suite: Step[], fausses: string[]): Dialogue => ({
  with: 'amorce',
  choices: [...fausses.slice(0, 1), bonne, ...fausses.slice(1)].map((id) => ({
    id, steps: id === bonne ? [`o:choix.amorce${n}.${id}`, { set: `fini${n}` }, ...suite] : [`o:choix.amorce${n}.${id}`, `n:amorce.non_${id}`],
  })),
});

export const dialogues: Record<string, Dialogue> = {
  mirette3: {
    with: 'mirette',
    choices: [
      { id: 'echelle', when: '!echelle', steps: ['o:mirette3.q_echelle', 'm:mirette3.r_echelle', { set: 'moitie_h' }, si('moitie_b', [{ set: 'moities' }, 'o:mirette3.deux', { note: 'moities' }])] },
      { id: 'tintouin', steps: ['o:mirette3.q_tintouin', 'm:mirette3.r_tintouin'] },
      { id: 'echo', when: '!trouve', steps: ['o:mirette3.q_echo', 'm:mirette3.r_echo'] },
    ],
  },
  tintouin3: {
    with: 'tintouin',
    choices: [
      { id: 'echelle', when: '!echelle', steps: ['o:tintouin3.q_echelle', 't:tintouin3.r_echelle', { set: 'moitie_b' }, si('moitie_h', [{ set: 'moities' }, 'o:mirette3.deux', { note: 'moities' }])] },
      { id: 'milieu', steps: ['o:tintouin3.q_milieu', 't:tintouin3.r_milieu'] },
      { id: 'mirette', steps: ['o:tintouin3.q_mirette', 't:tintouin3.r_mirette'] },
    ],
  },
  amorce1: finir(1, 'poussiere', ['a:amorce.ravi', 'a:amorce.deux', 'n:amorce.salle', { talk: 'amorce2' }], ['inquieter', 'faim']),
  amorce2: finir(2, 'finisse', ['n:amorce.mouchoir', 'o:amorce.echo', 'a:amorce.trois', 'n:amorce.brochure', { talk: 'amorce3' }], ['applaudis', 'dors']),
  amorce3: finir(3, 'finie', ['a:amorce.voila', 'o:amorce.tenter', { note: 'resiste' }, { talk: null }], ['fromage', 'courant']),
  appel: {
    with: 'sacoche',
    choices: [
      { id: 'bonjour', steps: ['o:appel.bonjour', 'n:appel.rien'] },
      { id: 'sors', steps: ['o:appel.sors', 'n:appel.rien2'] },
      { id: 'la', when: 'fini3', steps: ['o:appel.la', { set: 'trouve' }, { sfx: 'echo' }, 'e:appel.la2', 'n:appel.surpris', 'o:appel.vu', { note: 'trouve' }, { talk: null }] },
    ],
  },
  excuse: {
    with: 'echo',
    choices: [
      { id: 'longue', steps: ['o:excuse.longue', { sfx: 'echo' }, 'e:excuse.longue2'] },
      { id: 'raisons', steps: ['o:excuse.raisons', { sfx: 'echo' }, 'e:excuse.raisons2', 'o:excuse.beau'] },
      { id: 'faute', lie: 'faute', steps: bluff('o:excuse.faute', { sfx: 'echo' }, 'e:excuse.faute2') },
      {
        id: 'pardon',
        steps: ['o:excuse.pardon', { sfx: 'echo' }, 'e:excuse.pardon2', 'n:excuse.entier', { set: 'pardonne' }, { lose: 'bocal_vide' }, { give: 'bocal' }, 'n:excuse.rentre', 'o:excuse.couvercle', { note: 'pardonne' }, { talk: null }],
      },
    ],
  },
  recoller: { with: 'amorce', grid: 'paires', choices: recoller },
  fracasse3: {
    with: 'fracasse',
    choices: [
      { id: 'taire', when: 'cond_p & !silence', steps: ['o:fracasse3.q_taire', 'f:fracasse3.r_taire', { note: 'partition2' }] },
      { id: 'milieu', steps: ['o:fracasse3.q_milieu', 'f:fracasse3.r_milieu'] },
      { id: 'genoux', steps: ['o:fracasse3.q_genoux', 'f:fracasse3.r_genoux'] },
    ],
  },
  clotilde3: {
    with: 'clotilde',
    choices: [
      { id: 'venir', when: 'recolle', steps: ['o:clotilde3.q_venir', 'c:clotilde3.r_venir', 'c:clotilde3.r_venir2', { set: 'cond_c' }, { note: 'cond_c' }] },
      { id: 'desole', steps: ['o:clotilde3.q_desole', 'c:clotilde3.r_desole'] },
      { id: 'dispute', steps: ['o:clotilde3.q_dispute', 'c:clotilde3.r_dispute', { note: 'dispute' }] },
    ],
  },
  philomene3: {
    with: 'philomene',
    choices: [
      { id: 'venir', when: 'recolle', steps: ['o:philomene3.q_venir', 'p:philomene3.r_venir', 'p:philomene3.r_venir2', { set: 'cond_p' }, { note: 'cond_p' }] },
      { id: 'cri', steps: ['o:philomene3.q_cri', 'p:philomene3.r_cri'] },
      { id: 'dispute', steps: ['o:philomene3.q_dispute', 'p:philomene3.r_dispute'] },
    ],
  },
  placide4: {
    with: 'placide',
    choices: [
      { id: 'bruit', when: 'cond_c & !bruit', steps: ['o:placide4.q_bruit', 'l:placide4.r_bruit', { set: 'bruit' }] },
      { id: 'petit', when: 'bruit', steps: ['o:placide4.q_petit', 'l:placide4.r_petit'] },
      {
        id: 'prix', when: 'bruit',
        steps: ['o:placide4.q_prix', 'l:placide4.r_prix', 'n:placide4.tricot', { sfx: 'cloche' }, { set: 'sonne' }, 'l:placide4.fait', 'n:placide4.enface', { note: 'sonne' }, { talk: null }],
      },
      { id: 'amende', steps: ['o:placide4.q_amende', 'l:placide4.r_amende'] },
      { id: 'boite', steps: ['o:placide2.q_boite', 'l:placide4.r_boite'] },
    ],
  },
  soeurs: {
    with: 'philomene', stay: true,
    choices: [
      { id: 'embrasser', when: '!tu1', steps: ['o:soeurs.embrasser', 'n:soeurs.recule'] },
      { id: 'commencer', when: '!tu1', steps: ['o:soeurs.commencer', 'p:soeurs.elle', 'c:soeurs.elle2'] },
      taire(1, ['n:taire.un', { set: 'tu1' }, 'n:taire.un2']),
      { id: 'note', when: 'tu1 & !tu2', steps: ['o:soeurs.note', 'n:soeurs.lune'] },
      { id: 'raison', when: 'tu1 & !tu2', steps: ['o:soeurs.raison', 'c:soeurs.raison2'] },
      taire(2, ['n:taire.deux', { set: 'tu2' }, 'n:taire.deux2']),
      { id: 'pardon', lie: 'pardon', when: 'tu2', steps: bluff('o:pardon.faux2', 'n:soeurs.presque') },
      { id: 'train', when: 'tu2', steps: ['o:soeurs.train', 'a:soeurs.train2'] },
      taire(3, ['n:taire.trois', ...chanter]),
    ],
  },
  signer: {
    with: 'philomene',
    choices: [
      { id: 'choisir', steps: ['o:signer.choisir', 'v:signer.moi', 'c:signer.moiaussi'] },
      { id: 'deux', steps: ['o:signer.deux', 'n:signer.uneligne'] },
      { id: 'moitie', when: 'recu_lu', steps: epilogue },
    ],
  },
};
