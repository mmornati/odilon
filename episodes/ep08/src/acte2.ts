/**
 * Acte 2 : le dernier propriétaire récalcitrant. Odilon s'assied du mauvais côté du bureau, et ses excuses lui reviennent,
 * dites par d'autres. Puis on entre dans la boîte, et l'on rejoue la phrase.
 */
import type { ActorSpec, Choice, Dialogue, ItemSpec, SceneSpec, StartSpec, Step } from '@odilon/engine/core';
import { exit, panneaux, si, vary } from './outils.ts';

export const depart: StartSpec = {
  scene: 'bureau2', items: ['lorgnette', 'aller', 'recus'], flags: ['a2', 'manche'], lies: ['complet', 'personne'],
  script: ['q:chaise.nom', 'o:chaise.connaissez', 'q:chaise.tous', 'q:chaise.asseyez', 'o:chaise.basse', 'q:chaise.modele', { note: 'asseoir' }],
};

const quittance = (when?: string): ActorSpec => ({ rig: 'quittance', at: [1580, 1480], scale: 1, head: 1150, shadow: 0, mirror: true, ...(when ? { when } : {}) });
/** L'excuse en cours, dite par Odilon sans qu'on la lui ait demandée. */
export const EXCUSES = ['longtemps', 'jamais', 'oublie', 'tard'] as const;
/** Le seul reçu qui répond à chacune. */
export const REPONSES = { longtemps: 'grimbert', jamais: 'rose', oublie: 'paulette', tard: 'gaspard' } as const;
export const RECUS = ['grimbert', 'rose', 'philomene', 'hortense', 'paulette', 'craque', 'gaspard'] as const;
const suite: Record<(typeof EXCUSES)[number], Step[]> = {
  longtemps: [{ sfx: 'papier' }, 'q:excuse.grimbert', 'o:excuse.different', 'q:excuse.en_quoi', 'o:excuse.autre', 'n:excuse.attend', { set: 'e_longtemps' }, 'o:excuse.jamais'],
  jamais: [{ sfx: 'papier' }, 'q:excuse.rose', 'm:excuse.baignoire', { set: 'e_jamais' }, 'o:excuse.oublie', 'n:excuse.crayon', 'q:excuse.qui', 'o:excuse.elle', { note: 'elle' }],
  oublie: [{ sfx: 'papier' }, 'q:excuse.paulette', 'o:excuse.oublie_moi', { set: 'e_oublie' }, 'o:excuse.tard', 'n:excuse.horloge'],
  tard: [{ sfx: 'papier' }, 'q:excuse.gaspard', 'o:excuse.quart', 'q:excuse.boite', { set: 'e_tard' }, { note: 'boite' }, { talk: null }, { go: 'dernier2' }, 'n:petite.genoux'],
};
/** Rejouer l'excuse en cours, quand on revient au formulaire. */
const excuse: Step = si('e_oublie', ['o:excuse.tard'], [si('e_jamais', ['o:excuse.oublie'], [si('e_longtemps', ['o:excuse.jamais'], ['o:excuse.longtemps'])])]);
const poser = (recu: (typeof RECUS)[number]): Choice => {
  const faux: Step[] = [`q:faux.${recu}`];
  const juste = (e: (typeof EXCUSES)[number]) => (REPONSES[e] === recu ? suite[e] : faux);
  return { id: recu, steps: [si('e_oublie', juste('tard'), [si('e_jamais', juste('oublie'), [si('e_longtemps', juste('jamais'), juste('longtemps'))])])] };
};

const chaise: Step[] = [
  si('decouvert', [si('nature', [
    { set: 'assis' }, 'n:chaise.assis', { go: 'assis' }, 'n:excuse.digne', 'o:excuse.longtemps', { note: 'excuses' }, { talk: 'recus' },
  ], ['n:chaise.assis_vite', 'q:chaise.nature', 'o:chaise.sais_pas', 'q:chaise.lire', { set: 'veut_nature' }, { note: 'nature' }])], ['n:chaise.debout', { note: 'debout' }]),
];

export const scenes: Record<string, SceneSpec> = {
  bureau2: {
    art: 'bureau', music: 'bureau_nuit', walk: [330, 1190, 940, 1400], depth: [0.76, 0.86], enter: { start: [900, 1390], dernier2: [520, 1390] }, labels: panneaux.bureau,
    actors: { quittance: quittance() }, props: [{ image: 'chaise' }, { image: 'casquette', when: 'decouvert', top: true }],
    hotspots: [
      exit('sortir', [0, 1140, 230, 300], [360, 1390], [{ go: 'dernier2' }], 'o:sortir.regard', 'o:porte.objet'),
      { id: 'chaise', rect: [430, 850, 420, 460], stand: [780, 1390], verbs: { look: ['o:chaise.regard'], use: chaise }, items: { _: ['o:chaise.objet'] } },
      { id: 'plaque', rect: [840, 140, 580, 110], stand: [900, 1210], verbs: { look: ['n:plaque.regard', 'o:plaque.main', { set: 'plaque' }, { note: 'plaque' }] }, items: { _: ['o:plaque.objet'] } },
      {
        id: 'bureau', rect: [1060, 985, 300, 440], stand: [930, 1395], verbs: { look: [si('decouvert', ['o:bureau.regard2'], ['o:bureau.regard'])], use: [si('decouvert', ['q:bureau.assez'], [{ talk: 'poser' }])] },
        items: { recus: ['q:bureau.recus'], _: ['q:bureau.objet'] },
      },
      {
        id: 'quittance', rect: [1390, 380, 360, 590], stand: [930, 1395], verbs: { look: ['o:quittance.regard', 'n:quittance.crayons'], talk: [vary('quittance', ['q:quittance.vous'], ['q:quittance.encore']), { talk: 'quittance' }] },
        items: { recus: ['q:bureau.recus'], lorgnette: ['q:quittance.lorgnette'], aller: ['n:quittance.ticket', 'q:quittance.aller'], _: ['q:bureau.objet'] },
      },
      { id: 'photo', rect: [1690, 130, 270, 310], stand: [930, 1210], verbs: { look: ['o:photo.regard'], use: ['q:photo.non'] }, items: { _: ['q:photo.non'] } },
      { id: 'plante', rect: [2060, 690, 310, 290], stand: [930, 1395], verbs: { look: ['o:plante.regard', { mood: 'mensonge' }, 'o:plante.jolie', { mood: 'poli' }] }, items: { _: ['o:plante.objet'] } },
      { id: 'horloge', rect: [505, 145, 270, 270], stand: [640, 1210], verbs: { look: ['o:horloge.regard'] }, items: { _: ['o:horloge.objet'] } },
      { id: 'tubes', rect: [100, 20, 270, 690], stand: [360, 1210], verbs: { look: ['o:tubes.regard'], use: ['q:tubes.non'] }, items: { _: ['q:tubes.non'] } },
    ],
  },

  // Assis : la chaise est si basse que l'on ne voit plus que le formulaire.
  assis: {
    art: 'bureau', music: 'bureau_nuit', walk: [0, 1190, 2560, 1400], depth: [0.9, 0.9], enter: { bureau2: [640, 1400] }, close: [640, 560], labels: panneaux.bureau,
    actors: { odilon_assis: { rig: 'odilon_assis', at: [640, 1500], scale: 0.94, head: 960, shadow: 0, dress: [{ piece: 'casquette', hide: true }] }, menteur: { rig: 'menteur', at: [180, 1480], scale: 0.8, head: 960, shadow: 0 }, quittance: quittance() },
    props: [{ image: 'chaise' }, { image: 'chaise_avant', z: 1600 }, { image: 'casquette', top: true }, { image: 'formulaire', top: true }],
    hotspots: [
      { id: 'formulaire', rect: [1130, 930, 330, 90], stand: [640, 1400], verbs: { look: ['n:formulaire.regard'], use: [excuse, { talk: 'recus' }] }, items: { recus: [excuse, { talk: 'recus' }], _: ['q:formulaire.objet'] } },
      { id: 'quittance', rect: [1390, 380, 360, 540], stand: [640, 1400], verbs: { look: ['o:quittance.regard2'], talk: [excuse, { talk: 'recus' }] }, items: { recus: [excuse, { talk: 'recus' }], _: ['q:formulaire.objet'] } },
      { id: 'menteur', rect: [20, 660, 290, 780], stand: [640, 1400], verbs: { look: ['o:menteur.regard'], talk: [vary('menteur2', ['m:menteur.crayons'], ['m:menteur.debout'])] }, items: { _: ['m:menteur.objet'] } },
      { id: 'horloge', rect: [505, 145, 270, 270], stand: [640, 1400], verbs: { look: ['o:horloge.regard'] }, items: { _: ['o:horloge.objet'] } },
      { id: 'photo', rect: [1690, 130, 270, 310], stand: [640, 1400], verbs: { look: ['o:photo.regard'], use: ['q:photo.non'] }, items: { _: ['q:photo.non'] } },
    ],
  },

  dernier2: {
    art: 'dernier', music: 'boite_zero', walk: [260, 1190, 2380, 1400], depth: [0.74, 0.88], enter: { bureau2: [560, 1390], assis: [1240, 1300], etiquette: [1130, 1250], depot: [1270, 1330] }, pipe: [1480, 860], labels: panneaux.dernier,
    actors: { quittance_lampe: { rig: 'quittance_veille', at: [2080, 1390], scale: 0.9, head: 1190, mirror: true, when: 'sorti' } }, props: [{ image: 'boite' }],
    hotspots: [
      exit('revenir', [0, 1140, 230, 300], [300, 1380], [si('e_tard', ['o:petite.pas_partir'], [{ go: 'bureau2' }])], 'o:revenir2.regard', 'o:porte.objet'),
      {
        id: 'etiquette', rect: [1100, 835, 200, 150], stand: [1130, 1250], verbs: { look: [si('nature', ['n:etiquette.lue'], ['o:etiquette.grattee', { note: 'grattee' }])] },
        items: { lorgnette: [si('nature', ['n:etiquette.lue'], [{ talk: 'lorgnette' }])], _: ['o:etiquette.objet'] },
      },
      {
        id: 'petite_porte', rect: [1395, 845, 175, 290], stand: [1290, 1290], verbs: { look: ['o:petite.serrure', { note: 'serrure' }], talk: [si('e_tard', ['z:boite.qui', { talk: 'qui' }], ['z:boite.qui', 'n:petite.avant'])], use: ['n:petite.fermee'] },
        items: {
          aller: [si('e_tard', [
            { sfx: 'papier' }, 'n:petite.glisse', { lose: 'aller' }, { sfx: 'composteur' }, 'z:petite.enfant', { set: 'dedans' }, { go: 'dedans', by: 'lorgnette' }, 'n:dedans.tiede', 'o:dedans.poussiere', 'm:dedans.non', 'n:dedans.vraie', { note: 'dedans' },
          ], ['z:boite.qui', 'o:petite.pas_encore'])], lorgnette: ['o:petite.lorgnette'], recus: ['z:petite.recus'], _: ['z:boite.qui'],
        },
      },
      { id: 'carton', rect: [1050, 640, 640, 190], stand: [1160, 1250], verbs: { look: ['o:carton.regard'], use: ['o:carton.ouvrir'] }, items: { _: ['o:carton.objet'] } },
    ],
  },

  etiquette: {
    music: 'boite_zero', walk: [0, 1190, 2560, 1400], depth: [1, 1], enter: { dernier2: [1280, 1300] }, close: [560, 300], actors: {}, props: [], hotspots: [],
    labels: [
      { key: 'panneau.etiquette1', at: [1280, 560], size: 92, width: 1300, angle: -1, hand: true, wear: 0.25, color: '#5a3a5a' }, { key: 'panneau.etiquette2', at: [1280, 690], size: 92, width: 1300, angle: -1, hand: true, wear: 0.25, color: '#5a3a5a' },
      { key: 'panneau.etiquette3', at: [1280, 820], size: 82, width: 1400, angle: -1, hand: true, wear: 0.25, color: '#5a3a5a' },
    ],
  },

  dedans: {
    music: 'boite_entiere', walk: [300, 1190, 2200, 1400], depth: [0.76, 0.88], enter: { dernier2: [560, 1390] }, props: [], actors: {},
    labels: [{ key: 'panneau.attente', at: [1290, 243], size: 46, width: 500, color: '#fbf6e8' }, { key: 'panneau.seule', at: [1290, 303], size: 38, width: 500, color: '#fbf6e8' }, { key: 'panneau.sortie', at: [2080, 294], size: 42, width: 230, color: '#fbf6e8' }],
    hotspots: [
      { id: 'coussin', rect: [920, 920, 250, 100], stand: [860, 1240], verbs: { look: ['o:coussin.regard', 'n:coussin.soirs', { note: 'coussin' }] }, items: { _: ['o:coussin.objet'] } },
      { id: 'lampe', rect: [1210, 730, 180, 250], stand: [1480, 1240], verbs: { look: ['o:lampe.regard'], use: ['m:lampe.non'] }, items: { _: ['m:lampe.non'] } },
      { id: 'marques', rect: [310, 460, 490, 270], stand: [560, 1210], verbs: { look: ['o:marques.regard'] }, items: { _: ['o:marques.objet'] } },
      { id: 'attente', rect: [1010, 200, 560, 160], stand: [1290, 1210], verbs: { look: ['o:attente.regard'] }, items: { _: ['o:attente.objet'] } },
      exit('decor', [1890, 330, 380, 710], [1960, 1220], [
        'n:decor.entre', { go: 'scene' }, 'n:scene.papier', 'n:scene.coupe', 'n:scene.fille', { sfx: 'casse' }, 'n:scene.moustache', 'y:scene.qui', { set: 'enfant' }, { talk: 'enfant' },
      ], 'o:decor.regard', 'o:decor.objet'),
    ],
  },

  // Bobard, un jour d'été. L'état « enfant » : une phrase est barrée, l'autre est la seule possible.
  scene: {
    music: 'muet', walk: [0, 1190, 2560, 1400], depth: [1, 1], enter: { dedans: [1280, 1390] }, close: [1700, 560], pipe: [1280, 330], props: [], hotspots: [],
    labels: [{ key: 'panneau.concours', at: [1140, 252], size: 60, width: 620, color: '#a8322f' }],
    actors: {
      odenfant: { rig: 'odenfant', at: [1760, 1390], scale: 1.62, head: 730, shadow: 140, mirror: true, dress: [{ piece: 'bras-mouchoir', hide: true }], when: '!dit_elle' },
      odenfant_montre: { rig: 'odenfant_montre', at: [1760, 1390], scale: 1.62, head: 730, shadow: 140, mirror: true, when: 'dit_elle' }, constance: { rig: 'constance', at: [860, 1390], scale: 1.62, head: 660, shadow: 140, when: '!emmenee' },
    },
  },
  depot: {
    music: 'boite_zero', walk: [0, 1190, 2560, 1400], depth: [1, 1], enter: { scene: [980, 1400] }, close: [980, 420], hotspots: [], labels: [{ key: 'panneau.depots', at: [1540, 1016], size: 66, width: 400, color: '#fbf6e8', z: 1101 }],
    actors: { constance: { rig: 'constance', at: [1420, 1010], scale: 1.42, head: 660, shadow: 0, mirror: true }, odenfant: { rig: 'odenfant', at: [960, 1410], scale: 1.42, head: 730, shadow: 150, dress: [{ piece: 'bras-mouchoir', hide: true, when: 'pose' }] } },
    props: [{ image: 'comptoir_depot', z: 1100 }, { image: 'depose', when: 'pose', z: 1101 }],
  },
};

export const dialogues: Record<string, Dialogue> = {
  poser: {
    with: 'quittance', choices: [
      { id: 'coude', quiet: true, steps: ['n:poser.coude'] },
      { id: 'sacoche', quiet: true, steps: ['n:poser.sacoche'] },
      { id: 'casquette', when: 'plaque', quiet: true, steps: [{ talk: null }, { set: 'decouvert' }, 'n:poser.casquette', 'q:poser.merci', { note: 'decouvert' }] },
    ],
  },
  quittance: {
    with: 'quittance', choices: [
      { id: 'boite', steps: ['q:quittance.boite'] },
      { id: 'lumiere', steps: ['q:quittance.lumiere'] },
      { id: 'crayon', steps: ['q:quittance.crayon', 'n:quittance.onze'] },
      { id: 'mensonge', when: 'nature', steps: ['q:quittance.mensonge'] },
    ],
  },
  lorgnette: {
    with: 'boite', choices: [
      { id: 'gros', quiet: true, steps: ['n:lorgnette.gros'] },
      {
        id: 'petit', quiet: true, steps: [
          { go: 'etiquette', by: 'lorgnette' }, 'n:lorgnette.petit', 'o:lorgnette.lire', 'm:lorgnette.moi', { set: 'nature' }, { note: 'mensonge' }, { go: 'dernier2', by: 'lorgnette' }, 'o:lorgnette.enfant',
        ],
      },
    ],
  },
  recus: { with: 'quittance', grid: 'cartes', choices: RECUS.map(poser) },
  qui: {
    with: 'boite', choices: [
      { id: 'agent', steps: ['n:qui.agent'] },
      { id: 'moi', steps: ['z:qui.moi'] },
      { id: 'facteur', quiet: true, steps: ['m:qui.facteur', 'n:qui.rien'] },
    ],
  },
  enfant: {
    with: 'odenfant', stay: true, choices: [
      { id: 'moi', shut: true, steps: [] },
      {
        id: 'elle', steps: [
          { talk: null }, { set: 'dit_elle' }, 'j:scene.elle', { sfx: 'rouge' }, 'n:scene.rouge', { sfx: 'rires' }, { sfx: 'bravo5' }, 'n:scene.salle', 'y:scene.effet', 'n:scene.retourne', { set: 'emmenee' }, { lie: 'elle' }, { dark: true },
          { go: 'depot' }, { dark: false }, 'n:depot.guichet', { set: 'pose' }, 'n:depot.mouchoir', 'j:depot.veux_plus', 'f:depot.nature', { dark: true }, 'n:depot.signe', { set: 'sorti' }, { go: 'dernier2' }, { dark: false },
          'n:sortie.reculons', 'n:sortie.manche', 'o:sortie.constance', 'q:sortie.cheveux', { act: 'acte3' },
        ],
      },
    ],
  },
};

const regard = (...ids: string[]) => Object.fromEntries(ids.map((i) => [i, { look: [`o:objet.${i}_regard`] } as ItemSpec]));
export const items: Record<string, ItemSpec> = regard('lorgnette', 'aller', 'recus');
export const combos: Record<string, Step[]> = {
  'aller+_': ['o:combo.aller'], 'recus+_': ['o:combo.recus'], 'lorgnette+_': ['o:combo.recus'], 'aller+lorgnette': ['o:combo.aller_lorgnette'], 'lorgnette+recus': ['o:combo.recus_lorgnette'],
};
