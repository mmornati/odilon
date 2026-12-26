/**
 * Acte 3 : le terminus. Faire poser les rails par tout le train, trouver qui attend M. Aiguillon, et de quel côté.
 * Puis se taire, régler vingt ans de nuits, et descendre par la bonne porte.
 */
import type { Choice, Cond, Dialogue, ItemSpec, SceneSpec, StartSpec, Step } from '@odilon/engine/core';
import { bluff, detail, exit, morceaux, si, valise, vary } from './outils.ts';

/** La chaîne : chacun à son poste. Le reste est faux, sans conséquence. */
const POSTES = { pingouins: 'glisser', tampon: 'rouler', roupillon: 'monter', sanzavis: 'compter', moi: 'poser' } as const;
const NOMS = Object.keys(POSTES) as (keyof typeof POSTES)[];
const complet: Cond = NOMS.map((n) => `c_${n}`).join(' & ');
const chaine: Choice[] = NOMS.flatMap((nom) => Object.values(POSTES).map((poste): Choice => ({
  id: `${nom}_${poste}`, pick: [nom, poste], when: `!c_${nom} & !c_${NOMS.find((n) => POSTES[n] === poste)}${nom === 'moi' ? '' : ` & v_${nom}`}`,
  steps: POSTES[nom] === poste
    ? [`n:chaine.${nom}`, { set: `c_${nom}` }, si(complet, [{ sfx: 'rail' }, 'n:chaine.part', { set: 'chaine' }, { sfx: 'rail' }, 'b:chaine.tient', 'o:chaine.devant', { note: 'chaine' }, { talk: null }])]
    : [vary(`non_${nom}`, [`b:chaine.${nom}_non`], [`n:chaine.${nom}_non2`])],
})));

/** Le vieux plan : qui, et de quel côté. */
const ENDROITS = ['f_gauche', 'f_droite', 'q_gauche', 'q_droite'] as const;
const placer: Choice[] = (['jeune', 'dame'] as const).flatMap((qui) => ENDROITS.map((ou): Choice => {
  const bon = qui === 'jeune' ? ou === 'f_gauche' : ou === 'q_droite';
  return {
    id: `${qui}_${ou}`, pick: [qui, ou], when: `!place_${qui}${qui === 'dame' ? ' & annonce' : ''}`,
    steps: bon ? [`o:placer.${qui}`, { set: `place_${qui}` }, si('place_jeune & place_dame', ['n:placer.dos', 'o:placer.compris', { set: 'plan_ok' }, { note: 'plan_ok' }, { talk: null }], [`o:placer.${qui}_seul`])] : [`o:placer.${qui}_${ou}`],
  };
}));

const attendre: Step[] = [
  'o:gants.quelquun', 'a:gants.freine', 'o:gants.faux', { lose: 'gants' }, { set: 'gants_poses' }, 'n:gants.pose', { talk: 'gants' },
];
const versMachine: Step[] = [{ go: 'locomotive' }, si('!ouverte', [{ slide: [1540, 1378] }])];

export const depart: StartSpec = {
  scene: 'toit_vide', items: ['etiquettes', 'recu'], flags: ['etiquete', 'monte', 'pese', 'defaite', 'rendue', 'frein', 'en_regle', 'reve', 'aide', 'nez'],
  script: [{ dark: true }, 'n:vide.file', { dark: false }, 'b:vide.sol', 'o:vide.devant', 'b:vide.rien', 'o:vide.derriere', { sfx: 'rail' }, 'n:vide.tient', 'b:vide.deux', { note: 'vide' }],
};

export const scenes: Record<string, SceneSpec> = {
  toit_vide: {
    art: 'toit', music: 'machine', travel: 210, walk: [330, 1215, 2300, 1400], depth: [0.64, 0.76], enter: { start: [760, 1310], wagon7_fin: [560, 1260], couloir_fin: [2080, 1250], locomotive: [2280, 1260] },
    actors: {
      berthe: { rig: 'berthe', at: [1270, 1375], scale: 0.82, head: 980, shadow: 300, when: '!attend' },
      berthe_gants: { rig: 'berthe_gants', at: [1270, 1375], scale: 0.82, head: 980, shadow: 300, when: 'attend', dress: [{ piece: 'gants', hide: true }] },
    },
    props: [{ image: 'rails_vide', when: 'chaine' }, { image: 'outils', z: 1300 }], labels: [],
    hotspots: [
      { id: 'ciel', rect: [0, 40, 2300, 480], stand: [1000, 1230], verbs: { look: ['o:vide.ciel'] }, items: { _: ['o:planete.objet'] } },
      exit('trappe_sept', [170, 850, 430, 360], [560, 1230], 'wagon7_fin', 'o:sortie.wagon7'),
      exit('trappe_avant', [1910, 920, 390, 290], [2060, 1230], 'couloir_fin', 'o:sortie.avant'),
      {
        id: 'machine', rect: [2320, 600, 240, 500], stand: [2290, 1230],
        verbs: { look: ['o:machine.regard'], use: [si('chaine', versMachine, ['b:machine.vide', { note: 'machine' }])] }, items: { _: ['o:sortie.objet'] },
      },
      { id: 'outils', rect: [1550, 1060, 350, 235], stand: [1840, 1330], verbs: { look: ['o:annonce.regard', 'o:annonce.lit', 'o:annonce.dos', { set: 'annonce' }, { note: 'annonce' }], use: ['b:outils.non'] }, items: { _: ['b:outils.objet'] } },
      {
        id: 'berthe3', rect: [1040, 580, 470, 780], stand: [740, 1390],
        verbs: { look: [si('attend', ['o:berthe3.regard2'], ['o:berthe3.regard'])], talk: [vary('berthe3', ['b:berthe3.salut'], ['b:berthe3.salut2']), { talk: 'berthe3' }] },
        items: { etiquettes: ['b:berthe.etiquettes'], recu: ['b:berthe.recu'], amende: ['b:berthe3.amende'], amende_tampon: ['b:berthe3.amende'], amende_reglee: ['b:berthe3.amende'], gants: ['b:berthe3.gants'], _: ['b:berthe.objet'] },
      },
      valise({}, {}, '!ouverte'),
    ],
  },

  wagon7_fin: {
    art: 'wagon7', music: 'wagon7', walk: [300, 1190, 2420, 1405], depth: [0.62, 0.74], enter: { toit_vide: [860, 1392] },
    actors: {
      pingouin: { rig: 'pingouin', at: [1090, 1230], scale: 0.72, head: 380 }, pingouin2: { rig: 'pingouin2', at: [1290, 1230], scale: 0.69, head: 380 }, pingouin3: { rig: 'pingouin3', at: [1490, 1230], scale: 0.66, head: 380 },
      tampon: { rig: 'tampon4', at: [480, 1330], scale: 0.56, head: 960, shadow: 280 },
      sanzavis_nu: { rig: 'sanzavis_nu', at: [1890, 1300], scale: 0.78, head: 1010, mirror: true, shadow: 200 },
    },
    props: [{ image: 'rails_tas', when: '!chaine', z: 1366 }, { image: 'table', z: 1370 }, { image: 'nappe_table', z: 1371 }, { image: 'bols', z: 1372 }],
    labels: [{ key: 'panneau.sept', at: [1680, 440], size: 36, width: 300, color: '#f6ecd2' }, { key: 'panneau.sept2', at: [1680, 488], size: 32, width: 300, color: '#f6ecd2' }, { key: 'panneau.janvier', at: [2416, 850], size: 34, width: 190, angle: 3, color: '#a8322f' }],
    hotspots: [
      exit('trappe', [1060, 0, 460, 170], [900, 1390], 'toit_vide', 'o:sortie.toit'),
      { id: 'reserve', rect: [2060, 1180, 480, 190], stand: [1740, 1400], when: '!chaine', verbs: { look: ['o:reserve.regard', { note: 'reserve' }], take: ['o:reserve.prendre'] }, items: { _: ['o:reserve.objet'] } },
      {
        id: 'pingouins2', rect: [980, 960, 640, 230], stand: [860, 1390],
        verbs: { look: ['o:pingouins2.regard'], talk: [si('chaine', ['n:pingouins2.fiers'], ['o:pingouins2.demande', 'n:pingouins2.glissent', { set: 'v_pingouins' }, { note: 'v_pingouins' }])] }, items: { _: ['n:pingouins.objet'] },
      },
      {
        id: 'tampon3', rect: [270, 780, 480, 540], stand: [800, 1385],
        verbs: { look: ['o:tampon2.regard'], talk: [si('chaine', ['t:tampon3.apres'], ['o:tampon3.demande', 't:tampon3.roulettes', { set: 'v_tampon' }, { note: 'v_tampon' }])] },
        items: {
          amende: ['t:amende.nuits', { talk: 'amende' }], amende_tampon: ['t:amende.deja'], amende_reglee: ['t:amende.deja'], gants: ['t:tampon3.gants'],
          etiquettes: ['t:tampon.etiquettes'], recu: ['t:tampon.recu'], _: ['t:tampon.objet'],
        },
      },
      {
        id: 'sanzavis2', rect: [1720, 500, 330, 790], stand: [1660, 1400],
        verbs: { look: ['o:sanzavis2.regard'], talk: [si('chaine', ['s:sanzavis2.apres'], ['o:sanzavis2.demande', 's:sanzavis2.compte', { set: 'v_sanzavis' }, { note: 'v_sanzavis' }])] },
        items: {
          amende: ['s:amende.avant'], amende_reglee: ['s:amende.fait'],
          amende_tampon: ['s:amende.contresigne', { sfx: 'papier' }, 's:amende.rien', 's:amende.regle', { lose: 'amende_tampon' }, { give: 'amende_reglee' }, { note: 'contresigne' }],
          gants: ['s:sanzavis2.gants'], etiquettes: ['s:sanzavis.etiquettes'], recu: ['s:sanzavis.recu'], _: ['s:sanzavis.objet'],
        },
      },
      valise({}, {}, '!ouverte'),
    ],
  },

  couloir_fin: {
    art: 'couloir', music: 'machine', travel: 150, walk: [170, 1160, 2420, 1400], depth: [0.62, 0.76], enter: { toit_vide: [1400, 1300], cabine_fin: [1330, 1200] },
    actors: {
      roupillon: { rig: 'roupillon', at: [790, 1290], scale: 0.74, head: 1080, dress: [{ piece: 'oeil-ouvert', hide: true }] },
      hortense: { rig: 'hortense', at: [1980, 1345], scale: 0.76, head: 900, shadow: 230, mirror: true }, ficus: { rig: 'ficus', at: [1640, 1350], scale: 0.78, head: 500, shadow: 105 },
    },
    props: [],
    labels: [
      { key: 'panneau.consigne', at: [1320, 844], size: 31, width: 410, color: '#f6ecd2' }, { key: 'panneau.consigne2', at: [1320, 886], size: 31, width: 410, color: '#f6ecd2' },
      { key: 'panneau.article', at: [2010, 63], size: 27, width: 370, color: '#f6ecd2' }, { key: 'panneau.article2', at: [2010, 99], size: 27, width: 370, color: '#f6ecd2' },
      { key: 'panneau.service', at: [1725, 378], size: 32, width: 116, angle: -1, color: '#a8322f' }, { key: 'panneau.service2', at: [1725, 424], size: 24, width: 116, angle: -1 },
    ],
    hotspots: [
      exit('trappe_couloir', [1230, 0, 180, 150], [1400, 1200], 'toit_vide', 'o:sortie.toit'),
      exit('cabine', [1050, 280, 540, 780], [1330, 1180], 'cabine_fin', 'o:sortie.cabine'),
      { id: 'service', rect: [1655, 320, 145, 160], stand: [1560, 1180], verbs: { look: ['o:service.regard', { set: 'service' }, { note: 'service' }] }, items: { _: ['o:panneau.objet'] } },
      { id: 'miroir', rect: [2215, 160, 310, 760], stand: [2300, 1180], verbs: { look: ['o:miroir.regard3'] }, items: { _: ['o:miroir.objet'] } },
      {
        id: 'roupillon3', rect: [660, 520, 330, 770], stand: [1160, 1380],
        verbs: { look: ['o:roupillon2.regard'], talk: [si('chaine', ['r:roupillon3.apres'], ['o:roupillon3.demande', 'r:roupillon3.toits', { set: 'v_roupillon' }, { note: 'v_roupillon' }])] },
        items: { etiquettes: ['r:roupillon.etiquettes'], gants: ['r:roupillon3.gants'], _: ['r:roupillon.objet'] },
      },
      { id: 'hortense3', rect: [1790, 640, 400, 700], stand: [1440, 1392], verbs: { look: ['o:hortense3.regard'], talk: [vary('hortense3', ['h:hortense3.vite'], ['h:hortense3.ficus'], ['h:hortense3.attendre'])] }, items: { gants: ['h:hortense3.gants'], etiquettes: ['h:hortense.etiquettes'], recu: ['h:hortense.recu'], _: ['h:hortense.objet'] } },
      valise({}, {}, '!ouverte'),
    ],
  },

  cabine_fin: {
    art: 'cabine', music: 'couloir', travel: 150, walk: [330, 1225, 2400, 1405], depth: [0.64, 0.76], enter: { couloir_fin: [1280, 1270] }, actors: {},
    props: [{ image: 'cloche' }, { image: 'bol_cabine' }, { image: 'plan_homme', when: 'place_jeune' }, { image: 'plan_dame', when: 'place_dame' }],
    labels: [
      { key: 'panneau.gare', at: [836, 236], size: 34, width: 460, angle: -1 }, { key: 'panneau.gauche', at: [760, 288], size: 24, width: 260, angle: -1, color: '#7d7086' }, { key: 'panneau.droite', at: [930, 470], size: 24, width: 260, angle: -1, color: '#7d7086' },
      { key: 'panneau.horaires', at: [1740, 692], size: 32, width: 280, color: '#f6ecd2' }, { key: 'panneau.depot', at: [2275, 135], size: 38, width: 390, color: '#f6ecd2' }, { key: 'panneau.depot2', at: [2275, 184], size: 38, width: 390, color: '#f6ecd2' }, { key: 'panneau.violette', at: [2350, 798], size: 27, width: 130, color: '#4a2f66' },
    ],
    hotspots: [
      {
        id: 'plan', rect: [570, 180, 530, 380], stand: [960, 1235],
        verbs: { look: [si('plan_ok', ['o:placer.compris'], ['o:plan.regard2', { note: 'plan' }])], use: [si('plan_ok', ['o:placer.compris'], ['o:plan.crayon', { talk: 'plan' }])] }, items: { _: ['o:panneau.objet'] },
      },
      { id: 'fenetre2', rect: [70, 170, 460, 460], stand: [480, 1240], verbs: { look: ['o:fenetre2.regard'] }, items: { _: ['o:fenetre.objet'] } },
      { id: 'lit', rect: [140, 820, 460, 380], stand: [700, 1260], verbs: { look: ['o:lit.regard'], use: ['o:lit.non'] }, items: { _: ['o:lit.objet'] } },
      exit('retour_cabine', [1130, 290, 280, 790], [1270, 1235], 'couloir_fin', 'o:sortie.couloir'),
      valise({}, {}, '!ouverte'),
    ],
  },

  locomotive: {
    music: 'machine', travel: 260, walk: [360, 1190, 2380, 1400], depth: [0.66, 0.78], enter: { toit_vide: [760, 1340] },
    actors: {
      aiguillon_emu: { rig: 'aiguillon_emu', at: [1930, 1370], scale: 0.84, head: 1140, mirror: true, dress: [{ piece: 'ficelle', hide: true }] },
      valise_ouverte: { rig: 'valise_ouverte', at: [1540, 1385], scale: 0.86, head: 480, when: 'ouverte & !pendue' },
    },
    props: [{ image: 'poignee', when: '!pendue' }, { image: 'valise_pendue', when: 'pendue' }],
    labels: [
      { key: 'panneau.alarme', at: [2300, 232], size: 54, width: 400, color: '#f6ecd2' }, { key: 'panneau.alarme2', at: [2300, 302], size: 31, width: 410, color: '#f6ecd2' }, { key: 'panneau.alarme3', at: [2300, 346], size: 31, width: 410, color: '#f6ecd2' },
      { key: 'panneau.article3', at: [340, 733], size: 29, width: 440, color: '#f6ecd2' }, { key: 'panneau.article4', at: [340, 772], size: 29, width: 440, color: '#f6ecd2' },
    ],
    hotspots: [
      { id: 'chaudiere', rect: [900, 80, 960, 850], stand: [1180, 1210], verbs: { look: ['o:chaudiere.regard'], use: ['o:chaudiere.non'] }, items: { _: ['o:chaudiere.objet'] } },
      { id: 'article2', rect: [100, 685, 480, 120], stand: [560, 1220], verbs: { look: ['o:article2.regard', { note: 'article2' }] }, items: { _: ['o:panneau.objet'] } },
      { id: 'fenetre3', rect: [70, 180, 540, 470], stand: [620, 1210], verbs: { look: [si('chaine', ['o:fenetre3.regard'])] }, items: { _: ['o:fenetre.objet'] } },
      {
        id: 'alarme', rect: [2080, 160, 440, 440], stand: [2260, 1230],
        verbs: {
          look: ['o:alarme.regard', { note: 'alarme' }],
          use: [si('pendue', ['o:alarme.pasmoi'], [si('regle', ['o:alarme.essaie', 'n:alarme.resiste', 'o:alarme.poids', { set: 'coince' }, { note: 'coince' }], ['o:alarme.pasmoi'])])],
        },
        items: { _: ['o:alarme.objet'] },
      },
      exit('retour_toit', [360, 820, 240, 290], [430, 1230], 'toit_vide', 'o:sortie.toit'),
      {
        id: 'valise2', rect: [1360, 960, 360, 430], stand: [1160, 1392], when: 'ouverte & !pendue',
        verbs: { look: ['o:valise2.regard', { note: 'chapeau' }], use: [si('coince', ['o:valise2.accrocher', { sfx: 'fermoirs' }, { set: 'pendue' }, 'n:valise2.pendue', 'v:valise2.grince', { note: 'pendue' }], ['o:valise2.fermer'])] },
        items: { etiquettes: ['o:valise2.etiquette'], recu: ['o:valise2.recu'], _: ['o:valise.objet'] },
      },
      {
        id: 'aiguillon4', rect: [1790, 430, 300, 930], stand: [1200, 1396],
        verbs: { look: [si('ouverte', ['o:aiguillon4.regard2'], ['o:aiguillon4.regard'])], talk: [si('ouverte', ['a:aiguillon4.salut2'], [vary('aiguillon4', ['a:aiguillon4.attendait', 'o:aiguillon4.gauche', 'a:aiguillon4.cote'], ['a:aiguillon4.encore'])]), { talk: 'machine' }] },
        items: {
          gants: attendre, amende: ['a:amende.pasencore'], amende_tampon: ['a:amende.pasencore2'],
          amende_reglee: ['o:amende.rendre', 'a:amende.zero', { lose: 'amende_reglee' }, { sfx: 'poinconneuse' }, { set: 'regle' }, 'a:amende.descendre', { note: 'regle' }],
          etiquettes: ['a:aiguillon4.etiquettes'], recu: ['a:aiguillon4.recu'], _: ['a:aiguillon.objet'],
        },
      },
      valise({}, {}, '!ouverte'),
    ],
  },

  arret: {
    art: 'locomotive', music: 'silence', walk: [360, 1190, 2380, 1400], depth: [0.66, 0.78], enter: { locomotive: [900, 1340], gauche: [900, 1340] },
    actors: { aiguillon_emu: { rig: 'aiguillon_emu', at: [1500, 1370], scale: 0.84, head: 1140, dress: [{ piece: 'ficelle', hide: true }] }, valise_posee: { rig: 'valise', at: [1880, 1385], scale: 0.84, head: 300, dress: [{ piece: 'billet', hide: true }, { piece: 'ceinture', hide: true }, { piece: 'gants', hide: true }, { piece: 'regard-sage', hide: true }, { piece: 'regard-contente', hide: true }] } },
    props: [{ image: 'poignee' }], labels: [], hotspots: [],
  },

  gauche: {
    music: 'silence', walk: [560, 1200, 2300, 1400], depth: [0.62, 0.74], enter: { arret: [2080, 1350] },
    actors: { aiguillon_sans: { rig: 'aiguillon_sans', at: [1500, 1385], scale: 0.86, head: 1100, mirror: true } }, props: [],
    labels: [{ key: 'panneau.terminus', at: [320, 470], size: 70, width: 500, color: '#f6ecd2' }, { key: 'panneau.quai_gauche', at: [320, 612], size: 38, width: 320, color: '#f6ecd2' }],
    hotspots: [
      { id: 'banc', rect: [70, 980, 500, 230], stand: [640, 1300], verbs: { look: ['o:banc.regard'], use: ['o:banc.non'] }, items: { _: ['o:banc.objet'] } },
      { id: 'horloge', rect: [780, 360, 240, 240], stand: [900, 1280], verbs: { look: ['o:horloge.regard'] }, items: { _: ['o:panneau.objet'] } },
      { id: 'aiguillon5', rect: [1320, 480, 330, 900], stand: [1880, 1396], verbs: { look: ['o:aiguillon5.regard'], talk: ['a:aiguillon5.connais', 'o:aiguillon5.autre'] }, items: { _: ['a:aiguillon.objet'] } },
      { id: 'remonter', rect: [2060, 460, 500, 680], stand: [2220, 1260], verbs: { look: ['o:remonter.regard'], use: [{ go: 'arret' }, 'n:portes.encore', { talk: 'portes' }] }, items: { _: ['o:sortie.objet'] } },
    ],
  },

  terminus: {
    music: 'aube', walk: [200, 1200, 2300, 1400], depth: [0.62, 0.74], enter: { arret: [420, 1392] },
    actors: {
      valise_posee: { rig: 'valise', at: [770, 1395], scale: 0.74, head: 300, dress: [{ piece: 'billet', hide: true }, { piece: 'ceinture', hide: true }, { piece: 'gants', hide: true }, { piece: 'regard-sage', hide: true }, { piece: 'regard-inquiete', hide: true }] },
      aiguillon_sans: { rig: 'aiguillon_sans', at: [1060, 1370], scale: 0.86, head: 1100 },
      berthe: { rig: 'berthe', at: [1840, 1380], scale: 0.86, head: 980, mirror: true, shadow: 310, when: '!rail_pris' },
      berthe_gants: { rig: 'berthe_gants', at: [1840, 1380], scale: 0.86, head: 980, mirror: true, shadow: 310, when: 'rail_pris', dress: [{ piece: 'gants', hide: true }] },
    },
    props: [{ image: 'rail_deux', when: 'rail_pris', z: 1390 }, { image: 'boite_chapeau', z: 1398, shake: 'toc' }],
    labels: [{ key: 'panneau.terminus', at: [2240, 470], size: 70, width: 500, color: '#f6ecd2' }, { key: 'panneau.quai_droite', at: [2240, 612], size: 38, width: 320, color: '#f6ecd2' }],
    hotspots: [],
  },
};

export const items: Record<string, ItemSpec> = {
  gants: { look: ['o:gants.regard'], use: ['o:gants.essayer'] },
  amende: { look: ['o:amende.regard'], use: ['o:amende.payer'] },
  amende_tampon: { look: ['o:amende.regard2'] },
  amende_reglee: { look: ['o:amende.regard3'] },
};

export const combos: Record<string, Step[]> = {
  'etiquettes+gants': ['o:combo.gants'],
  'gants+_': ['o:combo.gants'], 'amende+_': ['o:combo.papier'], 'amende_tampon+_': ['o:combo.papier'], 'amende_reglee+_': ['o:combo.papier'],
};

const epilogue: Step[] = [
  { go: 'terminus' }, 'n:droite.jour', 'b:droite.retard', 'a:droite.vingt', 'b:droite.trop', { set: 'rail_pris' }, { sfx: 'rail' }, 'n:droite.bout', 'n:fin.ficus', 'h:fin.jury', 'n:fin.roupillon', 'n:fin.sanzavis', 'n:fin.six_bis', 'n:fin.tampon',
  { sfx: 'pneumatique' }, 'o:fin.recu', 'q:fin.place', 'q:fin.pied', 'n:fin.veste', 'a:fin.ancien', 'n:fin.ticket', { note: 'ticket' }, { talk: 'ticket' },
];

export const dialogues: Record<string, Dialogue> = {
  chaine: { with: 'berthe', grid: 'paires', choices: chaine },
  plan: { with: 'sacoche', grid: 'paires', choices: placer },
  berthe3: {
    with: 'berthe',
    choices: [
      { id: 'aide', when: '!chaine', steps: ['o:berthe3.q_aide', 'b:berthe3.r_aide', { set: 'reserve' }, { note: 'reserve' }] },
      { id: 'chaine', when: 'reserve & !chaine', steps: ['o:berthe3.q_chaine', { talk: 'chaine' }] },
      { id: 'attendre', when: '!attend', steps: ['o:berthe3.q_attendre', 'b:nie.berthe', { talk: 'berthe_nie' }] },
      { id: 'dire', when: 'attend', steps: ['o:berthe3.q_dire', 'b:berthe3.r_dire'] },
    ],
  },
  berthe_nie: {
    with: 'berthe', grid: 'morceaux',
    choices: morceaux({
      personne: ['o:berthe3.personne', 'b:berthe3.personne2'],
      travail: ['o:berthe3.travail', 'b:berthe3.travail2'],
      gants: detail('chaine & plan_ok', 'attend', 'd_gants', [
        { sfx: 'rail' }, 'n:gants.tombe', 'o:gants.rarement', 'n:gants.boite', 'b:gants.huit', 'o:gants.descendu', 'b:gants.trois', { set: 'attend' }, { give: 'gants' }, { note: 'attend' }, { talk: null },
      ], ['b:gants.trois']),
    }),
  },
  machine: {
    with: 'aiguillon_emu',
    choices: [
      { id: 'attend', lie: 'attend', when: '!gants_poses', steps: [si('attend', attendre, [...bluff('o:machine.attablon'), 'a:machine.pourfreiner', { lie: 'attend' }, { note: 'quelquun' }])] },
      { id: 'freiner', when: '!ouverte', steps: ['o:machine.q_freiner', 'a:machine.r_freiner'] },
      { id: 'veste', when: '!ouverte', steps: ['o:machine.q_veste', 'a:machine.r_veste'] },
      { id: 'signer', when: 'ouverte & !regle', steps: ['o:machine.q_signer', 'a:machine.r_signer', { note: 'amende' }] },
      { id: 'boite', when: 'ouverte', steps: ['o:machine.q_boite', 'a:machine.r_boite'] },
      {
        id: 'tirer', when: 'regle',
        steps: [si('pendue', [
          'o:machine.q_tirer', 'n:machine.tire', { sfx: 'frein' }, { dark: true }, 'n:machine.freine', { go: 'arret' }, { dark: false }, 'n:portes.deux', { talk: 'portes' },
        ], ['o:machine.q_tirer', 'a:machine.coincee', { set: 'coince' }, { note: 'coince' }])],
      },
    ],
  },
  gants: {
    with: 'aiguillon_emu', stay: true,
    choices: [
      { id: 'pleure', lie: 'pleure', steps: bluff('o:gants.pleuvu', 'a:gants.pleuvu2') },
      { id: 'depecher', steps: ['o:gants.depecher', 'a:gants.depecher2'] },
      {
        id: 'taire', quiet: true,
        steps: [
          'n:gants.silence', 'n:gants.enfile', 'a:gants.mienne', { sfx: 'fermoirs' }, { set: 'ouverte' }, 'n:gants.ouvre', 'n:gants.pyjama', { note: 'ouverte' },
          'a:amende.nom', 'a:amende.anatole', 'a:amende.honte', 'a:amende.debut', { sfx: 'papier' }, 'a:amende.ecrit', { give: 'amende' }, 'a:amende.signatures', { note: 'amende' }, { talk: null },
        ],
      },
    ],
  },
  amende: {
    with: 'tampon',
    choices: [
      { id: 'payer', steps: ['o:amende.q_payer', 't:amende.r_payer'] },
      { id: 'pitie', steps: ['o:amende.q_pitie', 't:amende.r_pitie'] },
      { id: 'service', when: 'service', steps: ['o:amende.q_service', 't:amende.moins', { sfx: 'tampon' }, 'n:amende.accepte', 't:amende.habitue', { lose: 'amende' }, { give: 'amende_tampon' }, { note: 'tamponnee' }, { talk: null }] },
    ],
  },
  portes: {
    with: 'aiguillon_emu', stay: true,
    choices: [
      { id: 'gauche', steps: [{ sfx: 'porte' }, { go: 'gauche' }, 'n:gauche.vide', 'a:gauche.connais', 'o:gauche.remontons'] },
      { id: 'droite', steps: [{ sfx: 'porte' }, ...epilogue] },
    ],
  },
  ticket: {
    with: 'sacoche', stay: true,
    choices: [{ id: 'train', lie: 'train', steps: ['n:ticket.barre', { mood: 'mensonge' }, 'o:ticket.jamais', { mood: 'poli' }, 'o:ticket.ah', { sfx: 'corne' }, 'n:ticket.repart', { set: 'toc' }, { sfx: 'toctoc' }, 'n:ticket.coups', 'j:ticket.plainte', { end: true }] }],
  },
};
