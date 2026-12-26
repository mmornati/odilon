/**
 * Acte 1 : la plainte. Ouvrir la boîte à chapeau en le demandant, entrer par le petit bout de la lorgnette,
 * prouver qu'on est un géant, réparer deux torts, puis trouver le créateur à son empreinte de pouce.
 */
import type { Dialogue, ItemSpec, PropSpec, SceneSpec, StartSpec, Step } from '@odilon/engine/core';
import { bluff, entrer, etiquetteBoite, exit, planete, si, vary } from './outils.ts';

export const depart: StartSpec = {
  scene: 'cour', items: ['tampon', 'sandwich'],
  script: [
    { dark: true }, { sfx: 'pneumatique' }, 'q:intro.mission', { note: 'mission' }, { dark: false }, 'n:intro.muret',
    'j:intro.plainte', 'o:intro.qui', 'j:intro.vous', 'o:intro.motif', 'j:intro.train',
  ],
};

/** Ce qu'on a laissé sur la planète, vu de dessus. */
export const traces: PropSpec[] = [
  { image: 'vue_barrieres', when: '!place' }, { image: 'vue_etiquette', when: 'place & !signe' }, { image: 'vue_sandwich', when: 'mont' }, { image: 'vue_lac', when: 'lac' }, { image: 'vue_girafes' }, { image: 'vue_signature', when: 'signe' },
];
/** La même chose, vue de Rature. */
export const rues: PropSpec[] = [{ image: 'mjb', when: 'mont' }, { image: 'barrieres', when: '!place' }, { image: 'grand_place', when: 'place' }, { image: 'affiches' }, { image: 'menu' }];
export const enseignes: SceneSpec['labels'] = [{ key: 'panneau.reclamations', at: [1660, 522], size: 50, width: 410, color: '#f6ecd2' }];

const cligner: Step[] = [
  { set: 'oeil' }, { go: 'rature_oeil', by: 'lorgnette' }, 'h:oeil.regarde', 'p:oeil.silence', { sfx: 'cligne' }, 'n:oeil.cligne', 'p:oeil.fenetres', { go: 'planete', by: 'lorgnette' }, 'o:oeil.fait',
];
const vierge: Step[] = ['o:poser.vierge'];
const pasFaim: Step[] = ['o:poser.faim'];

export const scenes: Record<string, SceneSpec> = {
  cour: {
    music: 'manege', walk: [300, 1180, 2300, 1400], depth: [0.7, 0.85], enter: { start: [700, 1370], atelier: [530, 1210], magasin: [850, 1210], planete: [880, 1360] },
    actors: {},
    props: [{ image: 'reglement_cour', when: '!roule' }, { image: 'etiq_fil', when: '!etiq_prise' }, { image: 'boite_fermee', when: '!ouverte' }, { image: 'boite_ouverte', when: 'ouverte' }],
    labels: [
      { key: 'panneau.manufacture', at: [400, 511], size: 42, width: 550, color: '#f6ecd2' }, { key: 'panneau.reserve', at: [850, 599], size: 34, width: 200, color: '#f6ecd2' },
      { key: 'panneau.rond', at: [1500, 841], size: 36, width: 400, color: '#f6ecd2' }, { key: 'panneau.regle', at: [1500, 884], size: 36, width: 400, color: '#f6ecd2' },
      ...etiquetteBoite(1250, 1296, 0.82),
    ],
    hotspots: [
      {
        id: 'boite', when: '!ouverte', rect: [1020, 960, 470, 340], stand: [880, 1360],
        verbs: { look: ['o:boite.regard', { set: 'noeud' }, { note: 'noeud' }], talk: [{ talk: 'boite' }], take: ['j:boite.tirer', 'o:boite.dedans', { set: 'noeud' }, { note: 'noeud' }], use: ['o:boite.secouer'] },
        items: { tampon: ['j:boite.tampon'], sandwich: ['j:boite.sandwich'], _: ['j:boite.objet'] },
      },
      {
        id: 'brouillon', when: 'ouverte', rect: [1020, 800, 470, 500], stand: [880, 1360],
        verbs: { look: ['o:brouillon.regard'], talk: ['n:brouillon.parler', 'o:brouillon.loin'], use: [{ go: 'planete' }] }, items: { _: ['o:brouillon.objet', { go: 'planete' }] },
      },
      { id: 'reglement', when: '!roule', rect: [930, 690, 140, 390], stand: [900, 1230], verbs: { look: ['o:reglement.regard'], take: [{ give: 'reglement' }, { set: 'roule' }, 'o:reglement.prendre'] }, items: { _: ['o:reglement.objet'] } },
      { id: 'ecriteau', rect: [1270, 790, 460, 130], stand: [1660, 1200], verbs: { look: ['o:ecriteau.regard'] }, items: { _: ['o:panneau.objet'] } },
      { id: 'fil', rect: [1180, 480, 960, 300], stand: [1800, 1200], verbs: { look: ['o:fil.regard'], take: ['o:fil.prendre'] }, items: { _: ['o:fil.objet'] } },
      { id: 'etiq_fil', when: '!etiq_prise', rect: [2160, 710, 150, 210], stand: [2130, 1200], verbs: { look: ['o:etiq_fil.regard'], take: [{ give: 'etiquette' }, { set: 'etiq_prise' }, 'o:etiq_fil.prendre'] }, items: { tampon: ['o:etiq_fil.tampon'], _: ['o:fil.objet'] } },
      { id: 'cheminee', rect: [700, 0, 330, 300], stand: [980, 1200], verbs: { look: ['o:cheminee.regard'] }, items: { _: ['o:panneau.objet'] } },
      exit('porte_atelier', [350, 600, 360, 410], [530, 1190], 'atelier', 'o:porte_atelier.regard'),
      exit('porte_reserve', [760, 640, 170, 370], [850, 1190], 'magasin', 'o:porte_reserve.regard'),
    ],
  },

  magasin: {
    music: 'manege', walk: [230, 1200, 2300, 1400], depth: [0.76, 0.86], enter: { cour: [330, 1340] },
    actors: { vrac: { rig: 'vrac', at: [1720, 1380], scale: 0.86, head: 830, shadow: 300, mirror: true } },
    props: [{ image: 'lorgnette_cale', when: '!echange' }, { image: 'reglement_cale', when: 'echange' }],
    labels: [{ key: 'panneau.oceans', at: [2140, 358], size: 50, width: 500, color: '#f6ecd2' }, { key: 'panneau.nuages', at: [2140, 418], size: 50, width: 500, color: '#f6ecd2' }],
    hotspots: [
      exit('sortie_cour', [0, 1100, 210, 340], [250, 1340], 'cour', 'o:sortie_cour.regard'),
      { id: 'montagnes', rect: [80, 90, 740, 240], stand: [500, 1220], verbs: { look: ['o:montagnes.regard'], take: ['v:montagnes.prendre'] }, items: { _: ['v:rayon.objet'] } },
      { id: 'oceans', rect: [930, 170, 730, 170], stand: [1000, 1220], verbs: { look: ['o:oceans.regard'], take: ['v:oceans.prendre'] }, items: { _: ['v:rayon.objet'] } },
      { id: 'nuages', rect: [140, 480, 640, 160], stand: [500, 1220], verbs: { look: ['o:nuages.regard'], take: ['v:nuages.prendre'] }, items: { _: ['v:rayon.objet'] } },
      { id: 'parfaits', rect: [90, 750, 740, 200], stand: [500, 1220], verbs: { look: ['o:parfaits.regard'], take: ['v:parfaits.prendre'] }, items: { _: ['v:rayon.objet'] } },
      {
        id: 'lorgnette_cale', when: '!echange', rect: [1070, 830, 170, 370], stand: [960, 1290],
        verbs: { look: ['o:lorgnette_cale.regard'], take: ['v:lorgnette_cale.non'] },
        items: {
          reglement: [{ lose: 'reglement' }, { sfx: 'pouf' }, { give: 'lorgnette' }, { set: 'echange' }, 'v:echange.soutient', 'o:echange.bouts', { note: 'bouts' }],
          sandwich: ['v:lorgnette_cale.sandwich'], _: ['v:lorgnette_cale.objet'],
        },
      },
      { id: 'reglement_cale', when: 'echange', rect: [1070, 830, 170, 370], stand: [960, 1290], verbs: { look: ['o:reglement_cale.regard'], take: ['v:reglement_cale.non'] }, items: { _: ['v:reglement_cale.objet'] } },
      { id: 'bache', rect: [1900, 560, 480, 520], stand: [2100, 1220], verbs: { look: ['o:bache.regard'], take: ['v:bache.non'] }, items: { _: ['v:bache.non'] } },
      { id: 'arrosoir', rect: [2380, 920, 180, 190], stand: [2280, 1240], verbs: { look: ['o:arrosoir.regard'], take: ['v:arrosoir.non'] }, items: { _: ['v:rayon.objet'] } },
      { id: 'vrac', rect: [1500, 560, 420, 820], stand: [1310, 1380], verbs: { look: ['o:vrac.regard'], talk: [vary('vrac', ['v:vrac.salut'], ['v:vrac.salut2']), { talk: 'vrac' }] }, items: { sandwich: ['v:vrac.sandwich'], lorgnette: ['v:vrac.lorgnette'], _: ['v:vrac.objet'] } },
    ],
  },

  atelier: {
    music: 'manege', walk: [260, 1230, 1880, 1350], depth: [0.78, 0.86], enter: { cour: [420, 1330] },
    actors: {
      theodule: { rig: 'theodule', at: [2180, 1370], scale: 0.9, head: 960, mirror: true, when: '!entree' }, theodule_peur: { rig: 'theodule', at: [2180, 1370], scale: 0.9, head: 960, mirror: true, when: 'entree' },
      parangon: { rig: 'parangon', at: [420, 1395], scale: 0.86, head: 950, shadow: 220, when: 'entree' },
    },
    props: [{ image: 'etabli', z: 1376 }],
    labels: [{ key: 'panneau.bulletin', at: [248, 512], size: 44, width: 240, angle: -4 }, { key: 'panneau.presque', at: [256, 610], size: 74, width: 270, angle: -4, hand: true, color: '#a8322f' }],
    hotspots: [
      exit('sortie_cour', [0, 1100, 210, 340], [280, 1330], 'cour', 'o:sortie_cour.regard'),
      { id: 'bulletin', rect: [90, 420, 330, 330], stand: [420, 1240], verbs: { look: ['o:bulletin.regard', { set: 'bulletin' }, { note: 'bulletin' }], take: ['t:bulletin.prendre'] }, items: { tampon: ['o:bulletin.tampon'], _: ['o:panneau.objet'] } },
      { id: 'suspendus', rect: [760, 90, 1040, 470], stand: [1250, 1240], verbs: { look: ['o:suspendus.regard'] }, items: { _: ['o:fil.objet'] } },
      { id: 'gommes', rect: [1450, 980, 320, 120], stand: [1600, 1240], verbs: { look: ['o:gommes.regard'], take: ['t:gommes.prendre'] }, items: { _: ['t:gommes.objet'] } },
      {
        id: 'tasse', rect: [880, 960, 210, 140], stand: [960, 1240],
        verbs: { look: ['o:tasse.regard', { note: 'tasse' }], take: ['t:tasse.prendre'] },
        items: {
          carte: [si('pouce', ['o:tasse.deja'], [si('empreinte', ['n:tasse.plis', 'o:tasse.trouve', { set: 'pouce' }, { note: 'pouce' }], ['o:tasse.rapport'])])],
          sandwich: ['t:tasse.sandwich'], _: ['t:tasse.objet'],
        },
      },
      {
        id: 'theodule', rect: [2010, 500, 340, 870], stand: [1860, 1345],
        verbs: { look: ['o:theodule.regard'], talk: [vary('theodule', ['t:theodule.salut'], ['t:theodule.salut2']), { talk: 'theodule' }] },
        items: { carte: [si('pouce', ['o:theodule.carte2'], ['t:theodule.carte'])], sandwich: ['t:theodule.sandwich'], etiquette: ['t:theodule.etiquette'], _: ['t:theodule.objet'] },
      },
    ],
  },

  planete: planete('cour', {
    z_ville: {
      look: [si('oeil', ['o:z_ville.regard2'], ['o:z_ville.regard'])], vers: entrer('rature', vary('ville', ['h:arrivee.ville'], [{ sfx: 'pas' }])),
      talk: [si('oeil', ['o:oeil.assez'], [si('guichet', cligner, ['o:oeil.pourquoi'])])],
      items: { etiquette: vierge, etiquette_recu: ['o:z_ville.etiquette'], sandwich: [si('faim', ['p:z_ville.sandwich', 'o:z_ville.sandwich2'], pasFaim)], tampon: ['p:z_ville.tampon'] },
    },
    z_mont: { when: 'mont', look: ['o:z_mont.regard'], items: { etiquette_recu: ['o:z_mont.etiquette'] } },
    z_desert: {
      look: [si('place', ['o:z_desert.regard2'], ['o:z_desert.regard'])], vers: entrer('rature', vary('desert', ['n:arrivee.desert', 'h:arrivee.desert2'], ['n:arrivee.desert'])),
      items: {
        etiquette: vierge, sandwich: [si('faim', ['o:z_desert.sandwich'], pasFaim)],
        etiquette_recu: [{ lose: 'etiquette_recu' }, { sfx: 'tampon' }, { set: 'place' }, 'n:place.posee', 'h:place.balais', 'p:place.annexe', { note: 'place' }],
      },
    },
    z_mer: {
      look: ['o:z_mer.regard'], vers: entrer('rature', { sfx: 'plouf' }, vary('mer', ['n:arrivee.mer', 'c:arrivee.coin', 'o:arrivee.pardon'], ['n:arrivee.mer2'])),
      items: { etiquette: vierge, etiquette_recu: ['o:z_mer.etiquette'], sandwich: [si('faim', ['c:z_mer.sandwich'], pasFaim)] },
    },
    z_vallee: { look: ['o:z_vallee.regard'], items: { etiquette: vierge, etiquette_recu: ['o:z_vallee.etiquette'], sandwich: [si('faim', ['o:z_vallee.sandwich'], pasFaim)] } },
    z_pres: {
      look: ['o:z_pres.regard'], vers: entrer('rature', vary('pres', ['n:arrivee.girafe', 'g:arrivee.chevilles', 'n:arrivee.girafe2'], ['g:arrivee.chevilles2'])),
      items: {
        etiquette: vierge, etiquette_recu: ['g:z_pres.etiquette'],
        sandwich: [si('faim', [{ lose: 'sandwich' }, { sfx: 'miette' }, { set: 'mont' }, 'n:mont.pose', 'h:mont.crie', 'p:mont.annexe', 'g:mont.merci', { note: 'mont' }], pasFaim)],
      },
    },
    z_bord: { look: ['o:z_bord.regard'], vers: entrer('bord', vary('bord', ['k:arrivee.bord'], [{ sfx: 'pas' }])), items: { etiquette: vierge, etiquette_recu: ['o:z_bord.etiquette'], sandwich: [si('faim', ['k:z_bord.sandwich'], pasFaim)] } },
  }, traces),

  rature: {
    music: 'jouet', walk: [260, 1200, 2400, 1400], depth: [0.76, 0.86], enter: { planete: [660, 1370], bord: [320, 1340] },
    actors: {
      paulette: { rig: 'paulette', at: [1960, 1375], scale: 1, head: 730, shadow: 170, mirror: true },
      rat1: { rig: 'rat1', at: [2270, 1290], scale: 1.1, head: 390, shadow: 70, mirror: true }, rat3: { rig: 'rat3', at: [2420, 1370], scale: 1.2, head: 420, shadow: 75, mirror: true },
    },
    props: rues, labels: enseignes,
    hotspots: [
      { id: 'guichet', rect: [1400, 600, 520, 420], stand: [1560, 1250], verbs: { look: ['o:guichet.regard'], use: [si('geant_ok', ['p:guichet.ouvert'], ['p:guichet.ticket', 'n:guichet.traverse'])] }, items: { _: ['p:guichet.objet'] } },
      { id: 'affiches', rect: [900, 730, 220, 230], stand: [1010, 1230], verbs: { look: ['o:affiches.regard', { note: 'affiche' }] }, items: { _: ['o:panneau.objet'] } },
      { id: 'menu', rect: [300, 910, 200, 280], stand: [560, 1240], verbs: { look: ['o:menu.regard', 'h:menu.dimanche', { set: 'faim' }, { note: 'faim' }] }, items: { sandwich: [si('faim', ['o:menu.sandwich2'], ['o:menu.sandwich'])], _: ['o:panneau.objet'] } },
      { id: 'barrieres', when: '!place', rect: [780, 1110, 700, 230], stand: [760, 1330], verbs: { look: ['o:barrieres.regard', { set: 'barrieres' }, { note: 'barrieres' }] }, items: { etiquette_recu: ['o:barrieres.etiquette'], _: ['o:barrieres.objet'] } },
      { id: 'grand_place', when: 'place', rect: [780, 1200, 780, 210], stand: [700, 1320], verbs: { look: ['o:grand_place.regard'], use: ['o:grand_place.trou'] }, items: { _: ['o:barrieres.objet'] } },
      { id: 'mont', when: 'mont', rect: [190, 650, 460, 250], stand: [560, 1220], verbs: { look: ['o:mont.regard'], use: ['h:mont.interdit'] }, items: { _: ['o:mont.objet'] } },
      { id: 'habitants', rect: [2160, 860, 360, 510], stand: [2150, 1385], verbs: { look: ['o:habitants.regard'], talk: [vary('habitants', ['h:habitants.matin'], ['h:habitants.girafes'], ['h:habitants.deborder'])] }, items: { _: ['h:habitants.objet'] } },
      {
        id: 'paulette', rect: [1790, 680, 340, 700], stand: [1620, 1385],
        verbs: { look: ['o:paulette.regard'], talk: [vary('guichet', ['p:paulette.salut'], ['p:paulette.salut2']), { talk: 'guichet' }] },
        items: { sandwich: ['p:paulette.sandwich'], etiquette: ['p:paulette.etiquette'], etiquette_recu: ['p:paulette.recu'], tampon: ['p:paulette.tampon'], _: ['p:paulette.objet'] },
      },
      exit('chemin_bord', [0, 1110, 230, 330], [290, 1340], 'bord', 'o:chemin_bord.regard'),
    ],
  },

  /** Rature regarde le ciel, et le ciel regarde Rature. */
  rature_oeil: {
    art: 'rature', music: 'jouet', walk: [260, 1200, 2400, 1400], depth: [0.76, 0.86], close: [1400, 420], enter: { start: [1280, 1370] },
    actors: {
      paulette: { rig: 'paulette', at: [1960, 1375], scale: 1, head: 730, shadow: 170, mirror: true }, rat0: { rig: 'rat0', at: [900, 1330], scale: 1.1, head: 390, shadow: 70 },
      rat1: { rig: 'rat1', at: [2270, 1290], scale: 1.1, head: 390, shadow: 70, mirror: true }, rat3: { rig: 'rat3', at: [2420, 1370], scale: 1.2, head: 420, shadow: 75, mirror: true },
    },
    props: [{ image: 'oeil' }, ...rues], labels: enseignes, hotspots: [],
  },

  bord: {
    music: 'jouet', walk: [260, 1180, 1620, 1400], depth: [0.78, 0.88], enter: { planete: [760, 1370], rature: [320, 1340] },
    actors: { gardien: { rig: 'rat3', at: [1260, 1370], scale: 1.35, head: 470, shadow: 85, mirror: true } },
    props: [], labels: [{ key: 'panneau.arrete', at: [1400, 743], size: 36, width: 420, color: '#f6ecd2' }, { key: 'panneau.carton', at: [1400, 787], size: 36, width: 420, color: '#f6ecd2' }],
    hotspots: [
      { id: 'vallee_loin', rect: [260, 710, 880, 340], stand: [700, 1210], verbs: { look: [si('empreinte', ['o:vallee_loin.regard2'], ['o:vallee_loin.regard', 'n:vallee_loin.recule', 'o:vallee_loin.pouce', { set: 'empreinte' }, { note: 'empreinte' }])] }, items: { _: ['o:vallee_loin.objet'] } },
      { id: 'pancarte', rect: [1160, 690, 480, 140], stand: [1080, 1220], verbs: { look: ['o:pancarte.regard'] }, items: { _: ['o:panneau.objet'] } },
      { id: 'ficelle', rect: [1900, 0, 400, 1330], stand: [1600, 1340], verbs: { look: ['o:ficelle.regard'], take: ['k:ficelle.non'] }, items: { _: ['k:ficelle.non'] } },
      { id: 'gardien', rect: [1150, 940, 230, 440], stand: [980, 1385], verbs: { look: ['o:gardien.regard'], talk: [vary('gardien', ['k:gardien.monde', 'o:gardien.apres', 'k:gardien.pouce'], ['k:gardien.photo'], ['k:gardien.six'])] }, items: { sandwich: ['k:gardien.sandwich'], _: ['k:gardien.objet'] } },
      exit('chemin_rature', [0, 1110, 230, 330], [290, 1340], 'rature', 'o:chemin_rature.regard'),
    ],
  },
};

export const items: Record<string, ItemSpec> = {
  tampon: { look: ['o:vue.tampon'] },
  sandwich: { look: ['o:vue.sandwich'], use: ['o:vue.sandwich_manger'] },
  reglement: { look: ['o:vue.reglement', { note: 'reglement' }] },
  etiquette: { look: ['o:vue.etiquette'] },
  etiquette_recu: { look: ['o:vue.etiquette_recu'] },
  carte: { look: [si('empreinte', ['o:vue.carte2'], ['o:vue.carte'])] },
};

export const combos: Record<string, Step[]> = {
  'etiquette+tampon': [si('geant_ok', [{ lose: 'etiquette' }, { sfx: 'tampon' }, { give: 'etiquette_recu' }, 'o:tamponner.fait'], ['o:tamponner.quoi'])],
  'sandwich+tampon': ['o:tamponner.sandwich'], 'etiquette+sandwich': ['o:tamponner.deja'],
  'tampon+_': ['o:combi.tampon'], 'sandwich+_': ['o:combi.sandwich'], 'reglement+_': ['o:combi.reglement'], 'etiquette+_': ['o:combi.etiquette'], 'etiquette_recu+_': ['o:combi.etiquette'], 'carte+_': ['o:combi.carte'],
};

export const dialogues: Record<string, Dialogue> = {
  boite: {
    with: 'boite', choices: [
      { id: 'qui', steps: ['j:boite.qui', 'o:boite.combien', 'j:boite.combien2'] },
      { id: 'virages', steps: ['j:boite.virages', 'o:boite.valise', 'j:boite.valise2'] },
      { id: 'ordre', steps: ['j:boite.ordre'] },
      { id: 'ouvrir', when: 'noeud', steps: [{ talk: null }, 'n:ouvrir.silence', { sfx: 'ficelle' }, { set: 'ouverte' }, 'n:ouvrir.glisse', 'j:ouvrir.premier', 'o:ouvrir.planete', { note: 'planete' }] },
    ],
  },
  vrac: {
    with: 'vrac', choices: [
      { id: 'metier', steps: ['v:vrac.metier', 'o:vrac.nuage', 'v:vrac.lourd'] },
      { id: 'planete', steps: ['v:vrac.planete', 'v:vrac.volcan'] },
      { id: 'fabrique', steps: ['v:vrac.fabrique', { note: 'theodule' }] },
      { id: 'petit', steps: ['v:vrac.petit', 'o:vrac.petit2', 'v:vrac.petit3'] },
    ],
  },
  guichet: {
    with: 'paulette', choices: [
      { id: 'plainte', when: '!geant_ok', steps: ['p:guichet.geants', { set: 'guichet' }, { note: 'geants' }] },
      {
        id: 'geant', when: 'guichet & !geant_ok', lie: 'geant',
        steps: [si('oeil', [{ lie: 'geant' }, 'o:geant.dit', 'p:geant.poussiere', 'o:geant.clocher', 'p:geant.recu', { set: 'geant_ok' }, 'p:geant.demandes', { note: 'demandes' }],
          [...bluff('o:geant.bafouille', { lie: 'geant' }), vary('geant', ['p:geant.non'], ['p:geant.non2'])])],
      },
      { id: 'matin', when: 'guichet & !geant_ok', steps: ['o:geant.matin', 'p:geant.matin2'] },
      { id: 'chaise', when: 'guichet & !geant_ok', steps: ['o:geant.chaise', 'p:geant.chaise2'] },
      { id: 'dernier', when: 'guichet & !geant_ok', steps: ['p:geant.dernier'] },
      { id: 'yeux', when: 'geant_ok', steps: ['o:geant.deux', 'p:geant.deux2'] },
      { id: 'recu', when: 'geant_ok & !place', steps: ['p:demande.recu', 'o:demande.taille', 'p:demande.taille2'] },
      { id: 'manger', when: 'geant_ok & !mont', steps: ['p:demande.manger', 'n:demande.menu'] },
      { id: 'createur', when: 'place & mont', steps: [si('carte_don', ['p:createur.encore'], ['p:createur.parti', 'o:createur.phrase', 'p:createur.trace', { give: 'carte' }, { set: 'carte_don' }, { note: 'carte' }])] },
    ],
  },
  theodule: {
    with: 'theodule', choices: [
      { id: 'planete', steps: ['t:theodule.jamais', 'o:theodule.gomme'] },
      { id: 'mondes', steps: ['t:theodule.mondes', 'o:theodule.vides', 't:theodule.vides2'] },
      { id: 'presque', when: 'bulletin', steps: ['t:theodule.presque', 'n:theodule.presque2'] },
      {
        id: 'vallee', when: 'pouce',
        steps: [
          { talk: null }, 'o:aveu.vallee', 'n:aveu.pouce', 't:aveu.ratee', 'o:aveu.annexe', 't:aveu.ils', { sfx: 'porte' }, { set: 'entree' }, 'n:aveu.porte', 'm:aveu.habite', 't:aveu.madame', 'm:aveu.midi', 'n:aveu.fin', { act: 'acte2' },
        ],
      },
    ],
  },
};
