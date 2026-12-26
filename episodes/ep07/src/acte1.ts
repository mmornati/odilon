/**
 * Acte 1 : partez avant d'être parti. Une cabine compte trois Odilon là où il n'y en a qu'un, et elle a raison.
 * Séparés sur trois mondes, ils se retrouvent par la poste pour rattraper un homme qui a toujours une journée d'avance.
 */
import type { Dialogue, ItemSpec, SceneSpec, StartSpec, Step } from '@odilon/engine/core';
import { bluff, borne, bouches, celerine, destinataires, envoi, honore, panneaux, retour, si, vary, vigile, voyageurs } from './outils.ts';

export const depart: StartSpec = {
  scene: 'tour', items: ['scrupule', 'billet'],
  script: ['n:intro.etiquette', 'o:intro.caillou', 'n:intro.voyage', 'o:intro.gratuit', { note: 'scrupule' }],
};

const politesses: Step[] = [
  'h:porte.apres', 'p:porte.rien', 'h:porte.insiste', 'p:porte.confus', { dark: true }, 'n:porte.nuit', { dark: false }, { set: 'salue' }, { note: 'porte' },
];
const cabine: Step[] = ['c:cabine.bienvenue', { talk: 'cabine' }];
/** Le tube ne sert à rien tant qu'on ne sait pas qui est au bout. */
const quandRelies = (then: Step[], sinon: string): Step => si('conf', then, [sinon]);

export const scenes: Record<string, SceneSpec> = {
  tour: {
    music: 'place', walk: [300, 1190, 1960, 1400], depth: [0.78, 0.9], enter: { start: [860, 1370] }, pipe: bouches.tour,
    actors: { ...voyageurs, borne, vigile, gaspard: { rig: 'gaspard', at: [1200, 1400], scale: 0.92, head: 1040, when: 'gaspard & !parti' } },
    props: [{ image: 'pupitre' }, { image: 'eclair', when: 'eclair & !trois', top: true }], labels: panneaux.tour,
    hotspots: [
      {
        id: 'cabine', rect: [860, 400, 340, 690], stand: [1030, 1220], verbs: { look: [si('trois', ['m:cabine.regard2'], ['o:cabine.regard'])], use: [si('trois', ['m:cabine.non'], cabine)] },
        items: { billet: cabine, _: [si('trois', ['m:cabine.objet2'], ['c:cabine.objet'])] },
      },
      { id: 'enseigne', rect: [650, 130, 1130, 200], stand: [1215, 1210], verbs: { look: [si('trois', ['m:enseigne.regard2'], ['o:enseigne.regard', 'n:enseigne.petit', { set: 'tarif' }, { note: 'tarif' }])] }, items: { _: [si('trois', ['m:haut.objet'], ['o:haut.objet'])] } },
      { id: 'compteur', rect: [1920, 180, 370, 140], stand: [1900, 1210], verbs: { look: [si('trois', ['m:compteur.regard2'], ['o:compteur.regard'])] }, items: { _: [si('trois', ['m:haut.objet'], ['o:haut.objet'])] } },
      { id: 'tableau', rect: [1750, 400, 620, 240], stand: [1900, 1210], verbs: { look: [si('trois', ['m:tableau.regard2'], ['o:tableau.regard'])] }, items: { _: [si('trois', ['m:haut.objet'], ['o:haut.objet'])] } },
      {
        id: 'voyageurs', rect: [40, 740, 640, 620], stand: [820, 1360], verbs: { look: [si('trois', ['m:voyageurs.regard2'], ['o:voyageurs.regard'])], talk: [si('trois', [vary('enfant', ['m:voyageurs.comte', 'u:voyageurs.semblant'], ['m:voyageurs.enfant', 'u:voyageurs.triche'])], ['o:voyageurs.parler', 'n:voyageurs.main'])] },
        items: { _: [si('trois', ['m:voyageurs.objet2'], ['o:voyageurs.objet'])] },
      },
      {
        id: 'borne', rect: [1590, 560, 260, 830], stand: [1430, 1390], verbs: { look: [si('trois', ['m:borne.regard2'], ['o:borne.regard'])], talk: [si('trois', [vary('standard', ['b:borne.standard'], ['b:borne.encore']), { talk: 'borne' }], ['b:borne.bonjour', { talk: 'borne0' }])] },
        items: { etiquette: ['m:lignes.essayer', { talk: 'lignes' }], horaire: ['b:borne.horaire'], scrupule: ['b:borne.scrupule'], _: ['b:borne.objet'] },
      },
      {
        id: 'vigile', rect: [1930, 560, 270, 800], stand: [1880, 1395], verbs: { look: [si('trois', ['m:vigile.regard2'], ['o:vigile.regard'])], talk: [si('trois', [si('laisse', ['v:vigile.passe'], ['v:vigile.autorise', { talk: 'vigile' }])], ['v:vigile.un_seul'])] },
        items: { etiquette: ['v:vigile.etiquette'], horaire: ['v:vigile.horaire'], _: [si('trois', ['v:vigile.objet2'], ['v:vigile.objet'])] },
      },
      {
        id: 'pupitre', rect: [2215, 980, 240, 330], stand: [1960, 1398], verbs: { look: [si('trois', ['m:pupitre.regard2'], ['o:pupitre.regard'])], use: [si('laisse', ['v:pupitre.horaire'], ['v:pupitre.non'])] },
        items: { horaire: [si('laisse', ['n:pupitre.ouvre', { talk: 'rendezvous' }], ['v:pupitre.non'])], _: [si('trois', ['v:pupitre.objet2'], ['v:pupitre.objet'])] },
      },
      {
        id: 'tube', rect: [215, 780, 210, 210], stand: [420, 1210], verbs: { look: [si('trois', ['m:tube.regard'], ['o:tube.regard'])], use: [si('trois', [quandRelies([{ talk: 'tube_menteur' }], 'm:tube.sourd')], ['o:tube.utiliser'])] },
        items: { scrupule: [si('trois', ['m:tube.garder'], ['o:tube.objet'])], _: [si('trois', [quandRelies(['m:tube.a_moi'], 'm:tube.sourd')], ['o:tube.objet'])] },
      },
    ],
  },

  apresvous: {
    music: 'poli', walk: [560, 1190, 2330, 1400], depth: [0.78, 0.9], enter: { start: [860, 1370] }, pipe: bouches.apresvous,
    actors: { honore: { ...honore, when: '!coince | servi' }, honore_libre: { rig: 'honore_libre', at: [2120, 1390], scale: 0.88, head: 1170, shadow: 190, mirror: true, when: 'coince & !servi' } },
    props: [{ image: 'file' }], labels: panneaux.apresvous,
    hotspots: [
      {
        id: 'porte', rect: [1305, 420, 480, 830], stand: [1390, 1320], verbs: {
          look: [si('passe', ['p:porte.regard2'], ['p:porte.regard'])],
          use: [si('coince & !servi', ['p:porte.coince'], [si('passe', ['p:porte.deja'], [si('salue', [{ talk: 'porte' }], politesses)])])],
        },
        items: { quart: ['h:porte.quart2'], _: ['p:porte.objet'] },
      },
      {
        id: 'honore', rect: [1960, 370, 260, 700], stand: [1830, 1398], verbs: { look: [si('coince & !servi', ['p:honore.regard2'], ['p:honore.regard'])], talk: [si('salue', [vary('honore', ['h:honore.pardon'], ['h:honore.pardon2']), { talk: 'honore' }], politesses)] },
        items: { scrupule: ['h:honore.scrupule'], quart: ['h:honore.quart'], _: ['h:honore.objet'] },
      },
      {
        id: 'file', rect: [50, 830, 490, 560], stand: [640, 1380], verbs: { look: ['p:file.regard', 'n:file.sortie', 'p:file.retenir', { set: 'vu_sortie' }, { note: 'sortie' }], talk: ['p:file.parler', 'n:file.salut'], use: ['p:file.couper', 'n:file.cent_douze'] },
        items: { quart: ['n:file.quart'], _: ['p:file.objet'] },
      },
      { id: 'horloge', rect: [570, 350, 260, 270], stand: [700, 1200], verbs: { look: ['p:horloge.regard', { sfx: 'hesite' }, 'n:horloge.hesite'] }, items: { _: ['p:horloge.objet'] } },
      { id: 'maisons', rect: [2010, 560, 520, 440], stand: [2230, 1200], verbs: { look: ['p:maisons.regard'], use: ['p:maisons.frapper'] }, items: { _: ['p:maisons.objet'] } },
      {
        id: 'tube', rect: [2190, 1090, 240, 180], stand: [2260, 1330], verbs: { look: ['p:tube.regard_poli'], use: [si('passe', [quandRelies([{ talk: 'tube_poli' }], 'p:tube.sourd_poli')], ['p:tube.derriere'])] },
        items: {
          quart: [quandRelies([{ talk: 'envoi_quart' }], 'p:tube.sourd_poli')],
          scrupule: [si('passe', [quandRelies([{ talk: 'envoi_scrupule' }], 'p:tube.sourd_poli')], ['p:tube.derriere'])], _: ['p:tube.derriere'],
        },
      },
    ],
  },

  daredare: {
    music: 'presse', walk: [260, 1180, 2380, 1370], depth: [0.78, 0.88], enter: { start: [860, 1330] }, pipe: bouches.daredare,
    actors: { celerine }, props: [{ image: 'volet_guichet', when: '!ouvert' }, { image: 'volet_express', when: '!servi' }, { image: 'ombres' }, { image: 'ombre_perruque' }],
    labels: [...panneaux.daredare, { key: 'panneau.ferme', at: [695, 483], size: 36, width: 190, color: '#a8322f', when: '!ouvert' }, { key: 'panneau.ouvert', at: [695, 483], size: 36, width: 190, color: '#3f7a3a', when: 'ouvert' }],
    hotspots: [
      {
        id: 'guichet', rect: [545, 510, 300, 390], stand: [700, 1220], verbs: {
          look: [si('ouvert', ['r:guichet.regard2'], ['r:guichet.regard'])],
          use: [si('ouvert', ['s:guichet.encore'], ['s:guichet.suivant', 'r:guichet.voudrais', { sfx: 'tampon' }, 's:guichet.ferme', { set: 'ferme' }, { note: 'guichet' }])],
        },
        items: {
          quart: [
            { sfx: 'bocal' }, { lose: 'quart' }, { set: 'ouvert' }, 'n:guichet.bocal', 's:guichet.phrase', 's:guichet.rendezvous', 's:guichet.presses', { set: 'express' }, { lie: 'presse' }, 'r:guichet.suis', 's:guichet.pre', { note: 'express' }, { news: 'poli' },
          ],
          _: ['s:guichet.objet'],
        },
      },
      {
        id: 'express', rect: [905, 500, 300, 390], stand: [1060, 1220], verbs: { look: ['r:express.regard'], use: [si('servi', ['s:express.servi'], [si('express', ['r:express.press', 's:express.finir'], ['s:express.ferme'])])] },
        items: { quart: ['s:express.quart'], _: ['s:express.objet'] },
      },
      { id: 'horaires', rect: [1290, 432, 530, 278], stand: [1450, 1220], verbs: { look: ['r:horaires.regard', 'n:horaires.huit', { note: 'huit' }] }, items: { _: ['r:horaires.objet'] } },
      { id: 'ombres', rect: [1450, 800, 460, 430], stand: [1430, 1330], verbs: { look: ['r:ombres.regard', 'n:ombres.perruque'], talk: ['r:ombres.parler', 'n:ombres.rien'] }, items: { _: ['r:ombres.objet'] } },
      { id: 'soleil', rect: [2060, 130, 260, 260], stand: [1900, 1200], verbs: { look: ['r:soleil.regard', 'n:soleil.passe'] }, items: { _: ['r:soleil.objet'] } },
      { id: 'four', rect: [1915, 780, 150, 310], stand: [1960, 1200], verbs: { look: ['r:four.regard'], use: ['r:four.utiliser', 'e:four.utiliser2'] }, items: { quart: ['e:four.quart'], _: ['r:four.objet'] } },
      {
        id: 'celerine', rect: [2075, 480, 330, 560], stand: [1960, 1365], verbs: { look: ['r:celerine.regard'], talk: [vary('celerine', ['e:celerine.bonjour'], ['e:celerine.bonsoir']), { talk: 'celerine' }] },
        items: { quart: ['n:celerine.diamant', 'e:celerine.quart'], horaire: ['e:celerine.horaire'], _: ['e:celerine.objet'] },
      },
      {
        id: 'tube', rect: [2310, 1070, 230, 150], stand: [2370, 1300], verbs: { look: ['r:tube.regard_presse'], use: [quandRelies([{ talk: 'tube_presse' }], 'r:tube.sourd_presse')] },
        items: { horaire: [{ talk: 'envoi_horaire' }], quart: ['r:tube.quart'], _: ['r:tube.sourd_presse'] },
      },
    ],
  },

  // Trois cases, trois cornets : l'écran se coupe le temps d'une conversation.
  conference: {
    music: 'a_trois', walk: [0, 1300, 2560, 1400], depth: [1, 1], enter: { tour: [2130, 1390] }, close: [2130, 430], props: [], labels: [], hotspots: [],
    actors: {
      poli: { rig: 'poli', at: [330, 1720], scale: 1.42, head: 940, shadow: 0 }, presse: { rig: 'presse', at: [1170, 1720], scale: 1.42, head: 940, shadow: 0 },
      menteur: { rig: 'menteur', at: [2190, 1720], scale: 1.42, head: 940, shadow: 0, mirror: true },
    },
  },
};

const ligne = (n: 1 | 2 | 3) => ({ id: `l${n}`, quiet: true, steps: [{ sfx: 'tube_part' }, `n:lignes.l${n}`, { sfx: 'tube_arrive' }, `m:lignes.r${n}`, { set: `l${n}` }, { note: `ligne${n}` }] as Step[] });

export const dialogues: Record<string, Dialogue> = {
  cabine: {
    with: 'cabine', choices: [
      { id: 'un', steps: ['c:cabine.trois', 'n:cabine.regarde', { set: 'compte' }] },
      { id: 'erreur', when: 'compte', steps: ['c:cabine.place'] },
      { id: 'sacoche', when: 'compte', quiet: true, steps: ['n:cabine.sacoche', 'c:cabine.sacoche2'] },
      { id: 'manteau', when: 'compte', quiet: true, steps: ['n:cabine.manteau', 'c:cabine.manteau2'] },
      {
        id: 'groupe', when: 'compte & tarif', steps: [
          'c:cabine.groupe', { talk: null }, { sfx: 'cabine' }, { set: 'eclair' }, 'n:cabine.eclair', { dark: true }, 'n:cabine.neuf_heures', { set: 'trois' },
          { cast: { poli: { scene: 'apresvous', items: ['scrupule'] }, presse: { scene: 'daredare', items: [] }, menteur: { scene: 'tour', items: ['etiquette'] } }, as: 'poli' },
          { dark: false }, 'n:apresvous.place', 'p:apresvous.pardon', 'n:apresvous.portraits', { note: 'trois' }, { news: 'presse' }, { news: 'menteur' },
        ],
      },
    ],
  },
  borne0: {
    with: 'borne', choices: [
      { id: 'danger', steps: ['b:borne.danger', 'b:borne.danger2'] },
      { id: 'illico', steps: ['b:borne.illico'] },
      { id: 'compte', when: 'compte', steps: ['b:borne.compte', { set: 'tarif' }, { note: 'tarif' }] },
    ],
  },
  borne: {
    with: 'borne', choices: [
      { id: 'moi', steps: ['b:borne.moi'] },
      { id: 'lignes', when: '!conf', steps: ['b:borne.lignes', 'b:borne.lignes2', { note: 'lignes' }] },
      { id: 'gm', when: 'l1 & l2 & l3 & !conf', steps: ['b:brancher.gm', 'n:brancher.gm2'] },
      { id: 'gd', when: 'l1 & l2 & l3 & !conf', steps: ['b:brancher.gd', 'n:brancher.gd2'] },
      {
        id: 'md', when: 'l1 & l2 & l3 & !conf', steps: [si('passe', [
          'b:brancher.md', { talk: null }, { lose: 'etiquette' }, { go: 'conference' }, 'n:conference.cornets', 'p:conference.honneur', 'r:conference.moi', 'm:conference.danemark', 'n:conference.silence', 'p:conference.begaye',
          'm:conference.delicieux', 'n:conference.bas', 'm:conference.parler', { set: 'conf' }, { note: 'conference' }, { news: 'poli' }, { news: 'presse' }, { go: 'tour' },
        ], ['b:brancher.attend', 'n:brancher.attend2', { news: 'poli' }])],
      },
      { id: 'gaspard', steps: ['b:borne.gaspard'] },
    ],
  },
  lignes: { with: 'borne', choices: [ligne(1), ligne(2), ligne(3)] },
  vigile: {
    with: 'vigile', choices: [
      { id: 'inspecteur', fib: true, steps: ['v:vigile.inspecteur', 'v:vigile.temoin', { set: 'temoin' }, { note: 'temoin' }] },
      { id: 'patron', fib: true, steps: ['v:vigile.patron'] },
      { id: 'danseuse', fib: true, steps: ['v:vigile.danseuse'] },
      { id: 'honnete', when: 'temoin & conf', steps: ['v:vigile.honnete'] },
    ],
  },
  porte: {
    with: 'honore', choices: [
      { id: 'apres', steps: [vary('apres', ['h:porte.encore1'], ['h:porte.encore2'], ['h:porte.encore3'])] },
      { id: 'devant', quiet: true, steps: ['p:porte.devant'] },
      { id: 'contourner', quiet: true, steps: ['p:porte.contourner', 'h:porte.contourner2'] },
      { id: 'dos', when: 'vu_sortie', quiet: true, steps: [{ talk: null }, 'n:porte.dos', 'h:porte.sortez', 'n:porte.passe', { set: 'passe' }, 'p:porte.pareil', 'h:porte.visiteur', { give: 'quart' }, { note: 'quart' }] },
    ],
  },
  honore: {
    with: 'honore', choices: [
      { id: 'longtemps', steps: ['h:honore.neuf_ans', 'h:honore.tout_de_suite', { note: 'honore' }] },
      { id: 'gaspard', steps: ['h:honore.gaspard'] },
      { id: 'fatigue', when: 'passe & !coince', steps: ['h:honore.fatigue', { set: 'etire' }] },
      {
        id: 'tenir', when: 'etire & !coince', steps: [
          { talk: null }, 'h:honore.tenir', 'n:honore.etire', { sfx: 'porte_serre' }, { set: 'coince' }, 'n:honore.referme', 'p:honore.coince', 'h:honore.coince2', { note: 'coince' },
        ],
      },
    ],
  },
  celerine: {
    with: 'celerine', choices: [
      { id: 'jour', steps: ['e:celerine.jour'] },
      { id: 'gaspard', steps: ['e:celerine.gaspard', 'e:celerine.avance', { set: 'avance' }, { note: 'avance' }] },
      { id: 'age', steps: ['e:celerine.age'] },
      { id: 'attendre', steps: [{ sfx: 'patins' }, 'e:celerine.attendre'] },
    ],
  },
  tube_poli: {
    with: 'tube', choices: [
      { id: 'coucou', steps: ['r:tube.ventre_presse', 'm:tube.ventre_menteur', 'p:tube.ventre_poli'] },
      { id: 'temoin', when: 'temoin & !laisse', steps: ['v:citer.repetez', 'v:citer.vrai', { set: 'laisse' }, { note: 'citer' }, { news: 'menteur' }] },
      {
        id: 'presse', when: 'express & !servi', lie: 'presse', steps: [si('coince', [
          'n:express.murmure', 's:express.enfin', { sfx: 'tampon' }, { give: 'horaire', to: 'presse' }, { set: 'servi' }, 's:express.tenez', 'h:express.libre', 'p:express.libre2', { talk: null }, { note: 'horaire' },
        ], bluff('p:express.bafouille', 's:express.finir2'))],
      },
    ],
  },
  tube_presse: {
    with: 'tube', choices: [
      { id: 'coucou', steps: ['p:tube.ventre2_poli', 'm:tube.ventre2_menteur', 'r:tube.ventre2_presse'] },
      { id: 'soi', quiet: true, steps: [{ talk: null }, 'r:tube.soi', { sfx: 'tube_part' }, { dark: true }, { sfx: 'tube_arrive' }, { dark: false }, 'n:tube.lacets'] },
    ],
  },
  tube_menteur: {
    with: 'tube', choices: [
      { id: 'coucou', steps: ['p:tube.ventre3_poli', 'r:tube.ventre3_presse', 'm:tube.ventre3_menteur'] },
      { id: 'danemark', fib: true, steps: ['p:tube.majeste', 'r:tube.danem'] },
    ],
  },
  envoi_quart: destinataires({ presse: envoi('quart', 'presse', 'r:envoi.quart_presse'), menteur: retour('m:envoi.quart_menteur') }),
  envoi_scrupule: destinataires({ presse: retour('r:envoi.scrupule_presse'), menteur: envoi('scrupule', 'menteur', 'm:envoi.scrupule_menteur') }),
  envoi_horaire: destinataires({ poli: retour('p:envoi.horaire_poli'), menteur: envoi('horaire', 'menteur', 'm:envoi.horaire_menteur') }),
  rendezvous: {
    with: 'vigile', choices: [
      { id: 'demain', steps: ['v:rendezvous.demain'] },
      { id: 'aujourdhui', steps: ['v:rendezvous.aujourdhui'] },
      {
        id: 'hier', when: 'avance', steps: [si('has:scrupule', [
          { talk: null }, 'v:rendezvous.hier', { dark: true }, 'n:gaspard.hier', { dark: false }, { sfx: 'cabine' }, { set: 'gaspard' }, 'n:gaspard.apparait', 'g:gaspard.retard', 'p:gaspard.rendre', 'n:gaspard.ecrin', 'g:gaspard.jamais',
          'n:gaspard.cherche', 'g:gaspard.au_revoir', { sfx: 'cabine' }, { set: 'parti' }, 'n:gaspard.perruque', 'm:gaspard.chaussure', { note: 'gauche' }, { act: 'acte2' },
        ], ['v:rendezvous.motif', { news: 'poli' }])],
      },
    ],
  },
};

export const items: Record<string, ItemSpec> = {
  billet: { look: ['o:objet.billet_regard'] },
  scrupule: { look: [si('trois | a2', [si('is:poli', ['p:objet_scrupule.poli'], ['m:objet_scrupule.menteur'])], ['o:objet.scrupule_regard'])] },
  quart: { look: [si('is:presse', ['r:objet.quart_presse'], ['p:objet.quart_regard'])], use: [si('is:presse', ['r:objet.quart_ouvrir'], ['p:objet.quart_garder'])] },
  horaire: { look: [si('is:presse', ['r:objet.horaire_presse'], ['m:objet.horaire_regard'])] },
};
export const combos: Record<string, Step[]> = {
  'billet+scrupule': ['o:combo.billet'], 'billet+_': ['o:combo.billet'],
  'quart+scrupule': ['p:combo.quart_scrupule'], 'quart+_': ['p:combo.quart_scrupule'],
  'etiquette+scrupule': ['m:combo.etiquette_scrupule'], 'scrupule+_': ['m:combo.scrupule'], 'horaire+_': ['m:combo.horaire'],
};
