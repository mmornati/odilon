/**
 * Acte 2 : le Reste. Là où tombe tout ce que perdent les voyageurs : un accent, un sourcil, une chaussure gauche.
 * Le Menteur y entre parce qu'il ment, le Poli s'assoit à une table où il manque quelqu'un, et le Pressé distribue le courrier.
 */
import type { Choice, Dialogue, ItemSpec, SceneSpec, StartSpec, Step } from '@odilon/engine/core';
import { borne, bouches, chacun, destinataires, envoi, exit, frere, panneaux, retour, selon, si, vary, vigile, voyageurs } from './outils.ts';

export const depart: StartSpec = {
  scene: 'tour2', hero: 'menteur', items: ['scrupule', 'etiquette'], flags: ['a2'], lies: ['presse'],
  others: { poli: { scene: 'tour2', from: 'poli', items: [] }, presse: { scene: 'tour2', from: 'presse', items: [] } },
  script: ['n:gauche.hall', 'p:gauche.chaussure', 'r:gauche.cour', 'm:gauche.ou', 'b:gauche.reste', { note: 'reste' }],
};

/** Ce que chaque voyageur a perdu, dans l'ordre des cinq du hall. */
const perdus = ['sourcil', 'accent', 'rire', 'phrase', 'mot'] as const;
const voyageur = (i: 1 | 2 | 3 | 4 | 5, x: number, y: number, h: number, stand: [number, number]) => ({
  id: `voyageur${i}`, rect: [x - 90, y - h, 190, h] as [number, number, number, number], stand, verbs: {
    look: [si('trie', [`${'aijld'[i - 1]}:v${i}.merci`], [`n:v${i}.regard`])],
    talk: [si('trie', [`${'aijld'[i - 1]}:v${i}.merci`], [`${'aijld'[i - 1]}:v${i}.parle`, `n:v${i}.geste`])],
  },
  items: { morceaux: [{ talk: 'tri' }] as Step[], _: [`${'aijld'[i - 1]}:v${i}.objet`] },
});

export const scenes: Record<string, SceneSpec> = {
  tour2: {
    art: 'tour', music: 'place', walk: [300, 1190, 1960, 1400], depth: [0.78, 0.9], enter: { start: [900, 1390], poli: [660, 1395], presse: [1150, 1398], reste: [1030, 1260], bureau: [1960, 1240] }, pipe: bouches.tour,
    actors: { ...voyageurs, borne, vigile, poli: frere('poli', 'tour2', [660, 1395]), presse: frere('presse', 'tour2', [1150, 1398]), menteur: frere('menteur', 'tour2', [900, 1390]) },
    props: [{ image: 'pupitre' }], labels: panneaux.tour,
    hotspots: [
      {
        id: 'cabine', rect: [860, 400, 340, 690], stand: [1030, 1220], verbs: {
          look: [chacun('cabine.reste')],
          use: [selon({
            poli: ['p:cabine.pardon', 'c:cabine.dame', { sfx: 'cabine' }, { go: 'colombe' }, 'k:colombe.entrez', { note: 'dame' }],
            presse: [{ sfx: 'cabine' }, 'n:cabine.traverse', 'r:cabine.arrete', 'c:cabine.pas_arrete'],
            menteur: ['c:cabine.ou', { talk: 'destination' }],
          })],
        },
        items: { _: ['c:cabine.objet'] },
      },
      { id: 'tableau', rect: [1750, 400, 620, 240], stand: [1900, 1210], verbs: { look: [chacun('tableau.reste')] }, items: { _: [chacun('haut.objets')] } },
      voyageur(1, 150, 1350, 560, [320, 1395]), voyageur(2, 380, 1300, 530, [520, 1350]), voyageur(3, 560, 1250, 500, [720, 1300]), voyageur(4, 1330, 1236, 490, [1180, 1290]), voyageur(5, 1490, 1290, 520, [1330, 1380]),
      {
        id: 'borne', rect: [1610, 560, 230, 830], stand: [1450, 1398], verbs: { look: [chacun('borne.regard3')], talk: [vary('borne2', ['b:borne2.bonjour'], ['b:borne2.encore']), { talk: 'borne2' }] },
        items: { etiquette_nom: ['b:borne2.etiquette_nom'], morceaux: ['b:borne2.morceaux'], lestee: ['b:borne2.lestee'], _: ['b:borne.objet'] },
      },
      {
        id: 'ascenseur', rect: [2030, 480, 220, 600], stand: [1880, 1240], verbs: {
          look: [si('trie', [chacun('ascenseur.regard2')], ['v:ascenseur.panne'])],
          use: [si('trie', [selon({
            poli: ['p:ascenseur.deranger'], presse: [{ sfx: 'patins' }, 'r:ascenseur.monte', 'n:ascenseur.redescend'],
            menteur: [si('elle', [{ sfx: 'ding' }, { go: 'bureau' }, vary('bureau', ['n:bureau.salle', 'g:bureau.recu'], ['g:bureau.encore'])], ['m:ascenseur.rien'])],
          })], ['v:ascenseur.panne'])],
        },
        items: { _: ['v:vigile.objet2'] },
      },
      {
        id: 'tube', rect: [215, 780, 170, 210], stand: [420, 1210], verbs: { look: ['n:tube.regard2'], use: [selon({ poli: [{ talk: 'tube2_poli' }], presse: ['r:tube.rien_presse'], menteur: ['m:tube.ligne_menteur'] })] },
        items: { etiquette: [{ talk: 'envoi_etiquette' }], etiquette_nom: [{ talk: 'envoi_nom' }], morceaux: [si('is:presse', ['r:tube.morceaux_presse'], [{ talk: 'envoi_morceaux' }])], _: ['m:tube.garder'] },
      },
    ],
  },

  reste: {
    music: 'menteur', walk: [240, 1190, 2200, 1400], depth: [0.76, 0.9], enter: { tour2: [480, 1300], scrupule: [900, 1390] }, pipe: bouches.reste,
    actors: { balthazar: { rig: 'balthazar', at: [1430, 1390], scale: 1.0, head: 1110, shadow: 240, mirror: true } },
    props: [{ image: 'barque', when: '!bateau' }, { image: 'chaussure_vide', when: 'bateau & !chausse' }, { image: 'parapluie_barque', when: 'bateau' }],
    labels: [
      { key: 'panneau.juste', at: [2010, 928], size: 28, width: 130, when: '!bateau' }, { key: 'panneau.mais_bon', at: [2168, 958], size: 24, width: 112, angle: 4, when: '!bateau' },
      { key: 'panneau.juste', at: [2310, 1048], size: 22, width: 98, when: 'bateau' }, { key: 'panneau.mais_bon', at: [2430, 1064], size: 19, width: 88, angle: 4, when: 'bateau' },
    ],
    hotspots: [
      exit('retour_hall', [120, 630, 350, 500], [330, 1230], [{ sfx: 'cabine' }, { go: 'tour2' }], 'm:retour_hall.regard', 'm:retour_hall.objet'),
      {
        id: 'parapluies', rect: [470, 700, 330, 270], stand: [640, 1210], verbs: {
          look: ['m:parapluies.regard'], take: [si('bateau', ['m:parapluies.assez'], [si('nomme', [si('has:parapluie', ['m:parapluies.deja'], ['z:parapluies.un', { give: 'parapluie' }])], ['z:balthazar.pas_touche', { set: 'refus' }])])],
        },
        items: { _: ['z:collines.objet'] },
      },
      {
        id: 'sourcils', rect: [1590, 690, 330, 290], stand: [1700, 1210], verbs: {
          look: ['m:sourcils.regard'], take: [si('pris', ['z:sourcils.deja'], [si('nomme', ['z:sourcils.prenez', { give: 'morceaux' }, { set: 'pris' }, { note: 'morceaux' }], ['z:balthazar.pas_touche', { set: 'refus' }])])],
        },
        items: { _: ['z:collines.objet'] },
      },
      {
        id: 'chaussure', rect: [1890, 890, 350, 240], stand: [1980, 1230], verbs: {
          look: [si('chausse', ['m:chaussure.flaque'], ['m:chaussure.regard', 'm:chaussure.marque', { note: 'chaussure' }])],
          talk: [si('chausse', ['m:chaussure.flaque'], [si('bateau', [{ talk: 'fins' }], ['f:chaussure.rame'])])],
          take: [si('chausse', ['m:chaussure.flaque'], [si('bateau', ['f:chaussure.finissez', { talk: 'fins' }], [si('nomme', ['f:chaussure.habitee'], ['z:balthazar.pas_touche', { set: 'refus' }])])])],
        },
        items: { parapluie: [si('bateau', ['f:chaussure.finissez', { talk: 'fins' }], ['n:chaussure.demenage', { sfx: 'plouf' }, { lose: 'parapluie' }, { set: 'bateau' }, 'f:chaussure.finissez', { talk: 'fins' }])], scrupule: ['f:chaussure.scrupule'], _: ['f:chaussure.objet'] },
      },
      {
        id: 'balthazar', rect: [1270, 330, 310, 1050], stand: [1080, 1395], verbs: { look: ['m:balthazar.regard', 'm:balthazar.regard2'], talk: [vary('balthazar', ['z:balthazar.bonjour'], ['z:balthazar.encore']), { talk: 'balthazar' }] },
        items: {
          etiquette: [si('nom', ['z:balthazar.vide'], ['z:balthazar.vide0'])],
          etiquette_nom: ['z:balthazar.lit', 'n:balthazar.accroche', { lose: 'etiquette_nom' }, { set: 'nomme' }, 'z:balthazar.a_moi', 'z:balthazar.servez', { note: 'nomme' }],
          scrupule: ['z:balthazar.scrupule'], chaussure: ['z:balthazar.chaussure'], lestee: ['z:balthazar.lestee'], _: ['z:balthazar.objet'],
        },
      },
      {
        id: 'tubes', rect: [720, 0, 1000, 210], stand: [900, 1210], verbs: { look: ['m:tubes.regard', 'n:tubes.crache'], use: ['m:tube.ligne_menteur'] },
        items: { etiquette: [{ talk: 'envoi_etiquette' }], morceaux: [{ talk: 'envoi_morceaux' }], _: ['m:tube.garder'] },
      },
    ],
  },

  // Gros plan : le pied, la chaussure, le caillou.
  scrupule: { music: 'silence', walk: [0, 1300, 2560, 1400], depth: [1, 1], enter: { reste: [900, 1390] }, close: [900, 330], actors: {}, props: [], labels: [], hotspots: [] },

  colombe: {
    music: 'poli', walk: [260, 1190, 760, 1380], depth: [0.8, 0.9], enter: { tour2: [560, 1360] }, pipe: bouches.colombe,
    actors: { colombe: { rig: 'colombe', at: [2060, 1400], scale: 1.3, head: 690, shadow: 180, mirror: true } }, props: [], labels: panneaux.colombe,
    hotspots: [
      {
        id: 'colombe', rect: [1880, 560, 360, 860], stand: [740, 1370], verbs: { look: ['p:colombe.regard'], talk: [si('dine', [vary('colombe', ['k:colombe.mangez'], ['k:colombe.reprenez']), { talk: 'colombe' }], ['k:colombe.asseyez'])] },
        items: { _: ['k:colombe.objet'] },
      },
      {
        id: 'table', rect: [820, 1030, 520, 400], stand: [740, 1370], verbs: { look: ['p:table.regard'], use: [si('dine', ['p:table.assis'], ['n:diner.fume', 'k:diner.contretemps', { set: 'dine' }, { note: 'assiettes' }, { talk: 'colombe' }])] },
        items: { _: ['p:table.objet'] },
      },
      { id: 'rond', rect: [1370, 960, 210, 200], stand: [750, 1370], verbs: { look: [si('dine', ['p:rond.regard', { set: 'rond' }, { note: 'rond' }], ['p:rond.loin'])], take: ['p:rond.prendre'] }, items: { _: ['p:table.objet'] } },
      { id: 'horloge', rect: [810, 180, 300, 300], stand: [720, 1220], verbs: { look: ['p:horloge2.regard', { sfx: 'hesite' }, 'n:horloge2.tremble'] }, items: { _: ['p:horloge.objet'] } },
      { id: 'portraits', rect: [1790, 455, 460, 160], stand: [750, 1300], verbs: { look: ['p:portraits.regard'] }, items: { _: ['p:table.objet'] } },
      {
        id: 'tube', rect: [60, 940, 170, 150], stand: [290, 1250], verbs: { look: ['p:tube.colombe'], use: [{ talk: 'tube2_poli' }] },
        items: { etiquette: ['p:tube.vierge'], etiquette_nom: [{ talk: 'envoi_nom' }], _: ['p:tube.vierge'] },
      },
    ],
  },

  bureau: {
    music: 'menteur', walk: [240, 1190, 1080, 1400], depth: [0.8, 0.9], enter: { tour2: [560, 1390] }, pipe: bouches.bureau,
    actors: { gaspard: { rig: 'gaspard', at: [1490, 1390], scale: 1, head: 1040, shadow: 0 } }, props: [], labels: panneaux.bureau,
    hotspots: [
      exit('descendre', [0, 1130, 220, 310], [290, 1370], [{ sfx: 'ding' }, { go: 'tour2' }], 'm:descendre.regard', 'm:descendre.objet'),
      {
        id: 'gaspard', rect: [1330, 340, 340, 690], stand: [1040, 1360], verbs: { look: ['m:gaspard2.regard'], talk: [vary('gaspard2', ['g:gaspard2.bonjour'], ['g:gaspard2.encore']), { talk: 'gaspard2' }] },
        items: { lestee: ['m:gaspard2.lestee', 'n:gaspard2.plus_la'], _: ['g:gaspard2.objet'] },
      },
      { id: 'trophees', rect: [1860, 890, 270, 150], stand: [1060, 1300], verbs: { look: ['m:trophees.regard', 'g:trophees.reponse'] }, items: { _: ['g:gaspard2.objet'] } },
      { id: 'affiche', rect: [2270, 330, 260, 300], stand: [1070, 1230], verbs: { look: ['m:affiche.regard', 'n:affiche.loupe'] }, items: { _: ['g:gaspard2.objet'] } },
      { id: 'fenetre', rect: [300, 90, 1000, 700], stand: [700, 1210], verbs: { look: ['m:fenetre.regard'] }, items: { _: ['m:haut.objet'] } },
      { id: 'tube', rect: [60, 950, 190, 150], stand: [300, 1250], verbs: { look: ['m:tube.bureau'], use: ['m:tube.bureau2'] }, items: { _: ['m:tube.garder'] } },
    ],
  },

  // Le Poli rappelle : on écoute depuis le bureau.
  appel: {
    art: 'bureau', music: 'silence', walk: [0, 1300, 2560, 1400], depth: [1, 1], enter: { colombe: [600, 1390] }, close: [150, 980], pipe: bouches.bureau, props: [], hotspots: [], labels: panneaux.bureau,
    actors: { gaspard: { rig: 'gaspard', at: [1490, 1390], scale: 1, head: 1040, shadow: 0 }, menteur: { rig: 'menteur', at: [760, 1390], scale: 0.9, head: 960 } },
  },
};

/** Le tri : cinq morceaux, cinq voyageurs. Une fois rendu, un morceau et son voyageur quittent la planchette. Les deux derniers sont au fond de la caisse. */
const tri: Choice[] = perdus.flatMap((m, i) => [1, 2, 3, 4, 5].map((v): Choice => ({
  id: `${m}_${v}`, pick: [m, `v${v}`], when: `!t${i + 1} & !t${v}${i > 2 ? ' & t1 & t2 & t3' : ''}`,
  steps: v === i + 1 ? [
    'r:tri.tenez', `${'aijld'[i]}:v${v}.retrouve`, { set: `t${v}` },
    si('t1 & t2 & t3 & t4 & t5', [{ talk: null }, { lose: 'morceaux' }, { set: 'trie' }, 'd:tri.etage', 'r:tri.dessous', { give: 'mot' }, { note: 'mot' }, { news: 'menteur' }]),
  ] : ['r:tri.tenez', `${'aijld'[v - 1]}:v${v}.pas_a_moi`],
})));
/** Trois phrases commencées, trois fins qui rament. */
const fins: Choice[] = ([['verre', 'gateau', 'moderne'], ['verre', 'gateau', 'moderne'], ['verre', 'gateau', 'moderne']] as const).flatMap((row, i) => row.map((e, j): Choice => ({
  id: `d${i + 1}_${e}`, pick: [`d${i + 1}`, e], when: `!f${i + 1} & !f${j + 1}`,
  steps: i === j ? [`f:fins.${e}`, { set: `f${i + 1}` }, si('f1 & f2 & f3', [{ talk: null }, 'n:fins.partent', { give: 'chaussure' }, { set: 'chausse' }, 'm:fins.pointure', { note: 'pointure' }])] : [`f:fins.d${i + 1}_${e}`],
})));
const otee: Step[] = [{ talk: null }, 'n:elle.ote', { note: 'souviens' }, { set: 'elle' }, { go: 'reste' }, 'z:elle.rien_dit'];

export const dialogues: Record<string, Dialogue> = {
  destination: {
    with: 'cabine', choices: [
      { id: 'sais', fib: true, steps: [{ talk: null }, 'c:destination.sais', { sfx: 'cabine' }, { go: 'reste' }, si('vu_reste', [], ['n:reste.plaine', 'z:reste.fermes', 'm:reste.entier', 'z:reste.aussi', 'm:reste.fait', 'z:reste.coutures', { set: 'vu_reste' }, { note: 'balthazar' }])] },
      { id: 'perdu', steps: ['c:destination.perdu'] },
      { id: 'reste', steps: ['c:destination.reste'] },
    ],
  },
  borne2: {
    with: 'borne', choices: [
      { id: 'reste', steps: ['b:borne2.plan', { note: 'plan' }] },
      { id: 'gaspard', steps: ['b:borne2.etage'] },
      { id: 'liftier', when: '!trie', steps: ['b:borne2.liftier'] },
    ],
  },
  balthazar: {
    with: 'balthazar', choices: [
      { id: 'prendre', when: '!nomme', steps: ['z:balthazar.pas_touche', { set: 'refus' }] },
      { id: 'etiquettes', when: 'refus & !nomme', steps: ['z:balthazar.onze', 'z:balthazar.aucune', { set: 'onze' }, { note: 'onze' }] },
      { id: 'nom', when: 'onze & !nomme', steps: ['z:balthazar.nom', { set: 'nom' }, { note: 'nom' }] },
      { id: 'gaspard', steps: ['z:balthazar.gaspard'] },
      { id: 'entier', fib: true, steps: ['z:balthazar.entier'] },
    ],
  },
  tri: { with: 'voyageur3', grid: 'paires', choices: tri },
  fins: { with: 'balthazar', grid: 'paires', choices: fins },
  elle: {
    with: 'balthazar', stay: true, choices: [
      { id: 'amie', fib: true, steps: ['z:elle.amie', ...otee] },
      { id: 'sais_plus', fib: true, steps: ['z:elle.sais_plus', ...otee] },
      { id: 'oter', quiet: true, steps: otee },
    ],
  },
  colombe: {
    with: 'colombe', choices: [
      { id: 'heure', steps: ['k:diner.huit_heures', 'n:diner.aiguille', { set: 'heure' }] },
      { id: 'depuis', when: 'heure', steps: ['n:diner.rond', 'k:diner.chaud', { set: 'depuis' }, { note: 'moins_le_quart' }] },
      { id: 'gaspard', when: 'rond & depuis', steps: ['k:colombe.fils', 'k:colombe.tout_de_suite', { set: 'mere' }, { note: 'mere' }, { news: 'menteur' }] },
      { id: 'croute', steps: ['k:colombe.croute'] },
    ],
  },
  gaspard2: {
    with: 'gaspard', choices: [
      { id: 'vite', steps: ['g:gaspard2.vite', 'n:gaspard2.vite2'] },
      { id: 'chaussure', steps: ['g:gaspard2.chaussure'] },
      { id: 'mere', when: 'mere', steps: ['n:gaspard2.vrai', 'g:gaspard2.ponctuel', 'm:gaspard2.pour_une_fois', { set: 'dit_mere' }, { note: 'dit_mere' }, { news: 'poli' }] },
      { id: 'pdg', fib: true, steps: ['g:gaspard2.pdg'] },
    ],
  },
  tube2_poli: {
    with: 'tube', choices: [
      { id: 'coucou', steps: ['m:tube.courant_menteur', 'r:tube.courant_presse'] },
      {
        id: 'citer', when: 'dit_mere', steps: [{ talk: null }, { go: 'appel' }, 'g:appel.allo', 'p:appel.dit_que', 'n:appel.pale', 'g:appel.gratin', 'm:appel.demander', { note: 'gratin' }, { act: 'acte3' }],
      },
    ],
  },
  envoi_etiquette: destinataires({ poli: envoi('etiquette', 'poli', 'p:envoi.etiquette_poli'), presse: retour('r:envoi.etiquette_presse') }),
  envoi_nom: destinataires({ presse: retour('r:envoi.nom_presse'), menteur: envoi('etiquette_nom', 'menteur', 'm:envoi.nom_menteur') }),
  envoi_morceaux: destinataires({ poli: retour('p:envoi.morceaux_poli'), presse: envoi('morceaux', 'presse', 'r:envoi.morceaux_presse') }),
};

export const items: Record<string, ItemSpec> = {
  etiquette: {
    look: [si('is:poli', ['p:objet.etiquette_poli'], ['m:objet.etiquette_regard'])],
    use: [si('is:poli', [si('nom', [{ sfx: 'plume' }, { lose: 'etiquette' }, { give: 'etiquette_nom' }, 'p:etiquette.ecrit', { note: 'ecrit' }], ['p:etiquette.qui'])], [si('nom', [{ sfx: 'plume' }, 'm:etiquette.penche', 'n:etiquette.efface'], ['m:etiquette.moi'])])],
  },
  etiquette_nom: { look: [si('is:poli', ['p:objet.nom_poli'], ['m:objet.nom_menteur'])] },
  parapluie: { look: ['m:objet.parapluie_regard'], use: ['m:objet.parapluie_ouvrir'] },
  morceaux: { look: [si('is:presse', ['r:objet.morceaux_presse'], ['m:objet.morceaux_regard'])] },
  chaussure: { look: ['m:objet.chaussure_regard'], use: ['m:objet.chaussure_enfiler'] },
  lestee: {
    look: [si('is:presse', ['r:objet.lestee_presse'], ['m:objet.lestee_regard'])],
    use: [si('elle', [si('is:presse', ['r:objet.lestee_presse2'], ['m:objet.lestee_jamais'])], [si('in:reste', [
      'n:caillou.enfile', { sfx: 'caillou' }, { set: 'porte' }, { go: 'scrupule' }, 'm:caillou.scrupule', { lie: 'scrupule' }, 'n:caillou.un_pas', 'm:caillou.vieux', 'z:caillou.pensez', 'm:caillou.elle', { note: 'elle' }, 'n:caillou.taisent', 'z:caillou.qui', { talk: 'elle' },
    ], ['m:objet.lestee_assis'])])],
  },
  mot: { look: [si('is:poli', ['p:objet.mot_poli'], ['r:objet.mot_regard'])] },
};
export const combos: Record<string, Step[]> = {
  'chaussure+scrupule': [{ sfx: 'caillou' }, { lose: 'chaussure' }, { lose: 'scrupule' }, { give: 'lestee' }, 'm:combo.lestee', { note: 'essayer' }],
  'etiquette+_': ['m:combo.rien'], 'etiquette_nom+_': ['m:combo.rien'], 'parapluie+_': ['m:combo.parapluie'], 'morceaux+_': ['m:combo.morceaux'], 'chaussure+_': ['m:combo.chaussure'], 'lestee+_': ['m:combo.lestee_objet'], 'mot+_': ['r:combo.mot'],
};
