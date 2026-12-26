/**
 * Acte 3 : encore temps. Remettre un caillou dans une chaussure, un fils à table, et trois Odilon dans un seul manteau.
 * Il en manquera un.
 */
import type { Dialogue, ItemSpec, SceneSpec, StartSpec, Step } from '@odilon/engine/core';
import { bluff, borne, bouches, celerine, destinataires, envoi, exit, frere, honore, lesDeux, panneaux, retour, selon, si, vary, vigile, voyageurs } from './outils.ts';

export const depart: StartSpec = {
  scene: 'bureau3', hero: 'poli', items: [], flags: ['a3', 'elle'], lies: ['presse', 'scrupule'],
  others: { presse: { scene: 'bureau3', from: 'presse', items: ['mot'] }, menteur: { scene: 'tour3', items: ['lestee'] } },
  script: ['n:encore.bureau', 'g:encore.neuf_ans', 'p:encore.asseyez', 'g:encore.pas_pied', { note: 'pied' }],
};

/** Quand l'ombre et l'heure sont réglées, Gaspard descend dîner. */
const seMetEnRoute: Step[] = ['g:vient.pied', { set: 'vient' }, { note: 'vient' }, si('at:poli/apresvous3', [{ move: 'poli', to: 'soir' }]), { news: 'poli' }];
/** Tout le monde est à table : il ne reste qu'à se recomposer. */
const diner: Step[] = [{ set: 'dinent' }, 'n:table.assis', 'k:table.contretemps', 'n:table.partis', { move: 'presse', to: 'recomposition' }, { go: 'recomposition' }, 'n:recomposition.salle', 'c:recomposition.bienvenue', { note: 'recomposer' }];
const porteCoincee: Step[] = ['h:arrive.tout_de_suite', 'g:arrive.oui', 'h:arrive.croire', { set: 'cherche' }];
const suite: Step[] = [
  { talk: null }, 'n:adeux.respire', { set: 'vote' }, 'c:adeux.tout_y_est', 'n:adeux.rien', { lie: 'complet' },
  si('is:poli', [{ cast: { poli: { scene: 'recomposition', from: 'vote', items: [] }, presse: { scene: 'recomposition', from: 'presse', items: [] } }, as: 'poli' }], [{ cast: { poli: { scene: 'recomposition', items: [] }, presse: { scene: 'recomposition', from: 'presse', items: [] } }, as: 'presse' }]),
  { music: 'a_deux' }, 'n:adeux.portrait', { note: 'deux' },
];

/** L'épilogue : on ne joue plus, on regarde. */
const fin: Step[] = [
  { talk: null }, { sfx: 'cabine' }, { dark: true }, 'n:fin.manteau', { set: 'fini' }, { cast: {} }, { go: 'colombe4' }, { dark: false }, 'n:epilogue.colombe', { go: 'tour4' }, 'n:epilogue.illico', { go: 'soir' }, 'n:epilogue.honore',
  { go: 'daredare3' }, 'n:epilogue.celerine', { go: 'reste' }, 'n:epilogue.balthazar', { go: 'tour4' }, 'n:epilogue.recu', 'n:epilogue.large', { sfx: 'papier' }, 'n:epilogue.poche', 'n:epilogue.mot',
  { sfx: 'pneumatique' }, 'n:epilogue.tube', 'q:epilogue.rentrez', 'n:epilogue.note', 'q:epilogue.drole', { mood: 'mensonge' }, 'o:epilogue.complet', { mood: 'poli' }, 'n:epilogue.manche', 'o:epilogue.rentre', { end: true },
];

export const scenes: Record<string, SceneSpec> = {
  bureau3: {
    art: 'bureau', music: 'poli', walk: [240, 1190, 1130, 1400], depth: [0.8, 0.9], enter: { start: [520, 1390], presse: [980, 1395] }, pipe: bouches.bureau, labels: panneaux.bureau, props: [],
    actors: {
      gaspard: { rig: 'gaspard', at: [1490, 1390], scale: 1, head: 1040, shadow: 0, when: '!pose' }, gaspard_scrupule: { rig: 'gaspard_scrupule', at: [1490, 1390], scale: 1, head: 1040, shadow: 0, when: 'pose' },
      poli: frere('poli', 'bureau3', [520, 1390]), presse: frere('presse', 'bureau3', [980, 1395]),
    },
    hotspots: [
      {
        id: 'gaspard', rect: [1330, 340, 340, 690], stand: [1100, 1370], verbs: { look: [lesDeux('gaspard3.regard')], talk: [selon({ poli: [vary('gaspard3', ['g:gaspard3.bonjour'], ['g:gaspard3.encore']), { talk: 'gaspard3' }], presse: ['r:gaspard3.parler', 'g:gaspard3.pareil'], menteur: [] })] },
        items: {
          lestee: [
            { sfx: 'patins' }, 'n:pose.vol', { lose: 'lestee' }, { sfx: 'caillou' }, { set: 'pose' }, 'n:pose.arrete', 'n:pose.assis', 'g:pose.aie', 'p:pose.normal', 'g:pose.voyageurs', 'p:pose.oui', 'g:pose.petit', 'n:pose.bouge', 'g:pose.habitue', 'p:pose.non',
            'g:pose.trop_tard', { lie: 'temps' }, 'g:pose.ombre', { note: 'trop_tard' }, { note: 'ombre' }, 'p:pose.partons', { move: 'poli', to: 'apresvous3' }, { sfx: 'cabine' }, { go: 'daredare3' }, { news: 'menteur' },
          ],
          mot: ['g:gaspard3.mot'], _: ['g:gaspard2.objet'],
        },
      },
      { id: 'affiche', rect: [2270, 330, 260, 300], stand: [1110, 1230], verbs: { look: [lesDeux('affiche3')] }, items: { _: ['g:gaspard2.objet'] } },
      { id: 'fenetre', rect: [300, 90, 1000, 700], stand: [700, 1210], verbs: { look: [lesDeux('fenetre3')] }, items: { _: ['g:gaspard2.objet'] } },
      { id: 'tube', rect: [60, 950, 190, 150], stand: [300, 1250], verbs: { look: ['n:tube.regard2'], use: [selon({ poli: [{ talk: 'tube3_poli' }], presse: ['r:tube.rien_presse'], menteur: [] })] }, items: { mot: ['r:tube.mot_tot'], _: ['r:tube.lestee'] } },
    ],
  },

  tour3: {
    art: 'tour', music: 'menteur', walk: [300, 1190, 1960, 1400], depth: [0.78, 0.9], enter: { start: [860, 1390] }, pipe: bouches.tour, actors: { ...voyageurs, borne, vigile }, props: [{ image: 'pupitre' }], labels: panneaux.tour,
    hotspots: [
      { id: 'cabine', rect: [860, 400, 340, 690], stand: [1030, 1220], verbs: { look: ['m:cabine3.regard'], use: ['m:cabine3.seul'] }, items: { _: ['c:cabine.objet'] } },
      { id: 'voyageurs', rect: [40, 740, 640, 620], stand: [820, 1360], verbs: { look: ['m:voyageurs3.regard'], talk: ['m:voyageurs3.parler', 'a:voyageurs3.reponse'] }, items: { _: ['m:voyageurs.objet2'] } },
      { id: 'ascenseur', rect: [2030, 480, 220, 600], stand: [1880, 1240], verbs: { look: ['m:ascenseur3.regard'], use: ['v:ascenseur3.non'] }, items: { lestee: ['v:ascenseur3.lestee'], _: ['v:vigile.objet2'] } },
      {
        id: 'borne', rect: [1610, 560, 230, 830], stand: [1450, 1398], verbs: { look: ['m:borne3.regard'], talk: [vary('borne3', ['b:borne3.bonjour'], ['b:borne3.encore']), { talk: 'borne3' }] },
        items: { lestee: ['b:borne3.lestee'], _: ['b:borne.objet'] },
      },
      {
        id: 'tube', rect: [215, 780, 210, 210], stand: [420, 1210], verbs: { look: ['m:tube3.regard'], use: [si('dinent', ['m:tube3.ecoute'], [{ talk: 'tube3_menteur' }])] },
        items: { lestee: [{ talk: 'envoi_lestee' }], _: ['m:tube.garder'] },
      },
    ],
  },

  daredare3: {
    art: 'daredare', music: 'presse', walk: [260, 1180, 2380, 1370], depth: [0.78, 0.88], enter: { bureau3: [860, 1330] }, pipe: bouches.daredare,
    actors: { celerine }, props: [{ image: 'ombres' }, { image: 'ombre_perruque', when: '!ombre' }, { image: 'ombre_guichet', when: 'cede & !ombre' }],
    labels: [...panneaux.daredare, { key: 'panneau.ouvert', at: [695, 483], size: 36, width: 190, color: '#3f7a3a' }],
    hotspots: [
      { id: 'guichet', rect: [545, 510, 300, 390], stand: [700, 1220], verbs: { look: ['r:guichet3.regard'], use: ['s:guichet3.tour', 'r:guichet3.moi'] }, items: { apresvous: ['s:guichet3.apresvous'], _: ['s:guichet.objet'] } },
      { id: 'horaires', rect: [1290, 432, 530, 278], stand: [1450, 1220], verbs: { look: ['r:horaires.regard', 'n:horaires.aiguillon'] }, items: { _: ['r:horaires.objet'] } },
      {
        id: 'ombre', rect: [1590, 800, 190, 430], stand: [1430, 1330], when: '!ombre', verbs: { look: ['r:ombre.regard', 'n:ombre.neuf_ans', { note: 'queue' }], talk: ['r:ombre.apres', 'n:ombre.attend', { set: 'veut_apres' }, { note: 'apresvous' }, { news: 'poli' }], use: ['r:ombre.passer', 'n:ombre.passer2'] },
        items: {
          apresvous: [
            { sfx: 'bocal' }, { lose: 'apresvous' }, 'n:ombre.phrase', { sfx: 'tampon' }, 's:ombre.suivant', 'n:ombre.billet', { set: 'ombre' }, { note: 'ombre_partie' }, si('temps', seMetEnRoute),
          ], _: ['n:ombre.objet'],
        },
      },
      {
        id: 'four', rect: [1915, 780, 150, 310], stand: [1960, 1200], verbs: { look: ['r:four3.regard', 'n:four3.mode', { note: 'four' }], use: ['e:four3.quoi'] },
        items: { gratin_froid: ['e:four3.combien', { talk: 'four' }], gratin: ['r:four3.deja'], _: ['e:four3.objet'] },
      },
      {
        id: 'celerine', rect: [2075, 480, 330, 560], stand: [1960, 1365], verbs: { look: ['r:celerine.regard'], talk: [vary('celerine3', ['e:celerine3.bonjour'], ['e:celerine3.encore']), { talk: 'celerine3' }] },
        items: { gratin_froid: ['e:celerine3.froid'], gratin: ['e:celerine3.gratin'], apresvous: ['e:celerine3.apresvous'], mot: ['e:celerine3.mot'], _: ['e:celerine.objet'] },
      },
      {
        id: 'tube', rect: [2310, 1070, 230, 150], stand: [2370, 1300], verbs: { look: ['r:tube.regard_presse'], use: ['r:tube.rien_presse'] },
        items: { mot: [{ talk: 'envoi_mot' }], gratin: [{ talk: 'envoi_gratin' }], gratin_froid: ['r:tube.froid'], _: ['r:tube.apresvous'] },
      },
    ],
  },

  apresvous3: {
    art: 'apresvous', music: 'poli', walk: [560, 1190, 2330, 1400], depth: [0.78, 0.9], enter: { bureau3: [900, 1380], colombe3: [2230, 1230] }, pipe: bouches.apresvous,
    actors: { honore }, props: [{ image: 'file' }], labels: panneaux.apresvous,
    hotspots: [
      { id: 'porte', rect: [1305, 420, 480, 830], stand: [1390, 1320], verbs: { look: ['p:porte3.regard'], use: ['p:porte.deja'] }, items: { _: ['p:porte.objet'] } },
      {
        id: 'honore', rect: [1960, 370, 260, 700], stand: [1830, 1398], verbs: { look: ['p:honore3.regard'], talk: [vary('honore3', ['h:honore3.bonjour'], ['h:honore.pardon2']), { talk: 'honore3' }] },
        items: { gratin_froid: ['h:honore3.gratin'], gratin: ['h:honore3.gratin'], mot: ['h:honore3.mot'], _: ['h:honore.objet'] },
      },
      { id: 'file', rect: [50, 830, 490, 560], stand: [640, 1380], verbs: { look: ['p:file3.regard'], talk: ['p:file.parler', 'n:file.salut'] }, items: { _: ['p:file.objet'] } },
      { id: 'horloge', rect: [570, 350, 260, 270], stand: [700, 1200], verbs: { look: ['p:horloge3.regard', { sfx: 'hesite' }, 'n:horloge3.laisse', { set: 'heure_vue' }, { note: 'horloge' }] }, items: { _: ['p:horloge.objet'] } },
      { id: 'maison', rect: [2010, 560, 520, 440], stand: [2230, 1200], verbs: { look: ['p:maison.regard'], use: [{ go: 'colombe3' }] }, items: { _: ['p:maisons.objet'] } },
      {
        id: 'tube', rect: [2190, 1090, 240, 180], stand: [2260, 1330], verbs: { look: ['p:tube.regard_poli'], use: [{ talk: 'tube3_poli' }] },
        items: { apresvous: [{ talk: 'envoi_apresvous' }], gratin_froid: [{ talk: 'envoi_froid' }], _: ['p:tube.garder_poli'] },
      },
    ],
  },

  colombe3: {
    art: 'colombe', music: 'poli', walk: [260, 1190, 760, 1380], depth: [0.8, 0.9], enter: { apresvous3: [420, 1360], soir: [420, 1360] }, pipe: bouches.colombe, labels: panneaux.colombe, props: [],
    actors: { colombe: { rig: 'colombe', at: [2060, 1400], scale: 1.3, head: 690, shadow: 180, mirror: true, when: '!emporte | chaud' }, colombe_sans: { rig: 'colombe_sans', at: [2060, 1400], scale: 1.3, head: 690, shadow: 180, mirror: true, when: 'emporte & !chaud' } },
    hotspots: [
      exit('sortir', [0, 1140, 230, 300], [300, 1370], [si('vient & !merci', [{ go: 'soir' }], [si('merci', ['p:sortir.finir'], [{ go: 'apresvous3' }])])], 'p:sortir.regard', 'p:table.objet'),
      {
        id: 'colombe', rect: [1880, 560, 360, 860], stand: [740, 1370], verbs: { look: ['p:colombe3.regard'], talk: [vary('colombe3', ['k:colombe3.bonjour'], ['k:colombe3.encore']), { talk: 'colombe3' }] },
        items: { gratin_froid: ['k:colombe3.froid'], gratin: ['k:colombe3.chaud', { lose: 'gratin' }, { set: 'chaud' }, 'n:colombe3.fume', { note: 'chaud' }, si('merci', diner)], mot: ['k:colombe3.mot'], _: ['k:colombe.objet'] },
      },
      { id: 'horloge', rect: [810, 180, 300, 300], stand: [720, 1220], verbs: { look: ['p:horloge2.regard', { sfx: 'hesite' }, 'n:horloge2.tremble'] }, items: { _: ['p:horloge.objet'] } },
      { id: 'table', rect: [820, 1030, 760, 400], stand: [740, 1370], verbs: { look: ['p:table3.regard'] }, items: { gratin: ['p:table3.gratin'], _: ['p:table.objet'] } },
      {
        id: 'tube', rect: [60, 940, 170, 150], stand: [290, 1250], verbs: { look: ['p:tube.colombe'], use: [{ talk: 'tube3_poli' }] },
        items: { apresvous: [{ talk: 'envoi_apresvous' }], gratin_froid: [{ talk: 'envoi_froid' }], _: ['p:tube.garder_poli'] },
      },
    ],
  },

  // La place, le soir : quelqu'un est venu à pied.
  soir: {
    art: 'porte', music: 'silence', walk: [480, 1190, 2330, 1400], depth: [0.78, 0.9], enter: { apresvous3: [1150, 1390], colombe3: [2100, 1240], tour4: [700, 1390] }, pipe: [2420, 1160], labels: panneaux.soir, props: [{ image: 'file_soir' }],
    actors: {
      gaspard_scrupule: { rig: 'gaspard_scrupule', at: [800, 1390], scale: 0.94, head: 1040, when: '!merci' }, honore: { ...honore, at: [1905, 1390], when: '!lache' }, honore_libre: { rig: 'honore_libre', at: [1820, 1390], scale: 0.88, head: 1170, shadow: 190, mirror: true, when: 'lache' },
    },
    hotspots: [
      {
        id: 'gaspard', rect: [640, 420, 330, 960], stand: [1080, 1395], when: '!merci', verbs: { look: ['p:arrive.regard'], talk: [si('cherche', ['g:arrive.sais_pas', 'n:arrive.mot'], ['n:arrive.a_pied', ...porteCoincee, 'n:arrive.mot', { note: 'phrase' }])] },
        items: {
          mot: [
            si('cherche', [], ['n:arrive.a_pied', ...porteCoincee]), 'n:arrive.la', { lose: 'mot' }, 'g:arrive.merci', { sfx: 'porte' }, { set: 'lache' }, 'n:arrive.lache', { set: 'merci' }, 'n:arrive.passe', { note: 'merci' }, si('chaud', [{ go: 'colombe3' }, ...diner], ['p:arrive.gratin']),
          ], gratin: ['g:arrive.sent'], gratin_froid: ['g:arrive.sent_froid'], _: ['g:gaspard2.objet'],
        },
      },
      { id: 'honore', rect: [1770, 370, 280, 1010], stand: [1650, 1398], verbs: { look: [si('merci', ['p:honore4.regard2'], ['p:honore4.regard'])], talk: [si('merci', ['h:honore4.assis'], ['h:honore4.attends'])] }, items: { _: ['h:honore.objet'] } },
      { id: 'porte', rect: [1135, 420, 480, 830], stand: [1220, 1320], verbs: { look: [si('merci', ['p:porte4.regard2'], ['p:porte4.regard'])] }, items: { _: ['p:porte.objet'] } },
      { id: 'maison', rect: [2220, 560, 320, 440], stand: [2250, 1200], verbs: { look: ['p:maison.regard'], use: [{ go: 'colombe3' }] }, items: { _: ['p:maisons.objet'] } },
      { id: 'horloge', rect: [2030, 350, 180, 270], stand: [2100, 1200], verbs: { look: ['p:horloge3.regard', { sfx: 'hesite' }, 'n:horloge3.laisse'] }, items: { _: ['p:horloge.objet'] } },
      {
        id: 'tube', rect: [2310, 1090, 230, 180], stand: [2320, 1320], verbs: { look: ['p:tube.regard_poli'], use: [{ talk: 'tube3_poli' }] },
        items: { gratin_froid: [{ talk: 'envoi_froid' }], _: ['p:tube.garder_poli'] },
      },
    ],
  },

  recomposition: {
    music: 'a_trois', walk: [420, 1200, 2200, 1400], depth: [0.8, 0.9], enter: { colombe3: [640, 1390], start: [640, 1390], vote: [640, 1390], presse: [1960, 1390], daredare3: [1960, 1390] }, pipe: bouches.recomposition,
    actors: { poli: frere('poli', 'recomposition', [640, 1390]), presse: frere('presse', 'recomposition', [1960, 1390], true) },
    props: [{ image: 'yeux_tube', when: '!vote' }], labels: [{ key: 'panneau.voyageurs', at: [1205, 150], size: 46, width: 230, color: '#f6ecd2' }, { key: 'panneau.deux', at: [1425, 150], size: 92, color: '#a8322f' }],
    hotspots: [
      {
        id: 'manteau', rect: [980, 380, 610, 850], stand: [860, 1330], verbs: { look: [lesDeux('manteau.regard')], use: [si('vote', ['c:manteau.tout_y_est', { talk: 'complet' }], ['r:adeux.deux', 'p:adeux.ment', { talk: 'adeux' }])] },
        items: { _: [lesDeux('manteau.objet')] },
      },
      { id: 'compteur', rect: [1040, 60, 480, 180], stand: [900, 1220], verbs: { look: [lesDeux('compteur3')] }, items: { _: [lesDeux('haut.objets')] } },
      {
        id: 'tube', rect: [2180, 540, 300, 200], stand: [2150, 1230], verbs: { look: [si('vote', [lesDeux('tube_ouvert.vide')], [lesDeux('tube_ouvert.regard')])], talk: [si('vote', [lesDeux('tube_ouvert.appeler'), 'n:tube_ouvert.rien'], ['n:tube_ouvert.respire'])] },
        items: { _: [lesDeux('manteau.objet')] },
      },
    ],
  },

  colombe4: {
    art: 'colombe', music: 'a_deux', walk: [260, 1190, 760, 1380], depth: [0.8, 0.9], enter: { recomposition: [560, 1370] }, labels: panneaux.colombe, props: [], hotspots: [],
    actors: { colombe: { rig: 'colombe', at: [2060, 1400], scale: 1.3, head: 690, shadow: 180, mirror: true }, gaspard_scrupule: { rig: 'gaspard_scrupule', at: [1300, 1440], scale: 0.86, head: 1040, shadow: 0 } },
  },
  tour4: { art: 'tour', music: 'a_deux', walk: [300, 1190, 1960, 1400], depth: [0.78, 0.9], enter: { colombe4: [900, 1390], reste: [900, 1390] }, actors: { voyageur3: voyageurs.voyageur3!, borne, vigile }, props: [{ image: 'pupitre' }], labels: panneaux.tour, hotspots: [], pipe: bouches.tour },
};

const vote = (id: string, quiet: boolean, ...steps: Step[]) => ({ id, ...(quiet ? { quiet } : {}), steps: [...steps, { set: `vote_${id}` }, ...suite] as Step[] });

export const dialogues: Record<string, Dialogue> = {
  gaspard3: {
    with: 'gaspard', choices: [
      { id: 'tenez', steps: ['g:gaspard3.tenir', 'n:gaspard3.trois_fauteuils'] },
      { id: 'mere', steps: ['g:gaspard3.gratin'] },
      { id: 'pied', steps: ['g:gaspard3.pied', 'p:gaspard3.presse', { note: 'vol' }] },
    ],
  },
  borne3: {
    with: 'borne', choices: [
      { id: 'moi', steps: ['b:borne3.moi'] },
      { id: 'heure', when: 'pose & !constat', steps: ['b:borne3.heure', 'b:borne3.temoin', { set: 'demande_heure' }, { note: 'constat' }, { news: 'poli' }] },
      { id: 'heure_dite', when: 'demande_heure & !constat', fib: true, steps: ['b:borne3.pas_vous'] },
    ],
  },
  celerine3: {
    with: 'celerine', choices: [
      { id: 'four', steps: ['e:celerine3.four', 'e:celerine3.journee', { note: 'journee' }] },
      { id: 'ombre', when: '!ombre', steps: ['e:celerine3.ombre'] },
      { id: 'dimanche', steps: ['e:celerine3.dimanche'] },
    ],
  },
  honore3: {
    with: 'honore', choices: [
      { id: 'monsieur', steps: ['h:honore3.monsieur'] },
      { id: 'bocal', when: 'veut_apres & !ombre & !apres_donne', steps: ['h:honore3.bocal', { give: 'apresvous' }, { set: 'apres_donne' }, { note: 'bocal' }] },
      { id: 'bras', steps: ['h:honore3.bras'] },
    ],
  },
  colombe3: {
    with: 'colombe', choices: [
      { id: 'vient', steps: [si('vient', ['k:colombe3.vient2'], ['k:colombe3.vient'])] },
      { id: 'froid', when: '!emporte', steps: ['k:colombe3.tiede', { give: 'gratin_froid' }, { set: 'emporte' }, 'p:colombe3.four', { note: 'froid' }] },
    ],
  },
  four: {
    with: 'celerine', choices: [
      { id: 'minutes', steps: ['e:four3.minutes'] },
      { id: 'deux', steps: [{ talk: null }, { lose: 'gratin_froid' }, { dark: true }, 'n:four3.jour1', 'n:four3.jour2', { dark: false }, { sfx: 'ding' }, { give: 'gratin' }, 'r:four3.pret', { note: 'gratin_chaud' }] },
      { id: 'neuf', steps: ['e:four3.neuf'] },
    ],
  },
  tube3_poli: {
    with: 'tube', choices: [
      { id: 'coucou', steps: ['m:tube.courant_menteur', 'r:tube.courant_presse'] },
      { id: 'heure', when: 'heure_vue & demande_heure & !constat', steps: ['b:constat.heure', { sfx: 'tampon' }, { set: 'constat' }, 'b:constat.officiel', { note: 'officiel' }] },
      {
        id: 'temps', when: 'pose & !temps', lie: 'temps', steps: [si('constat', [
          'g:constat.temps', 'g:constat.moins_le_quart', { set: 'temps' }, { talk: null }, { note: 'temps' }, si('ombre', seMetEnRoute, ['g:constat.sans_ombre']),
        ], bluff('p:constat.bafouille', 'g:constat.trop_tard'))],
      },
    ],
  },
  tube3_menteur: {
    with: 'tube', choices: [
      { id: 'coucou', steps: ['p:tube.la_poli', 'r:tube.la_presse'] },
      { id: 'besoin', fib: true, steps: ['p:tube.besoin_poli', 'n:tube.besoin_rien'] },
    ],
  },
  envoi_lestee: destinataires({ poli: retour('p:envoi.lestee_poli'), presse: envoi('lestee', 'presse', 'r:envoi.lestee_presse') }),
  envoi_mot: destinataires({ poli: envoi('mot', 'poli', 'p:envoi.mot_poli'), menteur: retour('m:envoi.mot_menteur') }),
  envoi_apresvous: destinataires({ presse: envoi('apresvous', 'presse', 'r:envoi.apresvous_presse'), menteur: retour('m:envoi.apresvous_menteur') }),
  envoi_froid: destinataires({ presse: envoi('gratin_froid', 'presse', 'r:envoi.froid_presse'), menteur: retour('m:envoi.froid_menteur') }),
  envoi_gratin: destinataires({ poli: envoi('gratin', 'poli', 'p:envoi.gratin_poli'), menteur: retour('m:envoi.gratin_menteur') }),
  // Le choix ne change pas la fuite. L'épisode 8 s'en souviendra.
  adeux: { with: 'presse', stay: true, choices: [vote('nous', false, 'n:adeux.nous'), vote('convenables', false, 'r:adeux.convenables'), vote('taire', true, 'n:adeux.taire')] },
  complet: {
    with: 'cabine', choices: [
      { id: 'complet', lie: 'complet', steps: [...bluff('p:complet.bafouille', 'c:complet.entendu'), { set: 'essaye' }] },
      { id: 'entrer', when: 'essaye', quiet: true, steps: fin },
    ],
  },
};

export const items: Record<string, ItemSpec> = {
  apresvous: { look: [si('is:presse', ['r:objet.apresvous_presse'], ['p:objet.apresvous_regard'])], use: [si('is:presse', ['r:objet.apresvous_ouvrir'], ['p:objet.apresvous_garder'])] },
  gratin_froid: { look: [si('is:presse', ['r:objet.froid_presse'], ['p:objet.froid_regard'])] },
  gratin: { look: [si('is:presse', ['r:objet.gratin_presse'], ['p:objet.gratin_regard'])] },
};
export const combos: Record<string, Step[]> = {
  'gratin+_': ['n:combo.gratin'], 'gratin_froid+_': ['n:combo.gratin'], 'apresvous+_': ['n:combo.apresvous'],
};
