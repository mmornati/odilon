/**
 * Acte 2 : le wagon qui n'existe pas. En sortir par le toit, trouver un billet, prouver qu'un passager n'en a jamais eu.
 * Le bol étiqueté, le billet de M. Ficus et le rêve de M. Roupillon se rejoignent devant un miroir.
 */
import type { Dialogue, ItemSpec, SceneSpec, StartSpec, Step } from '@odilon/engine/core';
import { bluff, detail, exit, morceaux, si, valise, vary } from './outils.ts';

const reve: Step[] = [
  { sfx: 'cloche' }, 'n:reve.cloche', { sfx: 'frein' }, 'r:reve.terminus', 'r:reve.homme', 'r:reve.fenetre', 'o:reve.voit', 'r:reve.vide', 'r:reve.veste', 'o:reve.droite', 'r:reve.personne', 'n:reve.oeil', 'r:reve.moi', { set: 'reve' }, { note: 'reve' },
];
const sonner: Step[] = [si('reve', ['r:reve.assez'], [si('has:cloche & has:horaire', reve, ['r:reve.incomplet', { note: 'annonce_gare' }])])];
const certifier: Step[] = [si('certifie', ['t:certif.deja'], ['o:certif.demande', 't:certif.examen', 'n:certif.eloigne', 't:certif.racines', { sfx: 'tampon' }, 't:certif.bibelot', 't:certif.beau', { set: 'certifie' }, { give: 'bibelot' }, { note: 'certifie' }])];

export const depart: StartSpec = {
  scene: 'wagon7', items: ['etiquettes', 'recu'], flags: ['etiquete', 'monte', 'pese', 'defaite', 'rendue', 'frein'],
  script: [{ dark: true }, 'n:sept.porte', { dark: false }, 'o:sept.bonsoir', 's:sept.chut', 'n:sept.pingouins', { sfx: 'toctoc' }, 'n:sept.coups', 'u:sept.existe', 's:sept.personne', 'n:sept.silence', { talk: 'coups' }],
};

export const scenes: Record<string, SceneSpec> = {
  wagon7: {
    music: 'wagon7', walk: [300, 1190, 2420, 1405], depth: [0.62, 0.74], enter: { start: [640, 1290], toit: [760, 1300] },
    actors: {
      pingouin: { rig: 'pingouin', at: [1090, 1230], scale: 0.72, head: 380, when: '!pile' }, pingouin2: { rig: 'pingouin2', at: [1290, 1230], scale: 0.69, head: 380, when: '!pile' }, pingouin3: { rig: 'pingouin3', at: [1490, 1230], scale: 0.66, head: 380, when: '!pile' },
      pile1: { rig: 'pingouin', at: [1290, 1206], scale: 0.76, head: 380, when: 'pile', shadow: 0 }, pile2: { rig: 'pingouin2', at: [1290, 955], scale: 0.73, head: 380, when: 'pile', shadow: 0 }, pile3: { rig: 'pingouin3', at: [1290, 715], scale: 0.7, head: 380, when: 'pile', shadow: 0 },
      sanzavis: { rig: 'sanzavis', at: [2090, 1350], scale: 0.8, head: 1010, mirror: true, shadow: 210 },
    },
    props: [
      { image: 'nappe_fil', when: '!pile' }, { image: 'marmite', when: 'repas', z: 1130 }, { image: 'table', z: 1370 }, { image: 'nappe_table', when: 'pile', z: 1371 }, { image: 'bols', z: 1372 }, { image: 'bol6', when: '!bol', z: 1373 },
    ],
    labels: [
      { key: 'panneau.sept', at: [1680, 440], size: 36, width: 300, color: '#f6ecd2' }, { key: 'panneau.sept2', at: [1680, 488], size: 32, width: 300, color: '#f6ecd2' }, { key: 'panneau.janvier', at: [2416, 850], size: 34, width: 190, angle: 3, color: '#a8322f' },
    ],
    hotspots: [
      { id: 'poele', rect: [210, 540, 350, 620], stand: [500, 1250], verbs: { look: ['o:poele.regard'], use: ['o:poele.chauffer'] }, items: { _: ['o:poele.objet'] } },
      { id: 'nappe', rect: [590, 545, 220, 390], stand: [760, 1200], when: '!pile', verbs: { look: ['o:nappe.regard'], take: ['o:nappe.prendre', { talk: 'nappe' }] }, items: { _: ['o:nappe.objet'] } },
      { id: 'calendrier', rect: [2295, 640, 240, 310], stand: [2350, 1200], verbs: { look: ['o:calendrier.regard', { set: 'neige' }, { note: 'neige' }] }, items: { _: ['o:panneau.objet'] } },
      { id: 'porte7', rect: [1480, 290, 400, 760], stand: [1720, 1190], verbs: { look: ['o:porte7.regard'], use: ['o:porte7.non'] }, items: { etiquettes: ['o:porte7.etiquette'], _: ['o:sortie.objet'] } },
      {
        id: 'trappe', rect: [1060, 0, 460, 170], stand: [900, 1390],
        verbs: { look: [si('pile', ['o:trappe.regard2'], ['o:trappe.regard', { note: 'trappe' }])], use: [si('pile', ['n:trappe.escalade', { go: 'toit' }], ['o:trappe.haut'])] },
        items: { _: ['o:trappe.objet'] },
      },
      {
        id: 'pingouins', rect: [980, 960, 640, 185], stand: [860, 1390], when: '!pile',
        verbs: { look: [si('neige', ['o:pingouins.regard2'], ['o:pingouins.regard'])], talk: [vary('pingouins', ['o:pingouins.bonsoir', 'n:pingouins.ticket'], ['n:pingouins.suivant'], ['n:pingouins.queue'])] },
        items: { etiquettes: ['n:pingouins.etiquettes'], recu: ['n:pingouins.recu'], _: ['n:pingouins.objet'] },
      },
      { id: 'pile', rect: [1170, 440, 240, 700], stand: [880, 1390], when: 'pile', verbs: { look: ['o:pile.regard'], talk: ['n:pile.serieux'] }, items: { _: ['n:pingouins.objet'] } },
      {
        id: 'bols', rect: [970, 1145, 670, 60], stand: [820, 1395],
        verbs: { look: [si('bol', ['o:bols.cinq'], ['o:bols.regard', { set: 'compte' }, { note: 'compte' }])], use: ['s:bols.non'] },
        items: {
          etiquettes: [si('bol', ['o:bols.deja'], [si('nuit', ['o:bols.etiquette', { sfx: 'papier' }, 'n:bols.pose', { dark: true }, { sfx: 'roulettes' }, 'n:bols.disparait', { set: 'bol' }, { dark: false }, 's:bols.rien', { note: 'bol' }], ['o:bols.pourqui'])])],
          _: ['o:bols.objet'],
        },
      },
      { id: 'table', rect: [950, 1205, 680, 160], stand: [820, 1395], verbs: { look: [si('pile', ['o:table.banquise'], ['o:table.regard'])] }, items: { _: ['o:table.objet'] } },
      {
        id: 'sanzavis', rect: [1920, 540, 330, 810], stand: [1740, 1395],
        verbs: { look: ['o:sanzavis.regard'], talk: [vary('sanzavis', ['s:sanzavis.salut', 'o:sanzavis.note', 's:sanzavis.non'], ['s:sanzavis.salut2']), { talk: 'sanzavis' }] },
        items: { etiquettes: ['s:sanzavis.etiquettes'], recu: ['s:sanzavis.recu'], billet: ['s:sanzavis.billet'], bibelot: ['s:sanzavis.papier'], horaire: ['s:sanzavis.papier'], cloche: ['s:sanzavis.cloche'], _: ['s:sanzavis.objet'] },
      },
      valise(),
    ],
  },

  toit: {
    music: 'dehors', travel: 95, walk: [330, 1215, 2300, 1400], depth: [0.64, 0.76], enter: { wagon7: [560, 1260], couloir_nuit: [2080, 1250] },
    actors: { berthe: { rig: 'berthe', at: [1270, 1375], scale: 0.82, head: 980, shadow: 300, when: '!aide' }, berthe2: { rig: 'berthe', at: [1510, 1290], scale: 0.7, head: 980, shadow: 260, when: 'aide' } },
    props: [{ image: 'outils', z: 1300, when: '!aide' }], labels: [],
    hotspots: [
      { id: 'ciel', rect: [0, 40, 2300, 480], stand: [1000, 1230], verbs: { look: [vary('ciel', ['o:ciel.regard'], ['o:ciel.regard2'])] }, items: { _: ['o:planete.objet'] } },
      exit('trappe_sept', [170, 850, 430, 360], [560, 1230], 'wagon7', 'o:sortie.wagon7'),
      { id: 'cheminee', rect: [730, 880, 230, 270], stand: [860, 1225], verbs: { look: ['o:cheminee.regard'] }, items: { _: ['o:poele.objet'] } },
      { id: 'loco', rect: [2320, 600, 240, 500], stand: [2290, 1230], verbs: { look: ['o:loco.regard'] }, items: { _: ['o:sortie.objet'] } },
      {
        id: 'trappe_avant', rect: [1910, 920, 390, 290], stand: [2060, 1230],
        verbs: { look: ['o:sortie.avant'], use: [si('aide', [{ go: 'couloir_nuit' }], ['b:berthe.poussez', 'o:berthe.passage', { note: 'passage' }])] }, items: { _: ['o:sortie.objet'] },
      },
      { id: 'outils', rect: [1550, 1060, 350, 235], stand: [1840, 1330], when: '!aide', verbs: { look: ['o:outils.regard'], use: ['b:outils.non'] }, items: { _: ['b:outils.objet'] } },
      {
        id: 'berthe', rect: [1040, 580, 470, 780], stand: [700, 1390], when: '!aide',
        verbs: {
          look: ['o:berthe.regard'], talk: [vary('berthe', ['b:berthe.poussez', 'o:berthe.valise', 'b:berthe.non', 'n:berthe.suite', 'o:berthe.tout', 'b:berthe.rail', { note: 'rail' }], ['b:berthe.occupee'], ['b:berthe.lourd'])],
          use: ['o:berthe.bout', { sfx: 'rail' }, 'n:berthe.arret', 'b:berthe.aide', 'o:berthe.affaire', 'b:berthe.pasdescendu', { set: 'aide' }, { note: 'aide' }, 'b:berthe.passez'],
        },
        items: { etiquettes: ['b:berthe.etiquettes'], recu: ['b:berthe.recu'], _: ['b:berthe.objet'] },
      },
      {
        id: 'berthe2', rect: [1330, 620, 370, 670], stand: [1130, 1330], when: 'aide',
        verbs: { look: ['o:berthe.regard'], talk: ['b:berthe2.salut', { talk: 'berthe' }] },
        items: { etiquettes: ['b:berthe.etiquettes'], recu: ['b:berthe.recu'], horaire: ['b:berthe2.horaire'], cloche: ['b:berthe2.cloche'], _: ['b:berthe.objet'] },
      },
      valise(),
    ],
  },

  couloir_nuit: {
    art: 'couloir', music: 'couloir', travel: 46, walk: [170, 1160, 2420, 1400], depth: [0.62, 0.76], enter: { toit: [1400, 1300], wagon6_nuit: [300, 1290], cabine: [1330, 1200] },
    actors: {
      roupillon: { rig: 'roupillon', at: [790, 1290], scale: 0.74, head: 1080, dress: [{ piece: 'oeil-ouvert', hide: true, when: '!reve' }, { piece: 'oeil-ferme', hide: true, when: 'reve' }] },
      hortense: { rig: 'hortense', at: [420, 1370], scale: 0.7, head: 900, shadow: 210, when: 'controle' },
      sanzavis: { rig: 'sanzavis', at: [1390, 1330], scale: 0.74, head: 1010, shadow: 190, when: 'controle & !nez' },
      sanzavis_nu: { rig: 'sanzavis_nu', at: [1390, 1330], scale: 0.74, head: 1010, shadow: 190, when: 'nez' },
      aiguillon: { rig: 'aiguillon', at: [1960, 1340], scale: 0.8, head: 1140, mirror: true, when: '!controle', dress: [{ piece: 'ficelle', hide: true }] },
      aiguillon_panique: { rig: 'aiguillon_panique', at: [2060, 1340], scale: 0.8, head: 1140, when: 'controle & !enfui', dress: [{ piece: 'ficelle', hide: true }] },
    },
    props: [],
    labels: [
      { key: 'panneau.consigne', at: [1320, 844], size: 31, width: 410, color: '#f6ecd2' }, { key: 'panneau.consigne2', at: [1320, 886], size: 31, width: 410, color: '#f6ecd2' },
      { key: 'panneau.article', at: [2010, 63], size: 27, width: 370, color: '#f6ecd2' }, { key: 'panneau.article2', at: [2010, 99], size: 27, width: 370, color: '#f6ecd2' },
      { key: 'panneau.service', at: [1725, 378], size: 32, width: 116, angle: -1, color: '#a8322f' }, { key: 'panneau.service2', at: [1725, 424], size: 24, width: 116, angle: -1 },
    ],
    hotspots: [
      exit('vers_wagon6', [0, 240, 120, 840], [190, 1200], 'wagon6_nuit', 'o:sortie.wagon6'),
      { id: 'rideaux', rect: [150, 170, 520, 850], stand: [380, 1180], verbs: { look: ['o:rideaux.regard'], use: ['o:rideaux.non'] }, items: { _: ['o:rideaux.objet'] } },
      {
        id: 'cabine', rect: [1050, 280, 540, 780], stand: [1330, 1180],
        verbs: { look: ['o:cabine.regard', { note: 'consigne' }], use: [si('consigne', [{ go: 'cabine' }], ['a:cabine.non', { note: 'consigne' }])] },
        items: { etiquettes: [si('consigne', [{ go: 'cabine' }], ['o:cabine.jesuis', 'a:cabine.lit', { set: 'consigne' }, { sfx: 'porte' }, { go: 'cabine' }, 'n:cabine.range'])], billet: ['a:cabine.billet'], _: ['o:sortie.objet'] },
      },
      { id: 'service', rect: [1655, 320, 145, 160], stand: [1660, 1180], verbs: { look: ['o:service.regard', { note: 'service' }] }, items: { _: ['o:panneau.objet'] } },
      { id: 'article', rect: [1805, 20, 410, 120], stand: [1700, 1180], verbs: { look: ['o:article.regard', { set: 'article' }, { note: 'article' }] }, items: { _: ['o:panneau.objet'] } },
      { id: 'miroir', rect: [2215, 160, 310, 760], stand: [2300, 1180], verbs: { look: [vary('miroir', ['o:miroir.regard'], ['o:miroir.regard2'])] }, items: { billet: ['o:miroir.billet'], _: ['o:miroir.objet'] } },
      { id: 'trappe_couloir', rect: [1230, 0, 180, 150], stand: [1400, 1200], verbs: { look: ['o:sortie.toit'], use: [{ go: 'toit' }] }, items: { _: ['o:sortie.objet'] } },
      {
        id: 'roupillon2', rect: [660, 520, 330, 770], stand: [1160, 1380],
        verbs: { look: ['o:roupillon2.regard'], talk: [si('reve', ['r:roupillon2.moi'], [vary('roupillon2', ['r:roupillon2.gares'], ['r:roupillon2.ronfle']), { talk: 'dormeur' }])], use: ['o:roupillon2.secouer'] },
        items: { cloche: sonner, horaire: sonner, etiquettes: ['r:roupillon.etiquettes'], billet: ['r:roupillon2.billet'], recu: ['r:roupillon.objet'], _: ['r:roupillon.objet'] },
      },
      {
        id: 'aiguillon3', rect: [1800, 480, 330, 850], stand: [1480, 1392],
        verbs: { look: [si('en_regle', ['o:aiguillon3.regard2'], ['o:aiguillon3.regard', { note: 'courant' }])], talk: [si('en_regle', ['a:aiguillon3.salut'], [vary('aiguillon3', ['a:aiguillon3.courant'], ['a:aiguillon3.courant2'])]), { talk: 'controleur' }] },
        items: { billet: [si('en_regle', ['a:aiguillon3.salut'], ['o:billet.voici', 'a:billet.pasfi', 'o:billet.demande', { set: 'en_regle' }, { sfx: 'poinconneuse' }, 'a:billet.bienvenue', { note: 'en_regle' }])], cloche: ['a:aiguillon3.cloche'], horaire: ['a:aiguillon3.horaire'], etiquettes: ['a:aiguillon3.courant2'], _: ['a:aiguillon.objet'] },
      },
      valise(),
    ],
  },

  wagon6_nuit: {
    art: 'wagon6', music: 'train', travel: 46, walk: [330, 1190, 2380, 1400], depth: [0.64, 0.76], enter: { couloir_nuit: [2280, 1240] },
    actors: {
      tampon: { rig: 'tampon4', at: [650, 1310], scale: 0.6, head: 960, shadow: 300 },
      ficus: { rig: 'ficus', at: [1290, 1350], scale: 0.82, head: 500, shadow: 110 },
      hortense: { rig: 'hortense', at: [1660, 1345], scale: 0.78, head: 900, shadow: 240, when: '!has:bibelot' }, hortense_peine: { rig: 'hortense_peine', at: [1660, 1345], scale: 0.78, head: 900, shadow: 240, when: 'has:bibelot' },
    },
    props: [{ image: 'flaque' }],
    labels: [
      { key: 'panneau.reserve', at: [215, 966], size: 38, width: 220, angle: -3, color: '#a8322f' }, { key: 'panneau.reserve2', at: [217, 1014], size: 24, width: 220, angle: -3 },
      { key: 'panneau.pencher', at: [2085, 463], size: 29, width: 360, color: '#f6ecd2' }, { key: 'panneau.pencher2', at: [2085, 502], size: 29, width: 360, color: '#f6ecd2' },
      { key: 'panneau.objets', at: [2085, 603], size: 29, width: 360, color: '#f6ecd2' }, { key: 'panneau.objets2', at: [2085, 642], size: 29, width: 360, color: '#f6ecd2' },
    ],
    hotspots: [
      { id: 'fenetre', rect: [860, 190, 800, 420], stand: [1080, 1210], verbs: { look: ['o:fenetre.regard3'] }, items: { _: ['o:fenetre.objet'] } },
      { id: 'objets', rect: [1890, 555, 390, 118], stand: [2090, 1210], verbs: { look: ['o:objets.regard', { set: 'objets' }, { note: 'objets' }] }, items: { _: ['o:panneau.objet'] } },
      exit('retour_couloir', [2310, 290, 250, 790], [2330, 1200], 'couloir_nuit', 'o:sortie.couloir'),
      { id: 'ficus', rect: [1180, 930, 240, 440], stand: [1060, 1380], verbs: { look: ['o:ficus.regard2'], talk: ['n:ficus.silence'] }, items: { etiquettes: ['o:ficus.etiquette'], _: ['h:ficus.objet'] } },
      {
        id: 'hortense2', rect: [1470, 640, 420, 700], stand: [1960, 1390],
        verbs: { look: ['o:hortense.regard'], talk: [vary('hortense2', ['h:hortense2.salut'], ['h:hortense2.salut2']), { talk: 'hortense2' }] },
        items: {
          bibelot: ['o:donner.gratuit', 'h:donner.billet', 'n:donner.regarde', 'h:donner.jamais', 'h:donner.quelquun', { lose: 'bibelot' }, { give: 'billet' }, 'o:donner.merci', { note: 'billet' }],
          etiquettes: ['h:hortense.etiquettes'], recu: ['h:hortense.recu'], horaire: ['h:hortense.objet'], cloche: ['h:hortense2.cloche'], _: ['h:hortense.objet'],
        },
      },
      {
        id: 'tampon2', rect: [430, 700, 560, 600], stand: [1040, 1385],
        verbs: { look: ['o:tampon2.regard'], talk: [vary('tampon2', ['t:tampon2.salut'], ['t:tampon2.salut2']), { talk: 'tampon2' }] },
        items: { etiquettes: ['t:tampon.etiquettes'], recu: ['t:tampon.recu'], billet: ['t:tampon2.billet'], bibelot: ['t:certif.deja'], horaire: ['t:tampon2.horaire'], _: ['t:tampon.objet'] },
      },
      valise(),
    ],
  },

  cabine: {
    music: 'couloir', travel: 46, walk: [330, 1225, 2400, 1405], depth: [0.64, 0.76], enter: { couloir_nuit: [1280, 1270] }, actors: {},
    props: [{ image: 'cloche', when: '!has:cloche' }, { image: 'bol_cabine', when: 'bol' }],
    labels: [
      { key: 'panneau.gare', at: [836, 236], size: 34, width: 460, angle: -1 }, { key: 'panneau.gauche', at: [760, 288], size: 24, width: 260, angle: -1, color: '#7d7086' }, { key: 'panneau.droite', at: [930, 470], size: 24, width: 260, angle: -1, color: '#7d7086' },
      { key: 'panneau.horaires', at: [1740, 692], size: 32, width: 280, color: '#f6ecd2' }, { key: 'panneau.depot', at: [2275, 135], size: 38, width: 390, color: '#f6ecd2' }, { key: 'panneau.depot2', at: [2275, 184], size: 38, width: 390, color: '#f6ecd2' }, { key: 'panneau.violette', at: [2350, 798], size: 27, width: 130, color: '#4a2f66' },
    ],
    hotspots: [
      { id: 'plan', rect: [570, 180, 530, 380], stand: [960, 1235], verbs: { look: ['o:plan.regard'] }, items: { _: ['o:panneau.objet'] } },
      { id: 'lit', rect: [140, 820, 460, 380], stand: [700, 1260], verbs: { look: ['o:lit.regard'], use: ['o:lit.non'] }, items: { _: ['o:lit.objet'] } },
      {
        id: 'cloche', rect: [600, 635, 200, 310], stand: [960, 1250], when: '!has:cloche',
        verbs: { look: ['o:cloche.regard', { note: 'cloche' }], use: [{ sfx: 'cloche' }, 'o:cloche.sonner'], take: ['o:cloche.prendre', { give: 'cloche' }] }, items: { _: ['o:cloche.objet'] },
      },
      {
        id: 'horaires', rect: [1475, 140, 470, 590], stand: [1700, 1240],
        verbs: { look: ['o:horaires.regard', { note: 'horaires' }], take: [si('has:horaire', ['o:horaires.assez'], ['o:horaires.prendre', { sfx: 'papier' }, { give: 'horaire' }])] }, items: { _: ['o:panneau.objet'] },
      },
      { id: 'etagere', rect: [2000, 275, 560, 200], stand: [2240, 1240], verbs: { look: ['o:etagere.regard'], use: ['o:etagere.non'] }, items: { etiquettes: ['o:etagere.etiquette'], _: ['o:etagere.objet'] } },
      { id: 'bol', rect: [2010, 700, 220, 125], stand: [2130, 1250], when: 'bol', verbs: { look: ['o:bol.regard', 'o:bol.lave', { set: 'bol_vu' }, { note: 'bol_vu' }], take: ['o:bol.non'] }, items: { etiquettes: ['o:bols.deja'], _: ['o:bol.objet'] } },
      { id: 'savon', rect: [2255, 715, 190, 110], stand: [2330, 1250], verbs: { look: ['o:savon.regard', { note: 'savon' }], use: ['o:savon.sentir'] }, items: { _: ['o:savon.objet'] } },
      exit('retour_cabine', [1130, 290, 280, 790], [1270, 1235], 'couloir_nuit', 'o:sortie.couloir'),
      valise(),
    ],
  },
};

export const items: Record<string, ItemSpec> = {
  bibelot: { look: ['o:bibelot.regard'] },
  billet: { look: ['o:billet.regard'], use: ['o:billet.poinconner'] },
  cloche: { look: ['o:cloche.regard2'], use: [{ sfx: 'cloche' }, si('in:couloir_nuit & !reve & has:horaire', ['o:cloche.lui'], ['o:cloche.vide'])] },
  horaire: { look: ['o:horaire.regard'], use: [si('in:couloir_nuit & !reve', ['o:horaire.voix', 'r:horaire.ronfle'], ['o:horaire.lire'])] },
};

export const combos: Record<string, Step[]> = {
  'cloche+horaire': ['o:combo.annonce', { note: 'annonce_gare' }],
  'bibelot+etiquettes': ['o:combo.recu_etiquette'], 'billet+etiquettes': ['o:combo.recu_etiquette'],
  'bibelot+_': ['o:combo.papier'], 'billet+_': ['o:combo.billet'], 'cloche+_': ['o:combo.cloche'], 'horaire+_': ['o:combo.papier'],
};

const controle: Step[] = [
  'o:controle.demande', { set: 'controle' }, 'n:controle.palit', { sfx: 'poinconneuse' }, 'n:controle.clac', { sfx: 'poinconneuse' }, 'n:controle.bout', 'a:controle.miroir', 'n:controle.repond', { set: 'nez' }, 's:controle.sanzavis', 's:controle.note', 's:controle.mal', 'o:controle.suffit',
  { set: 'enfui' }, { sfx: 'porte' }, 'n:controle.parti', { sfx: 'corne' }, 'n:controle.siffle', 'u:controle.aucun', { act: 'acte3' },
];

export const dialogues: Record<string, Dialogue> = {
  coups: {
    with: 'sanzavis', stay: true,
    choices: [
      { id: 'personne', lie: 'personne', steps: bluff('o:coups.persil', 's:coups.persil2') },
      { id: 'present', steps: ['o:coups.present', 'n:coups.main', 'u:coups.vent'] },
      { id: 'parfait', steps: ['o:coups.parfait', 'n:coups.temps', { sfx: 'porte' }, { set: 'repas' }, 'u:coups.marmite', 'n:coups.referme', 's:coups.formule', { note: 'sept' }, { talk: null }] },
    ],
  },
  nappe: {
    with: 'pingouin',
    choices: [
      { id: 'fenetre', steps: ['n:nappe.drapeau', 's:nappe.drapeau2'] },
      { id: 'sol', steps: ['n:nappe.sol'] },
      { id: 'table', steps: ['n:nappe.etale', si('neige', ['n:nappe.banquise', { sfx: 'pouf' }, 'n:nappe.empile', { set: 'pile' }, 'o:nappe.ingenieurs', { note: 'pile' }, { talk: null }], ['n:nappe.miettes', 'o:nappe.manque', { talk: null }])] },
    ],
  },
  sanzavis: {
    with: 'sanzavis',
    choices: [
      { id: 'valise', steps: ['o:question.valise', 's:nie.sanzavis', { talk: 'sanzavis_nie' }] },
      { id: 'depuis', steps: ['o:sanzavis.q_depuis', 's:sanzavis.r_depuis'] },
      { id: 'sortir', steps: ['o:sanzavis.q_sortir', 's:sanzavis.r_sortir', { note: 'trappe' }] },
      { id: 'controleur', when: 'nuit', steps: ['o:sanzavis.q_controleur', 's:sanzavis.r_controleur'] },
    ],
  },
  sanzavis_nie: {
    with: 'sanzavis', grid: 'morceaux',
    choices: morceaux({
      personne: ['o:sanzavis.quelquun', 's:sanzavis.quelquun2'],
      notes: ['o:sanzavis.notes', 's:sanzavis.notes2'],
      bols: detail('compte', 'nuit', 'd_bols', ['o:sanzavis.six', 's:sanzavis.nuit', 's:sanzavis.porte', 'o:sanzavis.qui', 's:sanzavis.pasnote', { set: 'nuit' }, { note: 'nuit' }, { talk: 'sanzavis' }], ['s:sanzavis.toujours']),
      nez: ['o:sanzavis.nez', 's:sanzavis.nez2'],
    }),
  },
  berthe: {
    with: 'berthe2',
    choices: [
      { id: 'aide', steps: ['o:berthe2.q_aide', 'b:berthe2.r_aide', { note: 'aide' }] },
      { id: 'pose', steps: ['o:berthe2.q_pose', 'b:berthe2.r_pose'] },
      { id: 'terminus', steps: ['o:berthe2.q_terminus', 'b:berthe2.r_terminus'] },
    ],
  },
  dormeur: {
    with: 'roupillon',
    choices: [
      { id: 'gares', steps: ['o:dormeur.q_gares', 'r:dormeur.r_gares', { note: 'gares' }] },
      { id: 'reve', steps: ['o:dormeur.q_reve', 'r:dormeur.r_reve'] },
    ],
  },
  controleur: {
    with: 'aiguillon',
    choices: [
      { id: 'billet', lie: 'billet', steps: [si('has:billet', [si('en_regle', ['a:aiguillon3.salut'], ['a:billet.montrez'])], [...bluff('o:billet.bigorneau'), 'a:billet.bigorneau2', { lie: 'billet' }, { note: 'mensonge_billet' }])] },
      { id: 'cabine', steps: ['o:controleur.q_cabine', 'a:controleur.r_cabine', { note: 'consigne' }] },
      { id: 'article', when: 'article', steps: ['o:controleur.q_article', 'a:controleur.r_article'] },
      { id: 'controle', when: 'en_regle & article', steps: [si('reve & bol_vu', controle, ['o:controleur.pasencore', { note: 'preuves' }])] },
    ],
  },
  hortense2: {
    with: 'hortense',
    choices: [
      { id: 'billet', steps: ['o:hortense2.q_billet', 'h:hortense2.r_billet', 'h:hortense2.r_billet2', { set: 'deux_billets' }, { note: 'deux_billets' }] },
      { id: 'donner', when: 'deux_billets & !has:billet', steps: ['o:hortense2.q_donner', 'h:hortense2.r_donner'] },
      { id: 'controleur', steps: ['o:hortense2.q_controleur', 'h:hortense2.r_controleur'] },
    ],
  },
  tampon2: {
    with: 'tampon',
    choices: [
      { id: 'certifier', when: 'deux_billets', steps: [si('objets', certifier, ['o:certif.vague', 't:certif.fondement', { note: 'fondement' }])] },
      { id: 'sept', steps: ['o:tampon2.q_sept', 't:tampon2.r_sept'] },
      { id: 'bouquet', steps: ['o:tampon2.q_bouquet', 't:tampon2.r_bouquet'] },
    ],
  },
};
