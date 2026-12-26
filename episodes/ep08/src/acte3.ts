/**
 * Acte 3 : ce n'est pas moi, c'est elle. À minuit, la boîte sera détruite si personne ne la réclame. Il faut un propriétaire,
 * un témoin et une signature. Puis la même phrase, enfin, répond à la bonne question.
 */
import type { ActorSpec, Dialogue, ItemSpec, SceneSpec, StartSpec, Step } from '@odilon/engine/core';
import { bluff, exit, index, panneaux, si, vary } from './outils.ts';

export const depart: StartSpec = {
  scene: 'archives', items: ['coupe', 'paie'], flags: ['a3', 'manche'], lies: ['complet', 'personne', 'elle'],
  script: ['n:inspection.quart', 's:inspection.dossier', 'q:inspection.regulierement', 'n:inspection.pas_de_note', 's:inspection.minuit', { note: 'minuit' }],
};

const sanzavis = (x: number): ActorSpec => ({ rig: 'sanzavis', at: [x, 1395], scale: 0.94, head: 1120, shadow: 200, mirror: true });
/** Quand l'étiquette est corrigée et le dessert mangé, il ne manque plus que lui. */
const CHOISIR = 'reclassee & dessert';
const minuit: Step[] = [
  'a:minuit.annonce', { go: 'dernier3' }, 'n:minuit.monde', { music: 'bourdon' }, 's:minuit.coupe', 'n:minuit.lache', 'm:minuit.elle', { note: 'case' }, { talk: 'case' },
];
const pret: Step = si(CHOISIR, minuit);

/** La fin, dans les deux cas : on signe, puis on regarde. */
const fin: Step[] = [
  { talk: null }, { mood: 'poli' }, 'o:fin.complet', 'n:fin.vrai', { set: 'fini' }, { sfx: 'papier' }, 'q:fin.recu', { sfx: 'tampon' }, 'n:fin.signe',
  { go: 'pasperdus3' }, 'n:epilogue.tampon', 'q:epilogue.un_bouquet', { sfx: 'ronfle' }, 'n:epilogue.roupillon', 'n:epilogue.pas', { go: 'dernier4' }, 's:epilogue.ampoule', 'n:epilogue.boite',
  { go: 'rayonnages3' }, 'n:epilogue.index', 'i:epilogue.moi', { sfx: 'tube_arrive' }, 'n:epilogue.bobard',
  { dark: true }, { go: 'matin' }, { dark: false }, 'n:matin.guichets', 'c:matin.perdu', 'o:matin.asseyez', 'n:matin.chaise', 'o:matin.temps', 'n:matin.sans_lever', 'q:matin.minutes', { end: true },
];
const choix = (id: 'reprendre' | 'laisser', ...steps: Step[]) => ({ id, quiet: true, steps: [{ talk: null }, { sfx: 'papier' }, { set: 'choisi' }, { set: `fin_${id}` }, ...steps, { talk: 'complet' }] as Step[] });

export const scenes: Record<string, SceneSpec> = {
  archives: {
    music: 'bureau_nuit', walk: [300, 1350, 1860, 1405], depth: [0.84, 0.88], enter: { start: [1270, 1400], rayonnages3: [420, 1395] },
    labels: [1408, 1596].flatMap((x) => [{ key: 'panneau.proprietaire', at: [x, 818] as [number, number], size: 29, width: 160, hand: true, color: '#5a3a5a' }, { key: 'panneau.introuvable', at: [x, 854] as [number, number], size: 29, width: 160, hand: true, color: '#5a3a5a' }]),
    actors: { quittance: { rig: 'quittance_lampe', at: [570, 1425], scale: 0.92, head: 1190, when: '!dessert' }, quittance_emue: { rig: 'quittance_emue', at: [570, 1425], scale: 0.92, head: 1190, when: 'dessert' }, sanzavis: sanzavis(2120) }, props: [],
    hotspots: [
      exit('retour3', [0, 1140, 230, 300], [340, 1395], [{ go: 'rayonnages3' }], 'o:retour3.regard', 'o:porte.objet'),
      {
        id: 'registres', rect: [970, 630, 320, 330], stand: [1140, 1390], verbs: { look: ['o:registres.regard', 'n:registres.ligne', 'o:registres.encre', { set: 'registres' }, { note: 'registres' }] },
        items: { paie: [si('trouve', ['o:registres.paie2'], ['o:registres.paie'])], _: ['o:registres.objet'] },
      },
      {
        id: 'dossier', rect: [1310, 720, 400, 250], stand: [1500, 1390], verbs: { look: [si('trouve', ['n:dossier.prejudice', 'n:dossier.reste_du', { set: 'prejudice' }, { note: 'dessert' }], ['o:dossier.ferme', 's:dossier.confidentiel'])] },
        items: { coupe: ['o:dossier.coupe'], _: ['o:registres.objet'] },
      },
      {
        id: 'quittance', rect: [400, 350, 340, 1070], stand: [1000, 1395], verbs: { look: ['o:quittance3.regard'], talk: [vary('quittance3', ['q:quittance3.oui'], ['q:quittance3.encore']), { talk: 'quittance3' }] },
        items: {
          mousse: [{ lose: 'mousse' }, 'n:mousse.ramequin', 'q:mousse.tiede', 'o:mousse.oui', 'q:mousse.bobard', 'n:mousse.finit', { set: 'dessert' }, { note: 'dessert_fait' }, pret],
          coupe: ['n:quittance3.fele', 'q:quittance3.coupe'], paie: ['q:quittance3.paie'], jugement: ['q:quittance3.jugement'], _: ['q:quittance3.objet'],
        },
      },
      {
        id: 'sanzavis', rect: [1930, 340, 380, 1050], stand: [1690, 1395], verbs: { look: ['o:sanzavis.regard'], talk: [vary('sanzavis', ['s:sanzavis.bonjour'], ['s:sanzavis.encore']), { talk: 'sanzavis' }] },
        items: {
          paie: [si('trouve', ['s:sanzavis.paie_vue'], [si('registres', [
            's:paie.lit', 's:paie.onze', 'o:paie.cote', 'q:paie.regard', 'o:paie.pourquoi', 'q:paie.reclame', 'n:paie.crayon', 'q:paie.article', 's:paie.etiquette', { set: 'trouve' }, { note: 'trouve' },
          ], ['s:sanzavis.paie_seule'])])],
          coupe: ['s:sanzavis.coupe'], mousse: ['s:sanzavis.mousse'], jugement: ['s:sanzavis.jugement'], _: ['s:sanzavis.objet'],
        },
      },
    ],
  },

  rayonnages3: {
    art: 'rayonnages', music: 'bureau_nuit', walk: [300, 1190, 1400, 1400], depth: [0.74, 0.88], enter: { archives: [520, 1380], bureau3: [1360, 1395], dernier4: [900, 1390] }, actors: { index }, props: [], labels: [],
    hotspots: [
      exit('archives', [0, 1140, 230, 300], [340, 1380], [{ go: 'archives' }], 'o:archives.regard', 'o:porte.objet'),
      {
        id: 'index', rect: [1500, 130, 420, 1240], stand: [1190, 1390], verbs: { look: ['o:index3.regard'], talk: [vary('index3', ['i:index3.bonjour'], ['i:index.encore']), { talk: 'index3' }] },
        items: {
          coupe: [si('jugee', [
            'i:reclasse.jugement', { sfx: 'tiroir' }, 'i:reclasse.tort', { sfx: 'tube_part' }, { lose: 'coupe' }, { lose: 'jugement' }, 'n:reclasse.renvoi', { set: 'reclassee' }, { note: 'reclassee' }, pret,
          ], ['i:index3.coupable', { set: 'veut_jugement' }, { note: 'jugement' }])],
          jugement: ['i:index3.quoi'], mousse: ['i:index3.mousse'], paie: ['i:index3.paie'], _: ['i:index.objet'],
        },
      },
      { id: 'boites', rect: [20, 160, 900, 900], stand: [620, 1240], verbs: { look: ['o:boites3.regard'], use: ['i:boites.toucher'] }, items: { _: ['i:boites.objet'] } },
      exit('fond', [1060, 240, 440, 760], [1280, 1200], ['o:fond3.pas_encore'], 'o:fond3.regard', 'o:porte.objet'),
      exit('chez_elle', [2150, 700, 410, 680], [1400, 1395], [{ go: 'bureau3' }], 'o:chez_elle.regard', 'o:porte.objet'),
    ],
  },

  bureau3: {
    art: 'bureau', music: 'bureau_nuit', walk: [330, 1190, 940, 1400], depth: [0.76, 0.86], enter: { rayonnages3: [420, 1390], choix: [700, 1395] }, pipe: [240, 700], labels: panneaux.bureau,
    actors: { quittance_sourire: { rig: 'quittance_sourire', at: [1580, 1480], scale: 1, head: 1150, shadow: 0, mirror: true, when: 'choisi' } }, props: [{ image: 'chaise', when: '!choisi' }],
    hotspots: [
      exit('sortir3', [0, 1140, 230, 300], [360, 1390], [{ go: 'rayonnages3' }], 'o:sortir3.regard', 'o:porte.objet'),
      {
        id: 'tube', rect: [100, 20, 270, 690], stand: [360, 1210], verbs: { look: ['o:tube3.regard'], use: [{ talk: 'tube' }] },
        items: { coupe: ['o:tube3.coupe'], mousse: ['o:tube3.mousse'], paie: ['o:tube3.paie'], _: ['o:tube3.objet'] },
      },
      { id: 'photo', rect: [1690, 130, 270, 310], stand: [930, 1210], verbs: { look: ['o:photo3.regard'], use: ['n:photo3.retourne', { note: 'photo' }] }, items: { _: ['o:photo3.objet'] } },
      { id: 'plante', rect: [2060, 690, 310, 290], stand: [930, 1395], verbs: { look: ['o:plante3.regard'] }, items: { _: ['o:plante.objet'] } },
      { id: 'horloge', rect: [505, 145, 270, 270], stand: [640, 1210], verbs: { look: ['o:horloge3.regard'] }, items: { _: ['o:horloge.objet'] } },
      { id: 'chaise', rect: [430, 850, 420, 460], stand: [780, 1390], verbs: { look: ['o:chaise3.regard'], use: ['o:chaise3.use'] }, items: { _: ['o:chaise.objet'] } },
    ],
  },

  // Minuit moins trois. Tout le monde est là, serré entre les boîtes.
  dernier3: {
    art: 'dernier', music: 'bourdon', walk: [260, 1190, 2380, 1400], depth: [0.74, 0.88], enter: { archives: [820, 1390], rayonnages3: [820, 1390] }, pipe: [1480, 860], labels: panneaux.dernier, hotspots: [],
    actors: { sanzavis: sanzavis(2240), quittance_veille: { rig: 'quittance_veille', at: [1830, 1390], scale: 0.9, head: 1190, mirror: true } },
    props: [{ image: 'boite', when: '!ouverte', shake: 'm1 & !m3' }, { image: 'boite_ouverte', when: 'ouverte' }, { image: 'pas_dernier' }, { image: 'pas_avant', when: 'm3' }],
  },
  choix: { music: 'boite_entiere', walk: [0, 1190, 2560, 1400], depth: [1, 1], enter: { dernier3: [1280, 1390] }, close: [640, 640], actors: {}, props: [], labels: [], hotspots: [] },

  pasperdus3: {
    art: 'pasperdus', music: 'bureau_entier', walk: [260, 1190, 2440, 1400], depth: [0.74, 0.88], enter: { bureau3: [1180, 1390] }, hotspots: [], labels: [{ key: 'panneau.numero', at: [1160, 268], size: 40, width: 200, color: '#d9cba6' }, { key: 'panneau.4811', at: [1395, 335], size: 100, width: 250, color: '#f2bd45' }, { key: 'panneau.personnel', at: [2385, 400], size: 34, width: 250, color: '#8d3340' }, { key: 'panneau.guichets', at: [1280, 640], size: 34, width: 190, color: '#8d3340' }],
    actors: { roupillon: { rig: 'roupillon', at: [380, 1135], scale: 0.8, head: 1180, shadow: 150 }, tampon: { rig: 'tampon4', at: [1700, 1390], scale: 0.76, head: 1050, shadow: 230 }, quittance: { rig: 'quittance', at: [2200, 1390], scale: 0.86, head: 1190, mirror: true } }, props: [{ image: 'pas_hall' }],
  },
  dernier4: {
    art: 'dernier', music: 'bureau_entier', walk: [260, 1190, 2380, 1400], depth: [0.74, 0.88], enter: { pasperdus3: [800, 1390] }, hotspots: [], labels: panneaux.dernier, actors: { sanzavis: sanzavis(2100) }, props: [{ image: 'boite' }],
  },
  matin: {
    music: 'bureau_entier', walk: [240, 1190, 2380, 1400], depth: [0.76, 0.88], enter: { rayonnages3: [820, 1390] }, close: [820, 330], hotspots: [],
    actors: { odilon_guichet: { rig: 'odilon_guichet', at: [810, 1118], scale: 0.92, head: 640, shadow: 0 }, quittance_guichet: { rig: 'quittance_guichet', at: [1660, 1118], scale: 0.92, head: 760, shadow: 0, mirror: true }, cliente: { rig: 'cliente', at: [1240, 1400], scale: 1.5, head: 530, shadow: 130, mirror: true } },
    props: [{ image: 'pas_matin' }, { image: 'comptoirs', z: 1121 }],
    labels: [
      { key: 'panneau.enseigne', at: [1280, 100], size: 78, width: 1230, color: '#a8322f' }, { key: 'panneau.un', at: [820, 290], size: 64, color: '#3a2418' }, { key: 'panneau.deux', at: [1660, 290], size: 64, color: '#3a2418' },
      { key: 'panneau.ouvert', at: [820, 1007], size: 52, width: 260, color: '#fbf6e8', z: 1122 }, { key: 'panneau.ouvert', at: [1660, 1007], size: 52, width: 260, color: '#fbf6e8', z: 1122 },
      { key: 'panneau.ferme', at: [170, 684], size: 38, width: 190, color: '#fbf6e8' }, { key: 'panneau.ferme', at: [2420, 684], size: 38, width: 190, color: '#fbf6e8' },
    ],
  },
};

export const dialogues: Record<string, Dialogue> = {
  quittance3: {
    with: 'quittance', choices: [
      { id: 'constance', steps: ['q:quittance3.madame'] },
      { id: 'lampe', steps: ['q:quittance3.lampe'] },
      { id: 'dessert', when: 'prejudice & !dessert', steps: ['q:quittance3.dessert'] },
      { id: 'ete', when: 'trouve', steps: ['q:quittance3.ete'] },
    ],
  },
  sanzavis: {
    with: 'sanzavis', choices: [
      { id: 'minuit', steps: ['s:sanzavis.minuit'] },
      { id: 'proprietaire', when: '!trouve', steps: ['s:sanzavis.preuve'] },
      { id: 'registres', when: 'registres & !trouve', steps: ['s:sanzavis.bureau'] },
      { id: 'reste', when: 'trouve', steps: ['s:sanzavis.reste'] },
    ],
  },
  index3: {
    with: 'index', choices: [
      { id: 'zero', steps: ['i:index3.zero'] },
      { id: 'tort', when: 'veut_jugement & !reclassee', steps: ['i:index3.tort'] },
      { id: 'vous', steps: ['i:index.vide'] },
    ],
  },
  tube: {
    with: 'tube', choices: [
      {
        id: 'sincere', when: 'veut_jugement & !jugee', steps: [{ sfx: 'tube_part' }, 'n:tube3.sincere', { sfx: 'tube_arrive' }, 'v:tube3.rouge', { give: 'jugement' }, { set: 'jugee' }, { note: 'jugee' }],
      },
      { id: 'colombe', when: 'prejudice & !mousse', steps: [{ sfx: 'tube_part' }, 'n:tube3.colombe', { sfx: 'tube_arrive' }, { give: 'mousse' }, { set: 'mousse' }, 'n:tube3.ramequin', 'k:tube3.petite', { note: 'mousse' }] },
      { id: 'quittance', steps: [{ sfx: 'tube_part' }, { sfx: 'tube_arrive' }, 'q:tube3.quittance'] },
    ],
  },
  // La case « Qui ». Le bouton tremble, mais il n'est pas barré.
  case: {
    with: 'sanzavis', stay: true, choices: [
      { id: 'elle', lie: 'elle', steps: [{ sfx: 'ampoule' }, ...bluff('o:case.elle', 'n:case.faiblit')] },
      { id: 'moi1', hard: true, when: '!m1', steps: ['o:case.m', { sfx: 'ampoule' }, { set: 'm1' }, 'n:case.tremble'] },
      { id: 'moi2', hard: true, when: 'm1 & !m2', steps: ['o:case.mo', { set: 'm2' }, 'n:case.personne'] },
      {
        id: 'moi3', hard: true, when: 'm2', steps: [
          { talk: null }, 'o:case.moi', { set: 'm3' }, 'n:case.rien', 'n:case.pas', { note: 'moi' }, 's:case.bien', 's:case.lumiere', { set: 'question2' }, 'n:case.trait', { talk: 'lumiere' },
        ],
      },
      { id: 'on', steps: ['s:case.on'] },
      { id: 'deux', steps: ['s:case.deux'] },
    ],
  },
  lumiere: {
    with: 'sanzavis', stay: true, choices: [
      {
        id: 'elle', lie: 'elle', steps: [
          { talk: null }, 'o:lumiere.pas_moi', 'n:lumiere.regarde', 'o:lumiere.elle', { music: 'boite_entiere' }, { sfx: 'vert' }, 'n:lumiere.vert', { sfx: 'porte' }, { set: 'ouverte' }, 'n:lumiere.ouvre',
          { go: 'choix' }, 'n:choix.petit', 'q:choix.a_vous', 'n:choix.menteur', { talk: 'choix' },
        ],
      },
    ],
  },
  choix: {
    with: 'quittance', stay: true, choices: [
      choix('reprendre', 'n:reprendre.manche', { set: 'rentre' }, { go: 'bureau3' }, 'q:reprendre.mentir', 'o:reprendre.oui', 'q:plante.trouvez', { mood: 'mensonge' }, 'o:reprendre.magnifique', { mood: 'poli' }, 'n:reprendre.morte'),
      choix('laisser', 'n:laisser.etagere', 'n:laisser.manche', { set: 'rentre' }, { go: 'bureau3' }, 'q:plante.trouvez', 'o:laisser.morte', 'q:laisser.merci'),
    ],
  },
  complet: { with: 'quittance', stay: true, choices: [{ id: 'complet', lie: 'complet', steps: fin }] },
};

const regard = (...ids: string[]) => Object.fromEntries(ids.map((i) => [i, { look: [`o:objet.${i}_regard`] } as ItemSpec]));
export const items: Record<string, ItemSpec> = { ...regard('coupe', 'paie', 'mousse', 'jugement') };
export const combos: Record<string, Step[]> = {
  'coupe+_': ['o:combo.coupe'], 'paie+_': ['o:combo.paie'], 'mousse+_': ['o:combo.mousse'], 'jugement+_': ['o:combo.paie'], 'coupe+jugement': ['o:combo.coupe_jugement'], 'coupe+mousse': ['o:combo.coupe_mousse'],
};
