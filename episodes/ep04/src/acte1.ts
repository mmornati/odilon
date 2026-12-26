/**
 * Acte 1 : le bagage. Monter dans le train comme bagage de la valise, puis trouver à qui elle est.
 * Trois passagers disent « ce n'est pas la mienne » avec un détail de trop ; les trois indices mènent au quatrième.
 */
import type { Dialogue, ItemSpec, SceneSpec, StartSpec, Step } from '@odilon/engine/core';
import { bluff, detail, morceaux, si, valise, vary } from './outils.ts';

/** Le train freine : la valise traverse le couloir, toujours vers les mêmes chaussures. */
const versCouloir: Step[] = [
  { go: 'couloir' }, { sfx: 'frein' }, { slide: [1640, 1372] }, { set: 'frein' },
  vary('frein', ['n:frein.traverse', 'o:frein.vous', 'a:frein.pente', 'o:frein.montons', 'a:frein.caractere', 'n:frein.oeil', { note: 'frein' }], ['n:frein.encore']),
];
const accrocher: Step[] = [si('laisse', ['o:ceinture.deja'], ['o:ceinture.poignet', { sfx: 'fermoirs' }, 'n:ceinture.laisse', { set: 'laisse' }, 'h:ceinture.promene', { note: 'laisse' }])];

export const depart: StartSpec = {
  scene: 'quai', items: ['etiquettes', 'recu'],
  script: [
    { dark: true }, { sfx: 'pneumatique' }, 'n:intro.tube', { dark: false }, 'q:intro.mission', { note: 'mission' }, 'a:intro.billet', 'o:intro.voici', 'a:intro.lit', 'a:intro.bienvenue', 'a:intro.vous', { talk: 'embarquer' },
  ],
};

export const scenes: Record<string, SceneSpec> = {
  quai: {
    music: 'quai_nuit', walk: [560, 1190, 2380, 1310], depth: [0.62, 0.72], enter: { start: [1010, 1300] },
    actors: { aiguillon: { rig: 'aiguillon', at: [660, 1290], scale: 0.76, head: 1140, dress: [{ piece: 'ceinture-mise', hide: true }] } },
    props: [{ image: 'aiguille_0', when: '!monte' }, { image: 'aiguille_104', when: 'monte & !pese' }, { image: 'aiguille_81', when: 'pese' }],
    labels: [
      { key: 'panneau.reglement', at: [2230, 522], size: 44, width: 500, color: '#f6ecd2' }, { key: 'panneau.reglement2', at: [2230, 575], size: 38, width: 520, color: '#f6ecd2' }, { key: 'panneau.reglement3', at: [2230, 628], size: 38, width: 520, color: '#f6ecd2' },
      { key: 'panneau.six', at: [1390, 946], size: 34 },
      { key: 'panneau.kilos', at: [1560, 598], size: 32, width: 130, color: '#a8322f', when: 'monte & !pese' }, { key: 'panneau.kilos2', at: [1560, 598], size: 32, width: 130, color: '#3f6b5a', when: 'pese' },
    ],
    hotspots: [
      { id: 'planete', rect: [150, 120, 560, 350], stand: [1000, 1200], verbs: { look: ['o:planete.regard'] }, items: { _: ['o:planete.objet'] } },
      { id: 'train', rect: [880, 640, 520, 400], stand: [1080, 1200], verbs: { look: ['o:train.regard'], use: ['a:train.non'] }, items: { _: ['o:train.objet'] } },
      { id: 'voie', rect: [900, 1045, 1560, 60], stand: [1900, 1200], verbs: { look: ['o:voie.regard', { note: 'poseuse' }] }, items: { _: ['o:train.objet'] } },
      { id: 'tube', rect: [220, 850, 230, 440], stand: [860, 1300], verbs: { look: ['o:tube.regard'], use: ['o:tube.ecouter'] }, items: { recu: ['o:tube.recu'], _: ['o:tube.objet'] } },
      { id: 'reglement', rect: [1950, 470, 560, 210], stand: [2140, 1230], verbs: { look: ['o:reglement.regard', { note: 'reglement' }] }, items: { _: ['o:reglement.objet'] } },
      {
        id: 'bascule', rect: [1400, 390, 320, 900], stand: [1330, 1262],
        verbs: { look: ['o:bascule.regard'], use: [si('pese', ['o:bascule.deja'], [si('etiquete', [{ set: 'monte' }, { sfx: 'dong' }, 'n:pesee.monte', 'a:pesee.kilos', { talk: 'pesee' }], ['a:bascule.etiquette'])])] },
        items: { etiquettes: ['o:bascule.objet'], _: ['o:bascule.objet'] },
      },
      {
        id: 'aiguillon', rect: [480, 420, 340, 870], stand: [960, 1296],
        verbs: { look: ['o:aiguillon.regard', { note: 'veste' }], talk: [vary('embarquer', ['a:embarquer.encore'], ['a:embarquer.encore2']), { talk: 'embarquer' }] },
        items: { etiquettes: ['a:aiguillon.etiquette'], recu: ['a:aiguillon.recu'], _: ['a:aiguillon.objet'] },
      },
      valise(),
    ],
  },

  wagon6: {
    music: 'train', travel: 46, walk: [330, 1190, 2380, 1400], depth: [0.64, 0.76], enter: { quai: [2080, 1300], couloir: [2280, 1240] },
    actors: {
      tampon: { rig: 'tampon4', at: [650, 1310], scale: 0.6, head: 960, shadow: 300 },
      ficus: { rig: 'ficus', at: [1290, 1350], scale: 0.82, head: 500, shadow: 110 },
      hortense: { rig: 'hortense', at: [1660, 1345], scale: 0.78, head: 900, shadow: 240 },
    },
    props: [{ image: 'flaque' }],
    labels: [
      { key: 'panneau.reserve', at: [215, 966], size: 38, width: 220, angle: -3, color: '#a8322f' }, { key: 'panneau.reserve2', at: [217, 1014], size: 24, width: 220, angle: -3 },
      { key: 'panneau.pencher', at: [2085, 463], size: 29, width: 360, color: '#f6ecd2' }, { key: 'panneau.pencher2', at: [2085, 502], size: 29, width: 360, color: '#f6ecd2' },
      { key: 'panneau.objets', at: [2085, 603], size: 29, width: 360, color: '#f6ecd2' }, { key: 'panneau.objets2', at: [2085, 642], size: 29, width: 360, color: '#f6ecd2' },
    ],
    hotspots: [
      { id: 'fenetre', rect: [860, 190, 800, 420], stand: [1080, 1210], verbs: { look: [vary('fenetre', ['o:fenetre.regard'], ['o:fenetre.regard2'])], use: ['h:fenetre.non'] }, items: { _: ['o:fenetre.objet'] } },
      { id: 'filet', rect: [60, 180, 600, 220], stand: [420, 1210], verbs: { look: ['o:filet.regard'], use: ['o:filet.monter'] }, items: { _: ['o:filet.objet'] } },
      { id: 'ecriteau', rect: [85, 910, 250, 150], stand: [340, 1230], verbs: { look: ['o:ecriteau.regard'] }, items: { _: ['o:panneau.objet'] } },
      { id: 'pencher', rect: [1890, 415, 390, 118], stand: [2090, 1210], verbs: { look: ['o:pencher.regard'] }, items: { _: ['o:panneau.objet'] } },
      { id: 'objets', rect: [1890, 555, 390, 118], stand: [2090, 1210], verbs: { look: ['o:objets.regard'] }, items: { _: ['o:panneau.objet'] } },
      {
        id: 'porte', rect: [2310, 290, 250, 790], stand: [2330, 1200],
        verbs: { look: ['o:porte.regard'], use: [si('laisse', versCouloir, ['u:porte.interdit', vary('porte', ['h:porte.promene'], ['o:porte.seul']), { note: 'promene' }])] },
        items: { ceinture: ['o:porte.ceinture'], _: ['o:sortie.objet'] },
      },
      { id: 'soucoupe', rect: [1150, 1310, 300, 85], stand: [1080, 1390], verbs: { look: [{ sfx: 'goutte' }, 'o:soucoupe.regard', { set: 'soucoupe' }, { note: 'soucoupe' }] }, items: { _: ['o:soucoupe.objet'] } },
      { id: 'ficus', rect: [1180, 930, 240, 370], stand: [1060, 1380], verbs: { look: [si('plastique', ['o:ficus.regard2'], ['o:ficus.regard', { note: 'ficus' }])], talk: ['o:ficus.parler', 'n:ficus.silence', 'h:ficus.timide'], use: ['h:ficus.non'] }, items: { etiquettes: ['o:ficus.etiquette'], _: ['h:ficus.objet'] } },
      {
        id: 'hortense', rect: [1470, 640, 420, 700], stand: [1960, 1390],
        verbs: { look: ['o:hortense.regard'], talk: [vary('hortense', ['h:hortense.salut', 'o:hortense.grince', 'h:hortense.bavard'], ['h:hortense.salut2']), { talk: 'hortense' }] },
        items: { ceinture: [si('plastique', ['h:hortense.ceinture2'], ['h:hortense.ceinture'])], etiquettes: ['h:hortense.etiquettes'], recu: ['h:hortense.recu'], _: ['h:hortense.objet'] },
      },
      { id: 'bouquet', rect: [790, 700, 200, 260], stand: [1020, 1370], verbs: { look: ['o:bouquet.regard', { sfx: 'papier' }, 'n:bouquet.tremble', { set: 'bouquet' }, { note: 'bouquet' }], take: ['t:bouquet.non'] }, items: { _: ['t:bouquet.objet'] } },
      {
        id: 'tampon', rect: [430, 800, 380, 500], stand: [1000, 1385],
        verbs: { look: ['o:tampon.regard'], talk: [vary('tampon', ['t:tampon.salut', 'o:tampon.connait', 't:tampon.promu'], ['t:tampon.salut2']), { talk: 'tampon' }] },
        items: { etiquettes: ['t:tampon.etiquettes'], recu: ['t:tampon.recu'], ceinture: ['t:tampon.ceinture'], _: ['t:tampon.objet'] },
      },
      valise({
        look: [si('defaite', [vary('valise', ['o:valise.regard'], ['o:valise.regard2'])], ['o:valise.ceinture', { note: 'ceinture' }])],
        take: [si('defaite', ['o:valise.prendre'], ['o:valise.defaire', { sfx: 'fermoirs' }, { set: 'defaite' }, { give: 'ceinture' }, 'v:valise.soulagee'])],
      }, { ceinture: accrocher }),
    ],
  },

  couloir: {
    music: 'couloir', travel: 46, walk: [170, 1160, 2420, 1400], depth: [0.62, 0.76], enter: { wagon6: [300, 1290] },
    actors: {
      roupillon: { rig: 'roupillon', at: [790, 1290], scale: 0.74, head: 1080, dress: [{ piece: 'oeil-ouvert', hide: true, when: '!frein' }, { piece: 'oeil-ferme', hide: true, when: 'frein' }] },
      aiguillon: { rig: 'aiguillon', at: [1960, 1340], scale: 0.8, head: 1140, mirror: true, dress: [{ piece: 'ceinture-mise', hide: true }] },
    },
    props: [],
    labels: [
      { key: 'panneau.consigne', at: [1320, 844], size: 31, width: 410, color: '#f6ecd2' }, { key: 'panneau.consigne2', at: [1320, 886], size: 31, width: 410, color: '#f6ecd2' },
      { key: 'panneau.article', at: [2010, 63], size: 27, width: 370, color: '#f6ecd2' }, { key: 'panneau.article2', at: [2010, 99], size: 27, width: 370, color: '#f6ecd2' },
      { key: 'panneau.service', at: [1725, 378], size: 32, width: 116, angle: -1, color: '#a8322f' }, { key: 'panneau.service2', at: [1725, 424], size: 24, width: 116, angle: -1 },
    ],
    hotspots: [
      { id: 'vers_wagon6', rect: [0, 240, 120, 840], stand: [190, 1200], verbs: { look: ['o:sortie.wagon6'], use: [{ go: 'wagon6' }] }, items: { _: ['o:sortie.objet'] } },
      { id: 'rideaux', rect: [150, 170, 520, 850], stand: [380, 1180], verbs: { look: ['o:rideaux.regard', { note: 'poinconne' }], use: ['o:rideaux.non'] }, items: { _: ['o:rideaux.objet'] } },
      { id: 'pendule', rect: [850, 205, 190, 190], stand: [1010, 1180], verbs: { look: ['o:pendule.regard'] }, items: { _: ['o:panneau.objet'] } },
      { id: 'cabine', rect: [1050, 280, 540, 780], stand: [1330, 1180], verbs: { look: ['o:cabine.regard'], use: ['a:cabine.non'] }, items: { etiquettes: ['a:cabine.etiquette'], _: ['o:sortie.objet'] } },
      { id: 'service', rect: [1655, 320, 145, 160], stand: [1660, 1180], verbs: { look: ['o:service.regard', { note: 'service' }] }, items: { _: ['o:panneau.objet'] } },
      { id: 'article', rect: [1805, 20, 410, 120], stand: [1700, 1180], verbs: { look: ['o:article.regard'] }, items: { _: ['o:panneau.objet'] } },
      { id: 'miroir', rect: [2215, 160, 310, 760], stand: [2300, 1180], verbs: { look: [vary('miroir', ['o:miroir.regard'], ['o:miroir.regard2'])] }, items: { _: ['o:miroir.objet'] } },
      {
        id: 'roupillon', rect: [660, 520, 330, 770], stand: [1230, 1380],
        verbs: {
          look: [si('frein', ['o:roupillon.regard', { set: 'oeil' }, { note: 'oeil' }])],
          talk: [vary('roupillon', ['o:roupillon.dormez', 'r:roupillon.profondement'], ['r:roupillon.encore']), { talk: 'roupillon' }],
        },
        items: { ceinture: ['r:roupillon.ceinture'], etiquettes: ['r:roupillon.etiquettes'], _: ['r:roupillon.objet'] },
      },
      {
        id: 'aiguillon2', rect: [1800, 480, 330, 850], stand: [1480, 1392],
        verbs: { look: ['o:aiguillon2.regard', { note: 'ficelle' }], talk: [vary('aiguillon2', ['a:aiguillon2.bagage'], ['a:aiguillon2.encore']), { talk: 'aiguillon' }] },
        items: {
          ceinture: [si('ind_ceinture & ind_violette & ind_vingt', [
            'n:fin1.silence', 'a:fin1.elle', 'o:fin1.trou', { lose: 'ceinture' }, { sfx: 'fermoirs' }, 'n:fin1.troisieme', { set: 'rendue' }, 'a:fin1.minci', { sfx: 'cloche' }, 'n:fin1.minuit', { sfx: 'poinconneuse' },
            'a:fin1.demain', 'o:fin1.six', 'a:fin1.justement', { act: 'acte2' },
          ], ['a:aiguillon2.ceinture', { note: 'indices' }])],
          etiquettes: ['a:aiguillon2.etiquettes'], recu: ['a:aiguillon.recu'], _: ['a:aiguillon.objet'],
        },
      },
      valise({ look: [si('frein', ['o:valise.vers'])] }, { ceinture: accrocher }),
    ],
  },
};

export const items: Record<string, ItemSpec> = {
  etiquettes: {
    look: ['o:etiquettes.regard'],
    use: [si('in:quai & !etiquete', ['o:etiquettes.ecrire', { sfx: 'papier' }, { set: 'etiquete' }, 'n:etiquettes.pose', 'a:etiquettes.contenu', { note: 'etiquete' }], ['o:etiquettes.usage'])],
  },
  recu: { look: ['o:recu.regard'], use: ['o:recu.signer'] },
  ceinture: { look: ['o:ceinture.regard', { note: 'trou' }], use: accrocher },
};

export const combos: Record<string, Step[]> = {
  'ceinture+etiquettes': ['o:combo.ceinture_etiquette'],
  'etiquettes+recu': ['o:combo.recu_etiquette'],
  'etiquettes+_': ['o:combo.etiquettes'], 'recu+_': ['o:combo.papier'], 'ceinture+_': ['o:combo.ceinture'],
};

const monter: Step[] = [
  { lie: 'bagage' }, 'o:embarquer.bagage', { dark: true }, 'n:embarquer.filet', { go: 'wagon6' }, { dark: false }, 'n:embarquer.coussin', 'h:embarquer.patronne', 'o:embarquer.presente', { note: 'chercher' },
];

export const dialogues: Record<string, Dialogue> = {
  embarquer: {
    with: 'aiguillon',
    choices: [
      { id: 'bagage', lie: 'bagage', steps: [si('etiquete & pese', monter, [...bluff('o:embarquer.badaud'), 'a:embarquer.badaud2', { lie: 'bagage' }, { note: 'bagage' }])] },
      { id: 'accompagne', steps: ['o:embarquer.accompagne', 'a:embarquer.mouchoir'] },
      { id: 'bureau', steps: ['o:embarquer.bureau', 'a:embarquer.bonne'] },
      { id: 'debout', steps: ['o:embarquer.debout', 'a:embarquer.debout2'] },
    ],
  },
  pesee: {
    with: 'aiguillon', stay: true,
    choices: [
      { id: 'poches', steps: ['o:pesee.poches', 'n:pesee.vide', 'a:pesee.toujours'] },
      { id: 'main', steps: ['n:pesee.main', 'a:pesee.main2'] },
      { id: 'souffle', steps: ['n:pesee.souffle', 'a:pesee.souffle2'] },
      { id: 'poser', steps: [{ set: 'pese' }, { sfx: 'roulettes' }, 'n:pesee.pose', 'a:pesee.grossier', { note: 'pesee' }, { talk: null }] },
    ],
  },
  hortense: {
    with: 'hortense',
    choices: [
      { id: 'valise', steps: ['o:question.valise', 'h:nie.hortense', { talk: 'hortense_nie' }] },
      { id: 'laisse', steps: ['o:hortense.q_laisse', 'h:hortense.r_laisse', { note: 'promene' }] },
      { id: 'salon', steps: ['o:hortense.q_salon', 'h:hortense.r_salon'] },
      { id: 'ceinture', when: 'plastique', steps: ['o:hortense.q_ceinture', 'h:hortense.r_ceinture'] },
    ],
  },
  hortense_nie: {
    with: 'hortense', grid: 'morceaux',
    choices: morceaux({
      pas: ['o:hortense.pas', 'h:hortense.pas2'],
      verte: ['o:hortense.verte', 'h:hortense.verte2'],
      choisie: ['o:hortense.choisie', 'h:hortense.choisie2'],
      feuille: detail('soucoupe', 'plastique', 'd_feuille', [
        'o:hortense.aucune', { sfx: 'goutte' }, 'n:hortense.goutte', 'h:hortense.forme', 'o:hortense.heureux', 'h:hortense.trouvez', { set: 'plastique' }, 'h:hortense.indice', { set: 'ind_ceinture' }, { note: 'ind_ceinture' }, { talk: 'hortense' },
      ], ['h:hortense.secret']),
    }),
  },
  tampon: {
    with: 'tampon',
    choices: [
      { id: 'valise', steps: ['o:question.valise', 't:nie.tampon', { talk: 'tampon_nie' }] },
      { id: 'ou', steps: ['o:tampon.q_ou', 't:tampon.r_ou'] },
      { id: 'quittance', steps: ['o:tampon.q_quittance', 't:tampon.r_quittance'] },
      { id: 'etiquette', when: 'ind_vingt', steps: ['o:tampon.q_etiquette', 't:tampon.r_etiquette'] },
    ],
  },
  tampon_nie: {
    with: 'tampon', grid: 'morceaux',
    choices: morceaux({
      pas: ['o:tampon.pas', 't:tampon.pas2'],
      dossier: ['o:tampon.dossier', 't:tampon.dossier2'],
      fleurs: ['o:tampon.fleurs', 't:tampon.fleurs2'],
      inquietude: detail('bouquet', 'ind_vingt', 'd_inquietude', ['o:tampon.aucune', 'n:tampon.aiguilles', 't:tampon.avoue', { talk: 'rdv' }], ['t:tampon.calme']),
    }),
  },
  rdv: {
    with: 'tampon',
    choices: [
      { id: 'objet', steps: ['o:rdv.objet', 't:rdv.objet2'] },
      { id: 'mention', steps: ['o:rdv.mention', 't:rdv.mention2'] },
      { id: 'vous', steps: ['o:rdv.vous', { sfx: 'papier' }, 'n:rdv.silence', 't:rdv.case', { sfx: 'tampon' }, 'n:rdv.remercie', 't:rdv.date', 'o:rdv.vingt', { set: 'ind_vingt' }, { note: 'ind_vingt' }, { talk: 'tampon' }] },
    ],
  },
  roupillon: {
    with: 'roupillon',
    choices: [
      { id: 'valise', steps: ['o:question.valise', 'r:nie.roupillon', { talk: 'roupillon_nie' }] },
      { id: 'arret', steps: ['o:roupillon.q_arret', 'r:roupillon.r_arret'] },
      { id: 'frere', steps: ['o:roupillon.q_frere', 'r:roupillon.r_frere'] },
    ],
  },
  roupillon_nie: {
    with: 'roupillon', grid: 'morceaux',
    choices: morceaux({
      dors: ['o:roupillon.dors', 'r:roupillon.dors2'],
      pas: ['o:roupillon.pas', 'r:roupillon.pas2'],
      oreiller: ['o:roupillon.oreiller', 'r:roupillon.oreiller2'],
      monter: detail('oeil', 'ind_violette', 'd_monter', [
        'o:roupillon.vue', 'r:roupillon.revais', 'o:roupillon.voyiez', 'r:roupillon.reve', 'r:roupillon.savon', { sfx: 'soupir' }, 'n:roupillon.sent', { set: 'ind_violette' }, { note: 'ind_violette' }, { talk: 'roupillon' },
      ], ['r:roupillon.onze']),
    }),
  },
  aiguillon: {
    with: 'aiguillon',
    choices: [
      { id: 'valise', steps: ['o:question.valise', 'a:nie.aiguillon', { talk: 'aiguillon_nie' }] },
      { id: 'service', steps: ['o:aiguillon.q_service', 'a:aiguillon.r_service', { note: 'service' }] },
      { id: 'ficelle', steps: ['o:aiguillon.q_ficelle', 'a:aiguillon.r_ficelle'] },
      { id: 'savon', when: 'ind_violette', steps: ['o:aiguillon.q_savon', 'a:aiguillon.r_savon'] },
    ],
  },
  aiguillon_nie: {
    with: 'aiguillon', grid: 'morceaux',
    choices: morceaux({
      rien: ['o:aiguillon.rien', 'a:aiguillon.rien2'],
      jamais: ['o:aiguillon.jamais', 'a:aiguillon.jamais2'],
      ceinture: [si('ind_ceinture & ind_violette & ind_vingt', ['o:aiguillon.votre', 'n:aiguillon.avale', { note: 'sa_ceinture' }], ['o:detail.trop', { note: 'd_ceinture' }])],
      train: ['o:aiguillon.train', 'a:aiguillon.train2'],
    }),
  },
};
