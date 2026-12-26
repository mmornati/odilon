/** Acte 1, seconde partie : la place, l'auberge et le beffroi. Même écriture que episode.ts. */
import type { Dialogue, Hotspot, ItemSpec, LieSpec, SceneSpec, StartSpec, Step } from '@odilon/engine/core';

const vary = (id: string, ...lines: Step[][]): Step => ({ turn: id, of: lines });
/** Reprend telles quelles des cibles d'un autre lieu : par son nom dans l'acte 1, ou directement. */
export const keep = (from: string | SceneSpec, ...ids: string[]): Hotspot[] => (typeof from === 'string' ? scenes[from]! : from).hotspots.filter((h) => ids.includes(h.id));
const SOIR = 'soir & !matin';

/** Le maire donne la clé dès que la harpe est faite et que la promesse est dite. */
const cle: Step[] = ['m:maire.politique', { give: 'cle' }, 'm:maire.monter', { note: 'cle' }];
const corde: Step[] = ['l:celestine.corde'];

/** Jouée une seule fois, en passant la porte. */
const accueil: Step[] = [
  'm:arrivee.1', 'o:arrivee.2', 'n:arrivee.3', 'm:arrivee.4', 'o:arrivee.5', 'm:arrivee.6', 'm:arrivee.7', { note: 'bal' },
];

export const arrivee: Step[] = [{ go: 'place' }, ...accueil];

/** La partie telle qu'elle est en arrivant ici par le chemin le plus court : « ?chapitre=village ». */
export const depart: StartSpec = {
  scene: 'place', from: 'porte', script: accueil,
  flags: ['horaire_pris', 'harpe_connue', 'descendue', 'accorde', 'encree', 'atteste', 'arretee', 'presente', 'attendu', 'ouverte'],
  items: ['battant', 'sandwich', 'etiquettes', 'mures', 'coupe_oeuf_accorde', 'attestation', 'montre_arretee'],
  lies: ['accordeur', 'apresmardi'], notes: ['mission', 'poteau', 'formulaire', 'montre', 'attendu'],
  said: ['barnabe/accordeur', 'montre/apresmardi'],
};

const nuit: Step[] = [
  'l:nuit.pain', { lose: 'pain' }, 'l:nuit.une', 'n:nuit.encoche', 'g:nuit.cloches', 'o:nuit.vue', 'g:nuit.dormez', 'o:nuit.oreiller',
  { dark: true }, { sfx: 'ronfle' }, 'n:nuit.pas', { lose: 'battant' }, 'n:nuit.odeur', { set: 'matin' }, { dark: false },
  'o:nuit.bonjour', 'o:nuit.legere', { mood: 'gene' }, 'o:nuit.inquiet', { sfx: 'pneumatique' }, 'o:nuit.oreiller2', 'q:nuit.formulaire', 'q:nuit.note', { mood: 'poli' },
  'l:nuit.dormi', 'o:nuit.fin', { act: 'acte2' },
];

export const scenes: Record<string, SceneSpec> = {
  place: {
    music: 'place',
    walk: [470, 1150, 2440, 1405],
    depth: [0.46, 0.78],
    enter: { porte: [1010, 1290], auberge: [2280, 1160], beffroi: [1208, 1160] },
    night: SOIR,
    actors: {
      honorine: { rig: 'honorine', at: [590, 1235], scale: 0.6, head: 700 },
      maire: { rig: 'maire', at: [1480, 1255], scale: 0.6, when: '!soir', head: 620 },
      philibert: { rig: 'philibert', at: [1960, 1225], scale: 0.57, when: '!soir', head: 660 },
    },
    props: [{ image: 'drap' }],
    labels: [
      { key: 'panneau.boulangerie', at: [312, 522], size: 46, width: 280, angle: -1.5, wear: 0.3 },
      { key: 'panneau.mardi_horloge', at: [1208, 522], size: 46, width: 132, angle: -2, color: '#a8322f', wear: 0.4 },
      { key: 'panneau.auberge', at: [1735, 890], size: 30, width: 112, angle: -2, wear: 0.3 },
    ],
    hotspots: [
      {
        id: 'boulangerie', rect: [0, 660, 440, 450], stand: [500, 1300],
        verbs: { look: ['o:boulangerie.regard'], take: ['h:boulangerie.prendre'] },
        items: { sandwich: ['h:boulangerie.sandwich'], _: ['o:boulangerie.objet'] },
      },
      {
        id: 'statue', rect: [670, 630, 260, 500], stand: [900, 1220],
        verbs: { look: ['o:statue.regard'], use: ['o:statue.drap'] },
        items: { etiquettes: ['o:statue.etiquette'], _: ['o:statue.objet'] },
      },
      {
        id: 'horloge', rect: [1070, 380, 276, 280], stand: [1180, 1250],
        verbs: { look: ['o:horloge.regard'] },
        items: { montre_arretee: ['o:horloge.montre'], _: ['o:horloge.objet'] },
      },
      {
        id: 'porte_beffroi', rect: [1090, 690, 236, 440], stand: [1208, 1160],
        verbs: {
          look: [{ if: 'beffroi_ouvert', then: ['o:pbeffroi.ouverte'], else: ['o:pbeffroi.regard'] }],
          use: [{ if: 'beffroi_ouvert', then: [{ if: 'soir', then: ['o:pbeffroi.soir'], else: [{ go: 'beffroi' }] }], else: ['o:pbeffroi.fermee', { note: 'beffroi' }] }],
        },
        items: {
          cle: ['o:pbeffroi.cle', { sfx: 'porte' }, { lose: 'cle' }, { set: 'beffroi_ouvert' }, { go: 'beffroi' }],
          battant: ['o:pbeffroi.battant'],
          _: ['o:pbeffroi.objet'],
        },
      },
      {
        id: 'porte_auberge', rect: [2160, 750, 240, 370], stand: [2280, 1160],
        verbs: { look: ['o:pauberge.regard'], use: [{ go: 'auberge' }] },
        items: { _: ['o:pauberge.objet'] },
      },
      {
        id: 'rue', rect: [935, 850, 110, 270], stand: [960, 1170],
        verbs: { look: ['o:rue.regard'], use: ['o:rue.sortir', 'b:rue.barnabe'] },
        items: { _: ['o:rue.objet'] },
      },
      {
        id: 'honorine', rect: [440, 560, 260, 680], stand: [980, 1290],
        verbs: {
          look: ['o:honorine.regard'],
          talk: [{ if: 'soir', then: ['h:honorine.soir'], else: [vary('honorine', ['h:honorine.salut1'], ['h:honorine.salut2'])] }, { talk: 'honorine' }],
        },
        items: {
          miettes: ['h:honorine.miettes', 'h:honorine.miettes2', 'o:honorine.miettes3', { note: 'miettes' }],
          battant: ['h:honorine.battant', 'o:honorine.battant2'],
          pain: ['h:honorine.pain'],
          mures: ['h:honorine.mures'],
          sandwich: ['h:boulangerie.sandwich'],
          etiquettes: ['h:honorine.etiquettes'],
          coupe_oeuf_accorde: [{ sfx: 'harpe' }, 'h:honorine.harpe'],
          _: ['h:honorine.objet'],
        },
      },
      {
        id: 'maire', rect: [1330, 640, 300, 620], stand: [1120, 1310], when: '!soir',
        verbs: { look: ['o:maire.regard'], talk: [vary('maire', ['m:maire.salut1'], ['m:maire.salut2'], ['m:maire.salut3']), { talk: 'maire' }] },
        items: {
          battant: ['m:maire.battant', { note: 'ailleurs' }],
          attestation: ['m:maire.attestation'],
          coupe_oeuf_accorde: [{ sfx: 'harpe' }, 'm:maire.maquette'],
          montre_arretee: ['m:maire.montre'],
          sandwich: ['m:maire.sandwich'],
          miettes: ['m:maire.miettes'],
          etiquettes: ['m:maire.etiquettes'],
          cle: ['m:maire.cle'],
          _: ['m:maire.objet'],
        },
      },
      {
        id: 'philibert', rect: [1810, 580, 330, 650], stand: [2290, 1290], when: '!soir',
        verbs: { look: ['o:philibert.regard'], talk: [{ if: 'lettre_recue', then: ['p:philibert.salut_heureux'], else: ['p:philibert.salut'] }, { talk: 'philibert' }] },
        items: {
          etiquettes: [{
            if: 'lettre_recue', then: ['p:philibert.deuxieme'],
            else: ['o:philibert.adresser', { sfx: 'papier' }, 'p:philibert.recoit', 'p:philibert.recoit2', { set: 'lettre_recue' }, 'p:philibert.ficelle', { sfx: 'ding' }, { give: 'corde' }, 'o:philibert.ding', { note: 'corde' }],
          }],
          sandwich: ['p:philibert.sandwich'],
          attestation: ['p:philibert.attestation'],
          corde: ['p:philibert.corde'],
          battant: ['p:philibert.battant'],
          miettes: ['p:philibert.miettes'],
          _: ['p:philibert.objet'],
        },
      },
    ],
  },

  auberge: {
    music: 'auberge',
    walk: [1060, 1230, 2420, 1410],
    depth: [0.8, 0.94],
    enter: { place: [2230, 1260] },
    night: SOIR,
    actors: {
      celestine: { rig: 'celestine', at: [820, 1350], scale: 0.98, head: 940 },
      grimbert: { rig: 'grimbert', at: [1880, 1398], scale: 1.02, head: 960 },
    },
    props: [{ image: 'corde_harpe', when: 'corde_posee' }, { image: 'fenetre_nuit', when: SOIR }],
    labels: [
      { key: 'panneau.mardi_horloge', at: [2106, 296], size: 30, width: 88, color: '#a8322f' },
      { key: 'panneau.depart', at: [2249, 706], size: 25, width: 104, angle: -5, hand: true },
    ],
    hotspots: [
      {
        id: 'cheminee', rect: [60, 640, 460, 470], stand: [1080, 1300],
        verbs: { look: ['o:cheminee.regard'] },
        items: { attestation: ['o:cheminee.papier'], sandwich: ['o:cheminee.sandwich'], corde: ['o:cheminee.corde'], _: ['o:cheminee.objet'] },
      },
      {
        id: 'encoches', rect: [890, 180, 360, 440], stand: [1090, 1290],
        verbs: { look: ['o:encoches.regard', 'l:encoches.une', { note: 'encoches' }], use: ['o:encoches.compter'] },
        items: { etiquettes: ['o:encoches.etiquette'], _: ['o:encoches.objet'] },
      },
      {
        id: 'fenetre', rect: [1260, 200, 440, 420], stand: [1500, 1240],
        verbs: { look: [{ if: 'soir', then: ['o:fenetre.nuit'], else: ['o:fenetre.jour'] }] },
        items: { _: ['o:fenetre.objet'] },
      },
      {
        id: 'harpe', rect: [1120, 625, 370, 570], stand: [1500, 1270],
        verbs: {
          look: [{ if: 'harpe_ok', then: ['o:harpe.juste'], else: [{ if: 'corde_posee', then: ['o:harpe.fausse'], else: ['o:harpe.regard', { note: 'harpe' }] }] }],
          use: [{ if: 'harpe_ok', then: [{ sfx: 'harpe' }, 'l:harpe.belle'], else: [{ sfx: 'faux' }, 'o:harpe.jouer', { if: 'corde_posee', then: ['g:harpe.grimbert'], else: corde }] }],
        },
        items: {
          corde: ['o:harpe.poser', { lose: 'corde' }, { set: 'corde_posee' }, { sfx: 'ding' }, 'o:harpe.posee'],
          coupe_oeuf_accorde: [{
            if: 'harpe_ok', then: ['o:harpe.deja'],
            else: [{
              if: 'corde_posee',
              then: [{ sfx: 'la' }, 'o:harpe.accorder', { sfx: 'harpe' }, { set: 'harpe_ok' }, 'l:harpe.belle', 'g:harpe.bruit', 'o:harpe.fait', { note: 'harpe_ok' }],
              else: ['o:harpe.manque'],
            }],
          }],
          battant: ['o:harpe.battant'],
          sandwich: ['o:harpe.sandwich'],
          etiquettes: ['o:harpe.etiquette'],
          mures: ['l:harpe.mures'],
          _: ['o:harpe.objet'],
        },
      },
      {
        id: 'sortie', rect: [2070, 440, 360, 660], stand: [2230, 1260],
        verbs: { look: ['o:sortie.regard'], use: [{ go: 'place' }] },
        items: { _: ['o:sortie.objet'] },
      },
      {
        id: 'celestine', rect: [640, 420, 380, 930], stand: [1290, 1370],
        verbs: { look: ['o:celestine.regard'], talk: [{ if: 'soir', then: ['l:celestine.soir'], else: ['l:celestine.salut'] }, { talk: 'celestine' }] },
        items: {
          pain: nuit,
          sandwich: ['l:celestine.sandwich'],
          etiquettes: ['l:celestine.etiquettes'],
          montre_arretee: ['l:celestine.montre'],
          mures: ['l:celestine.mures'],
          battant: ['l:celestine.battant'],
          corde: corde,
          miettes: ['l:celestine.miettes'],
          _: ['l:celestine.objet'],
        },
      },
      {
        id: 'grimbert', rect: [1590, 470, 470, 930], stand: [1370, 1395],
        verbs: { look: ['o:grimbert.regard'], talk: [vary('grimbert', ['g:grimbert.salut1'], ['g:grimbert.salut2']), { talk: 'grimbert' }] },
        items: {
          battant: ['o:grimbert.battant'],
          montre_arretee: ['g:grimbert.montre'],
          attestation: ['g:grimbert.attestation'],
          sandwich: ['g:grimbert.sandwich'],
          pain: ['g:grimbert.pain', 'o:grimbert.pain2'],
          miettes: ['g:grimbert.miettes'],
          etiquettes: ['g:grimbert.etiquettes'],
          coupe_oeuf_accorde: ['g:grimbert.coupe'],
          _: ['g:grimbert.objet'],
        },
      },
    ],
  },

  beffroi: {
    music: 'beffroi',
    walk: [680, 1140, 2400, 1400],
    depth: [0.7, 0.86],
    enter: { place: [720, 1290] },
    actors: {},
    props: [],
    labels: [{ key: 'panneau.devise', at: [1275, 172], size: 56, width: 920, wear: 0.5, color: '#2c1c22' }],
    hotspots: [
      {
        id: 'devise', rect: [720, 110, 1130, 125], stand: [1100, 1250],
        verbs: { look: ['o:devise.regard'] },
        items: { _: ['o:devise.objet'] },
      },
      {
        id: 'vue', rect: [180, 170, 560, 740], stand: [740, 1200],
        verbs: { look: ['o:vue.regard'] },
        items: { sandwich: ['o:vue.sandwich'], _: ['o:vue.objet'] },
      },
      {
        id: 'cloche', rect: [1090, 236, 390, 620], stand: [1010, 1230],
        verbs: { look: [{ if: 'essaye', then: ['o:cloche.regard2'], else: ['o:cloche.regard'] }], use: ['o:cloche.toquer'] },
        items: {
          battant: [{
            if: 'essaye', then: ['o:cloche.encore'],
            else: ['o:cloche.essai', { sfx: 'clic' }, 'o:cloche.ajuste', { set: 'essaye' }, 'o:cloche.reprendre', { sfx: 'pneumatique' }, 'o:cloche.tube', 'q:cloche.formulaire', 'q:cloche.note', { note: 'proprietaire' }],
          }],
          mures: ['o:cloche.mures'],
          coupe_oeuf_accorde: ['o:cloche.coupe'],
          _: ['o:cloche.objet'],
        },
      },
      {
        id: 'corde_cloche', rect: [1482, 236, 90, 560], stand: [1660, 1200],
        verbs: {
          look: ['o:corde.regard', { note: 'coupee' }],
          use: ['o:corde.tirer'],
          take: [{ if: 'has:miettes', then: ['o:corde.assez'], else: ['o:corde.miettes', { give: 'miettes' }, 'o:corde.pain', { note: 'coupee' }] }],
        },
        items: { etiquettes: ['o:corde.etiquette'], _: ['o:corde.objet'] },
      },
      {
        id: 'escalier', rect: [220, 1030, 400, 280], stand: [720, 1290],
        verbs: {
          look: ['o:escalier.regard'],
          use: [{ if: 'essaye & has:miettes', then: ['o:escalier.soir', { set: 'soir' }, { go: 'place' }, 'o:escalier.nuit', { note: 'dormir' }], else: [{ go: 'place' }] }],
        },
        items: { _: ['o:escalier.objet'] },
      },
    ],
  },
};

export const items: Record<string, ItemSpec> = {
  corde: { look: ['o:ficelle.regard'], use: [{ sfx: 'ding' }, 'o:ficelle.jouer'] },
  cle: { look: ['o:cle.regard'] },
  miettes: { look: ['o:miettes.regard'], use: ['o:miettes.gouter'] },
  pain: { look: ['o:pain.regard'], use: ['o:pain.manger'] },
};

export const combos: Record<string, Step[]> = {
  'corde+coupe_oeuf_accorde': ['o:combo.corde_coupe'],
  'battant+corde': ['o:combo.battant_corde'],
  'miettes+pain': ['o:combo.miettes_pain', { note: 'memes' }],
  'battant+pain': ['o:combo.battant_pain'],
  'pain+sandwich': ['o:combo.pain_sandwich'],
  'coupe_oeuf_accorde+pain': ['o:combo.coupe_pain'],
  'corde+_': ['o:combo.corde'], 'cle+_': ['o:combo.cle'], 'miettes+_': ['o:combo.miettes'], 'pain+_': ['o:combo.pain'],
};

export const lies: Record<string, LieSpec> = {
  harpe: { truth: 'harpe_ok' },
  sonner: { truth: 'demain' },
  // Reste faux jusqu'à l'acte 3, quand chacun avouera son âge.
  age: { truth: 'aveux' },
};

export const dialogues: Record<string, Dialogue> = {
  maire: {
    with: 'maire',
    choices: [
      {
        id: 'harpe', lie: 'harpe', when: '!harpe_dit',
        steps: [{
          if: 'harpe_ok',
          then: ['o:maire.harpe_vrai', 'm:maire.harpe_ok', { lie: 'harpe' }, { set: 'harpe_dit' }, { if: 'promis', then: cle, else: ['m:maire.reste_cloche', { set: 'muette' }, { note: 'silence' }] }],
          else: [{ mood: 'mensonge' }, 'o:maire.harpe_faux', { mood: 'poli' }, 'm:maire.harpe_non', { lie: 'harpe' }],
        }],
      },
      {
        id: 'sonner', lie: 'sonner', when: 'muette & !demain & !promis',
        steps: [{ mood: 'mensonge' }, 'o:maire.sonner_faux', { mood: 'poli' }, 'm:maire.sonner_non', { lie: 'sonner' }, { note: 'silence' }],
      },
      {
        id: 'demain', lie: 'sonner', when: 'muette & demain & !promis',
        steps: ['o:maire.demain', 'm:maire.merveilleux', 'o:maire.exactement', { lie: 'sonner' }, { set: 'promis' }, { if: 'harpe_dit', then: cle, else: ['m:maire.reste_harpe'] }],
      },
      { id: 'cle', when: '!has:cle & !beffroi_ouvert', steps: ['o:maire.q_cle', 'm:maire.r_cle', 'm:maire.r_cle2', { set: 'muette' }, { note: 'conditions' }] },
      { id: 'recu', steps: ['o:maire.q_recu', 'm:maire.r_recu'] },
      { id: 'statue', steps: ['o:maire.q_statue', 'm:maire.r_statue'] },
      { id: 'cloche', steps: ['o:maire.q_cloche', 'm:maire.r_cloche', { note: 'ailleurs' }] },
    ],
  },
  philibert: {
    with: 'philibert',
    choices: [
      { id: 'courrier', steps: ['o:philibert.q_courrier', 'p:philibert.r_courrier'] },
      { id: 'vous', when: '!lettre_recue', steps: ['o:philibert.q_vous', 'p:philibert.r_vous', 'p:philibert.r_vous2', { note: 'philibert' }] },
      { id: 'ficelle', when: '!lettre_recue', steps: ['o:philibert.q_ficelle', { sfx: 'ding' }, 'p:philibert.r_ficelle', { note: 'ficelle' }] },
      { id: 'lettre', steps: ['o:philibert.q_lettre', 'p:philibert.r_lettre', 'o:philibert.q_lettre2'] },
      { id: 'demain', steps: ['o:philibert.q_demain', 'p:philibert.r_demain', { set: 'demain' }, { note: 'demain' }] },
    ],
  },
  honorine: {
    with: 'honorine',
    choices: [
      { id: 'pain', when: 'pain_voulu & !has:pain', steps: ['o:honorine.q_pain', 'h:honorine.r_pain', 'h:honorine.quelage', { talk: 'age' }] },
      { id: 'bougies', steps: ['o:honorine.q_bougies', 'h:honorine.r_bougies'] },
      { id: 'mariage', steps: ['o:honorine.q_mariage', 'h:honorine.r_mariage', 'h:honorine.r_mariage2'] },
      { id: 'couteau', when: 'has:miettes', steps: ['o:honorine.q_couteau', 'h:honorine.r_couteau', 'o:honorine.q_couteau2', { note: 'couteau' }] },
    ],
  },
  age: {
    with: 'honorine',
    choices: [
      { id: 'trenteneuf', lie: 'age', steps: [{ mood: 'mensonge' }, 'o:age.faux', { mood: 'poli' }, 'h:age.oeufs', { lie: 'age' }] },
      { id: 'vrai', steps: ['o:age.vrai', 'h:age.pardon', { mood: 'gene' }, 'o:age.vent', { mood: 'poli' }, { talk: null }] },
      { id: 'pasvotreage', steps: ['o:age.bien', 'h:age.oh', { give: 'pain' }, 'h:age.mercredi', 'o:age.exact', { talk: null }] },
    ],
  },
  celestine: {
    with: 'celestine',
    choices: [
      { id: 'chambre', when: 'soir', steps: ['o:celestine.q_chambre', 'l:celestine.r_chambre', 'l:celestine.r_pain', { set: 'pain_voulu' }, { note: 'pain' }] },
      { id: 'encoches', steps: ['o:celestine.q_encoches', 'l:celestine.r_encoches', { note: 'encoches' }] },
      { id: 'harpe', when: '!harpe_ok', steps: ['o:celestine.q_harpe', ...corde, { note: 'harpe' }] },
      { id: 'grimbert', steps: ['o:celestine.q_grimbert', 'l:celestine.r_grimbert', 'o:celestine.q_demain', 'l:celestine.r_demain', { set: 'demain' }, { note: 'demain' }] },
    ],
  },
  grimbert: {
    with: 'grimbert',
    choices: [
      { id: 'attendre', steps: ['o:grimbert.q_attendre', 'g:grimbert.r_attendre', { note: 'dette' }] },
      { id: 'contrat', steps: ['o:grimbert.q_contrat', 'g:grimbert.r_contrat', 'g:grimbert.r_contrat2', { note: 'dette' }] },
      { id: 'note', steps: ['o:grimbert.q_note', 'g:grimbert.r_note', 'o:grimbert.q_note2'] },
    ],
  },
};
