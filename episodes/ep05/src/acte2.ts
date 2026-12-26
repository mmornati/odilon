/**
 * Acte 2 : le Grand Distrait. Montrer à Théodule que ses trois erreurs servent à quelqu'un, l'emmener chez lui
 * sous une casquette, finir la phrase qu'on médite depuis six ans, et retrouver la dernière page de la plainte.
 */
import type { Dialogue, Hotspot, ItemSpec, PropSpec, SceneSpec, StartSpec, Step } from '@odilon/engine/core';
import { enseignes, rues, scenes as avant, traces } from './acte1.ts';
import { bluff, entrer, etiquetteBoite, exit, planete, si, vary } from './outils.ts';

export const depart: StartSpec = {
  scene: 'atelier2', items: ['lorgnette'], flags: ['a2', 'oeil', 'place', 'mont'], lies: ['geant'],
  script: ['m:soir.liste', 't:soir.trois', 'o:soir.plaisent', 't:soir.verifier', 'n:soir.couvercle', { note: 'corrections' }],
};

/** Une correction rayée de la liste ; à la troisième, Théodule a peur d'autre chose. */
const rayer = (flag: string, autres: string, ...lines: Step[]): Step[] => [{ set: flag }, { sfx: 'craie' }, ...lines, si(autres, ['t:raye.toutes', 'o:raye.revenir', 't:raye.oublies', { set: 'peur' }, { note: 'peur' }])];
const habitants: SceneSpec['actors'] = {
  rat1: { rig: 'rat1', at: [2270, 1290], scale: 1.1, head: 390, shadow: 70, mirror: true }, rat3: { rig: 'rat3', at: [2420, 1370], scale: 1.2, head: 420, shadow: 75, mirror: true },
};
const nuages: PropSpec[] = [{ image: 'nuage' }, { image: 'lac', when: 'lac' }, { image: 'poireaux_secs', when: '!pluie' }, { image: 'poireaux', when: 'pluie' }, { image: 'pluie', when: 'pluie' }];
/** Le dernier geste commun : quelqu'un d'autre a besoin qu'il fasse jour. */
const inutile = (id: string): Record<string, Step[]> => ({ registre: [`o:${id}.papier`], tableau: [`o:${id}.papier`] });

const dessin = (n: number, rect: Hotspot['rect']): Hotspot => ({
  id: `dessin${n}`, when: `!d${n}`, rect, stand: [n === 4 ? 1690 : 600, 1240],
  verbs: {
    look: [`o:dessin.regard${n}`],
    take: [si('suite_ok', [si(n ? `d${n - 1}` : '', [{ set: `d${n}` }, { sfx: 'papier' }, ...(n < 4 ? [`n:dessin.pose${n}`] : [
      'n:voisine.dessins', 'f:voisine.nuits', 'o:voisine.boite', 'f:voisine.lumiere', { set: 'dessins' }, { note: 'voisine' }, { talk: 'voisine' },
    ] satisfies Step[])], [{ sfx: 'faux' }, 'n:dessin.retombe', 'f:dessin.lampe'])], ['f:dessin.patience'])],
  },
  items: { _: ['o:dessin.objet'] },
});
/** Les cinq dessins : au mur, puis à leur place sur la tringle. */
const cinq: PropSpec[] = [0, 1, 2, 3, 4].flatMap((n) => [{ image: `dessin_mur${n}`, when: `!d${n}` }, { image: `dessin_range${n}`, when: `d${n}` }]);
export const moines: SceneSpec['actors'] = {
  rat0: { rig: 'rat0', at: [330, 1330], scale: 1.2, head: 420, shadow: 75 }, rat2: { rig: 'rat2', at: [470, 1400], scale: 1.25, head: 430, shadow: 78 },
  rat1: { rig: 'rat1', at: [2290, 1320], scale: 1.2, head: 420, shadow: 75, mirror: true }, rat3: { rig: 'rat3', at: [2440, 1395], scale: 1.25, head: 430, shadow: 78, mirror: true },
};

const deLAct1 = (scene: string, id: string) => avant[scene]!.hotspots.find((h) => h.id === id)!;

export const scenes: Record<string, SceneSpec> = {
  atelier2: {
    art: 'atelier', music: 'manege_doux', walk: [260, 1230, 1880, 1350], depth: [0.78, 0.86], enter: { start: [600, 1330], magasin2: [420, 1330], planete2: [1000, 1290] },
    actors: { theodule2: { rig: 'theodule', at: [2180, 1370], scale: 0.9, head: 960, mirror: true, when: '!venu' } },
    props: [{ image: 'etabli', z: 1376 }, { image: 'boite_etabli', z: 1377 }],
    labels: [...avant.atelier!.labels, ...etiquetteBoite(1290, 1096, 0.9, 1377)],
    hotspots: [
      exit('sortie_reserve', [0, 1100, 210, 340], [280, 1330], 'magasin2', 'o:sortie_reserve.regard'),
      deLAct1('atelier', 'bulletin'), deLAct1('atelier', 'suspendus'), { ...deLAct1('atelier', 'gommes'), verbs: { look: ['o:gommes.regard2'], take: [si('venu', ['o:gommes.seul'], ['t:gommes.prendre'])] }, items: { _: ['o:gommes.objet2'] } },
      { id: 'brouillon', rect: [1040, 530, 500, 570], stand: [980, 1290], verbs: { look: [si('soleil', ['o:brouillon.regard2'], ['o:brouillon.nuit'])], talk: ['n:brouillon.parler', 'o:brouillon.loin'], use: [{ go: 'planete2' }] }, items: { _: ['o:brouillon.objet', { go: 'planete2' }] } },
      {
        id: 'theodule', when: '!venu', rect: [2010, 500, 340, 870], stand: [1860, 1345],
        verbs: { look: ['o:theodule.regard2'], talk: [vary('theodule2', ['t:theodule.soir'], ['t:theodule.soir2']), { talk: 'theodule2' }] },
        items: {
          registre: [si('k_coins', ['t:raye.deja'], rayer('k_coins', 'k_girafes & k_soleil', 'o:raye.coins', 't:raye.coins2'))],
          tableau: [si('k_soleil', ['t:raye.deja'], rayer('k_soleil', 'k_girafes & k_coins', 'o:raye.soleil', 't:raye.soleil2'))],
          goutte: ['t:theodule.goutte'], _: ['t:theodule.objet'],
        },
      },
    ],
  },

  magasin2: {
    art: 'magasin', music: 'manege_doux', walk: [230, 1200, 2300, 1400], depth: [0.76, 0.86], enter: { atelier2: [330, 1340] },
    actors: { vrac: { rig: 'vrac', at: [1620, 1385], scale: 0.86, head: 830, shadow: 300, mirror: true } },
    props: [{ image: 'reglement_cale' }, { image: 'mondes_caches', when: 'bache' }], labels: avant.magasin!.labels,
    hotspots: [
      exit('sortie_atelier', [0, 1100, 210, 340], [250, 1340], 'atelier2', 'o:sortie_atelier.regard'),
      deLAct1('magasin', 'montagnes'), deLAct1('magasin', 'oceans'), deLAct1('magasin', 'nuages'),
      { ...deLAct1('magasin', 'reglement_cale'), when: '' },
      {
        id: 'bache', when: '!bache', rect: [1900, 560, 480, 520], stand: [2100, 1220],
        verbs: { look: ['o:bache.regard2'], take: [si('petit', [{ set: 'bache' }, 'v:bache.leve', 'o:bache.jolis', 'v:bache.arrose', { note: 'bache' }], ['v:bache.non'])] }, items: { _: ['v:bache.non'] },
      },
      {
        id: 'mondes_caches', when: 'bache', rect: [1900, 660, 560, 430], stand: [2100, 1220],
        verbs: { look: [si('cachee', ['o:mondes_caches.regard2'], ['o:mondes_caches.regard'])] },
        items: { lorgnette: [si('cachee', ['o:mondes_caches.regard2'], ['n:cachee.monde', 'n:cachee.girafe', 'v:cachee.croyais', 'o:cachee.tous', { set: 'cachee' }, { note: 'cachee' }])], goutte: ['v:mondes_caches.goutte'], _: ['v:rayon.objet'] },
      },
      { id: 'arrosoir', rect: [2380, 920, 180, 190], stand: [2280, 1240], verbs: { look: ['o:arrosoir.regard2'], take: [si('soif', ['v:arrosoir.demander'], ['v:arrosoir.non'])] }, items: { _: ['v:rayon.objet'] } },
      {
        id: 'vrac', rect: [1400, 560, 420, 820], stand: [1230, 1385], verbs: { look: ['o:vrac.regard2'], talk: [vary('vrac2', ['v:vrac.soir'], ['v:vrac.salut2']), { talk: 'vrac2' }] },
        items: { goutte: ['v:vrac.goutte'], ...{ registre: ['v:vrac.registre'], tableau: ['v:vrac.registre'] }, _: ['v:vrac.objet'] },
      },
    ],
  },

  planete2: planete('atelier2', {
    z_ville: { look: ['o:z_ville.regard2'], vers: entrer('rature2'), items: { goutte: ['p:z_ville.goutte'], ...inutile('poser') } },
    z_mont: { look: ['o:z_mont.regard'], vers: entrer('observatoire'), items: { goutte: ['o:z_mont.goutte'], ...inutile('poser') } },
    z_desert: { look: ['o:z_desert.regard2'], vers: entrer('rature2'), items: { goutte: ['h:z_desert.goutte'], ...inutile('poser') } },
    z_mer: { look: ['o:z_mer.regard'], vers: entrer('port', vary('mer2', ['n:arrivee.port'], [{ sfx: 'pas' }])), items: { goutte: ['c:z_mer.goutte'], ...inutile('poser') } },
    z_vallee: { look: ['o:z_vallee.regard2'], items: { goutte: ['o:z_vallee.goutte'], ...inutile('poser') } },
    z_pres: {
      look: [si('lac', ['o:z_pres.regard2'], ['o:z_pres.regard'])], vers: entrer('girafes', vary('pres2', ['n:arrivee.pres'], [{ sfx: 'pas' }])),
      items: { goutte: [{ lose: 'goutte' }, { sfx: 'goutte' }, { set: 'lac' }, 'n:lac.pose', 'g:lac.merci', 'p:lac.annexe'], ...inutile('poser') },
    },
    z_bord: { look: ['o:z_bord.regard'], items: { goutte: ['o:z_bord.goutte'], ...inutile('poser') } },
  }, traces, '!soleil'),

  rature2: {
    art: 'rature', music: 'jouet_nuit', night: '!soleil', dusk: 0.85, walk: [260, 1200, 2400, 1400], depth: [0.76, 0.86], enter: { planete2: [660, 1370], girafes: [320, 1340], observatoire: [560, 1230] },
    actors: { paulette2: { rig: 'paulette', at: [1960, 1375], scale: 1, head: 730, shadow: 170, mirror: true, when: '!dessins' }, ...habitants },
    props: rues, labels: enseignes,
    hotspots: [
      { id: 'guichet', rect: [1400, 600, 520, 420], stand: [1560, 1250], verbs: { look: [si('dessins', ['o:guichet.ferme'], ['o:guichet.nuit'])] }, items: { _: ['o:guichet.objet2'] } },
      deLAct1('rature', 'affiches'), { ...deLAct1('rature', 'grand_place'), when: '' },
      { id: 'menu', rect: [300, 910, 200, 280], stand: [560, 1240], verbs: { look: ['o:menu.regard2'] }, items: { _: ['o:panneau.objet'] } },
      { id: 'mont', rect: [190, 650, 460, 250], stand: [560, 1220], verbs: { look: ['o:mont.regard2'], use: [{ go: 'observatoire' }] }, items: { _: ['o:mont.objet'] } },
      { id: 'habitants', rect: [2160, 860, 360, 510], stand: [2150, 1385], verbs: { look: ['o:habitants.regard'], talk: [si('soleil', ['h:habitants.jour'], [vary('habitants2', ['h:habitants.nuit'], ['h:habitants.nuit2'])])] }, items: { _: ['h:habitants.objet'] } },
      {
        id: 'paulette', when: '!dessins', rect: [1790, 680, 340, 700], stand: [1620, 1385],
        verbs: { look: ['o:paulette.regard2'], talk: [vary('paulette2', ['p:paulette.soir'], ['p:paulette.salut2']), { talk: 'paulette2' }] },
        items: { registre: ['p:paulette.registre'], tableau: ['p:paulette.tableau'], goutte: ['p:paulette.goutte'], _: ['p:paulette.objet'] },
      },
      exit('chemin_pres', [0, 1110, 230, 330], [290, 1340], 'girafes', 'o:chemin_pres.regard'),
    ],
  },

  girafes: {
    music: 'jouet_nuit', night: '!soleil', dusk: 0.85, walk: [260, 1200, 2400, 1400], depth: [0.78, 0.88], enter: { planete2: [760, 1370], rature2: [330, 1350], port: [2200, 1240] },
    actors: { germaine: { rig: 'germaine', at: [1450, 1400], scale: 0.95, head: 330, shadow: 150 } },
    props: nuages, labels: [],
    hotspots: [
      { id: 'nuage', rect: [960, 0, 1220, 180], stand: [1180, 1220], verbs: { look: [si('pluie', ['o:nuage.regard2'], ['o:nuage.regard'])], talk: ['n:nuage.parler'] }, items: { goutte: ['o:nuage.goutte'], _: ['o:nuage.objet'] } },
      {
        id: 'germaine', rect: [1240, 180, 480, 1200], stand: [1060, 1390],
        verbs: { look: ['o:germaine.regard'], talk: [vary('germaine', ['g:germaine.chevilles', 'o:germaine.bonjour'], ['g:germaine.encore']), { talk: 'germaine' }] },
        items: { goutte: ['g:germaine.goutte'], registre: ['g:germaine.papier'], tableau: ['g:germaine.papier'], _: ['g:germaine.objet'] },
      },
      { id: 'poireaux', rect: [1740, 1130, 780, 270], stand: [1680, 1300], verbs: { look: [si('pluie', ['o:poireaux.regard2'], ['o:poireaux.regard', { set: 'poireaux' }, { note: 'poireaux' }])], take: ['g:poireaux.prendre'] }, items: { goutte: ['o:poireaux.goutte'], _: ['o:poireaux.objet'] } },
      { id: 'lac', when: 'lac', rect: [690, 1080, 540, 100], stand: [960, 1220], verbs: { look: ['o:lac.regard'] }, items: { _: ['o:lac.objet'] } },
      exit('chemin_rature', [0, 1110, 230, 330], [290, 1350], 'rature2', 'o:chemin_rature.regard'),
      exit('chemin_port', [2330, 1010, 230, 200], [2340, 1220], 'port', 'o:chemin_port.regard'),
    ],
  },

  port: {
    music: 'jouet_nuit', night: '!soleil', dusk: 0.85, walk: [260, 1290, 2400, 1410], depth: [0.78, 0.86], enter: { planete2: [900, 1390], girafes: [330, 1390] },
    actors: {
      pecheur: { rig: 'rat0', at: [690, 1360], scale: 1.25, head: 430, shadow: 78 },
      paulette3: { rig: 'paulette', at: [1180, 1395], scale: 1.02, head: 740, shadow: 170, mirror: true, when: 'dessins' },
      theodule_nu: { rig: 'theodule', at: [1560, 1400], scale: 0.84, head: 900, mirror: true, when: 'reconnu' }, theodule_port: { rig: 'theodule_casquette', at: [1560, 1400], scale: 0.84, head: 920, mirror: true, when: 'dessins & !reconnu' },
    },
    props: [{ image: 'soleil', when: 'soleil', top: true }, { image: 'soleil_eteint', when: '!soleil' }, { image: 'voile', when: '!page_prise' }, { image: 'registre_port' }, { image: 'tableau_port' }], labels: [],
    hotspots: [
      { id: 'registre_port', rect: [280, 990, 280, 310], stand: [500, 1320], verbs: { look: ['o:registre_port.regard', { set: 'coins' }], take: [si('has:registre', ['o:registre_port.deja'], ['c:registre_port.demander'])] }, items: { _: ['o:registre_port.objet'] } },
      { id: 'mer', rect: [620, 900, 600, 330], stand: [900, 1300], verbs: { look: ['o:mer.regard'], use: ['c:mer.baigner'] }, items: { goutte: ['c:z_mer.goutte'], _: ['c:mer.objet'] } },
      {
        id: 'bateau', rect: [1260, 690, 480, 510], stand: [1400, 1300],
        verbs: {
          look: [si('page_prise', ['o:bateau.nu'], ['o:bateau.regard'])],
          take: [si('page_prise', ['o:bateau.nu'], [si('manque', [{ sfx: 'papier' }, { give: 'page' }, { set: 'page_prise' }, 'o:bateau.prendre', 'c:bateau.rames', { note: 'page' }], ['c:bateau.non'])])],
        },
        items: { _: ['o:bateau.objet'] },
      },
      { id: 'tableau_port', rect: [1950, 950, 280, 250], stand: [2090, 1310], verbs: { look: ['o:tableau_port.regard', { set: 'tour' }, { note: 'tour' }] }, items: { _: ['o:panneau.objet'] } },
      { id: 'soleil', rect: [2220, 150, 220, 220], stand: [2330, 1300], verbs: { look: [si('soleil', ['o:soleil.regard2'], ['o:soleil.regard'])] }, items: { _: ['o:soleil.objet'] } },
      {
        id: 'interrupteur', rect: [2350, 720, 160, 160], stand: [2330, 1300],
        verbs: {
          look: ['o:interrupteur.regard'],
          use: [si('soleil', ['c:interrupteur.couchez'], [si('tour_pris', [{ sfx: 'interrupteur' }, { set: 'soleil' }, 'n:jour.leve', 'h:jour.bonjour', 'c:jour.copie', { give: 'tableau' }, 'o:jour.appuyer', { note: 'jour' }], ['c:interrupteur.tour'])])],
        },
        items: { _: ['c:interrupteur.objet'] },
      },
      {
        id: 'pecheur', rect: [590, 940, 210, 430], stand: [900, 1395], verbs: { look: ['o:pecheur.regard'], talk: [vary('pecheur', ['c:pecheur.coin', { note: 'coins' }], ['c:pecheur.encore']), { talk: 'pecheur' }] },
        items: { goutte: ['c:z_mer.goutte'], _: ['c:pecheur.objet'] },
      },
      {
        id: 'paulette', when: 'dessins', rect: [1040, 680, 300, 700], stand: [860, 1400], verbs: { look: ['o:paulette.port'], talk: [si('has:page', ['p:paulette.cachez'], ['p:paulette.attend', { set: 'manque' }, { note: 'manque' }])] },
        items: {
          page: [
            { lose: 'page' }, { sfx: 'papier' }, 'o:page.deplie', 'p:page.exigeons', 'p:page.lettre', { set: 'reconnu' }, 'n:page.casquette', 't:page.moi', 'p:page.vous', 'n:page.ombre', 'm:page.midi', { act: 'acte3' },
          ],
          registre: ['p:paulette.registre'], tableau: ['p:paulette.tableau'], goutte: ['p:paulette.goutte'], _: ['p:paulette.objet'],
        },
      },
      { id: 'theodule_port', when: 'dessins', rect: [1430, 650, 270, 740], stand: [1780, 1405], verbs: { look: ['o:theodule.casquette'], talk: ['t:theodule.port'] }, items: { page: ['t:theodule.page'], _: ['t:theodule.objet'] } },
      exit('chemin_pres', [0, 1110, 230, 330], [290, 1390], 'girafes', 'o:chemin_pres.regard'),
    ],
  },

  observatoire: {
    music: 'paille', walk: [560, 1240, 1720, 1400], depth: [0.8, 0.88], enter: { planete2: [700, 1370], rature2: [700, 1370] },
    actors: {
      virgule: { rig: 'virgule', at: [1980, 1370], scale: 1.05, head: 880, shadow: 200, mirror: true },
      theodule_obs: { rig: 'theodule_casquette', at: [1130, 1385], scale: 0.86, head: 940, when: 'venu & !dessins' }, ...moines,
    },
    props: cinq, labels: [{ key: 'panneau.zero', at: [1600, 512], size: 76, angle: -4, color: '#3a2f4a' }],
    hotspots: [
      dessin(0, [90, 190, 290, 230]), dessin(3, [430, 120, 260, 200]), dessin(2, [100, 490, 300, 240]), dessin(1, [430, 420, 260, 200]), dessin(4, [2140, 180, 310, 240]),
      { id: 'boite_voisine', rect: [1080, 380, 900, 640], stand: [1500, 1250], verbs: { look: [si('dessins', ['o:boite_voisine.regard2'], ['o:boite_voisine.regard'])] }, items: { lorgnette: ['f:boite_voisine.lorgnette'], _: ['o:boite_voisine.objet'] } },
      { id: 'volumes', rect: [2100, 690, 440, 320], stand: [1700, 1260], verbs: { look: ['o:volumes.regard'], take: ['f:volumes.prendre'] }, items: { _: ['f:volumes.prendre'] } },
      { id: 'files', rect: [250, 830, 300, 570], stand: [700, 1395], verbs: { look: ['o:files.regard'], talk: [vary('files', ['a:files.patients', 'b:files.coursiers'], ['b:files.course', 'a:files.assis'])] }, items: { _: ['a:files.objet'] } },
      {
        id: 'virgule', rect: [1720, 640, 400, 730], stand: [1560, 1395],
        verbs: { look: ['o:virgule.regard'], talk: [si('suite_ok', [si('dessins', ['f:virgule.port'], ['f:virgule.dessins'])], [vary('virgule', ['f:suite.question'], ['f:suite.encore']), { set: 'question' }, { note: 'suite' }, { talk: 'suite' }])] },
        items: { registre: ['f:virgule.registre'], tableau: ['f:virgule.registre'], page: ['f:virgule.page'], _: ['f:virgule.objet'] },
      },
      { id: 'theodule_obs', when: 'venu & !dessins', rect: [1000, 600, 270, 780], stand: [1400, 1395], verbs: { look: ['o:theodule.casquette'], talk: [si('suite_ok', ['t:theodule.apres'], [si('question', [{ talk: 'theodule3' }], ['t:theodule.salue'])])] }, items: { _: ['t:theodule.objet'] } },
      exit('descendre', [0, 1110, 230, 330], [560, 1380], 'rature2', 'o:descendre.regard'),
    ],
  },
};

const PETITS = ['rature', 'bord', 'rature2', 'girafes', 'port', 'rature3', 'observatoire', 'observatoire3'];
export const items: Record<string, ItemSpec> = {
  lorgnette: {
    look: ['o:vue.lorgnette'],
    use: [si(PETITS.map((s) => `in:${s}`).join(' | '), [si('a3', [{ go: 'planete3', by: 'lorgnette' }], [si('a2', [{ go: 'planete2', by: 'lorgnette' }], [{ go: 'planete', by: 'lorgnette' }])])], [si('in:planete | in:planete2 | in:planete3', ['o:lorgnette.viser'], ['o:lorgnette.sucre'])])],
  },
  goutte: { look: ['o:vue.goutte'] },
  registre: { look: ['o:vue.registre'] },
  tableau: { look: ['o:vue.tableau'] },
  page: { look: ['o:vue.page'] },
};

export const combos: Record<string, Step[]> = {
  'goutte+lorgnette': ['o:combi.goutte_lorgnette'], 'registre+tableau': ['o:combi.registre_tableau'],
  'lorgnette+_': ['o:combi.lorgnette'], 'goutte+_': ['o:combi.goutte'], 'registre+_': ['o:combi.papiers'], 'tableau+_': ['o:combi.papiers'], 'page+_': ['o:combi.papiers'],
};

export const dialogues: Record<string, Dialogue> = {
  theodule2: {
    with: 'theodule2', choices: [
      { id: 'liste', when: '!peur', steps: ['t:theodule.liste'] },
      { id: 'reste', when: '!peur', steps: ['o:theodule.demande', 't:theodule.demande2'] },
      { id: 'girafes', when: 'pluie & !k_girafes', steps: rayer('k_girafes', 'k_coins & k_soleil', 'o:raye.girafes', 't:raye.girafes2') },
      { id: 'cachee', when: 'cachee', steps: ['o:theodule.cachee', 't:theodule.cachee2', 't:theodule.cachee3'] },
      { id: 'venir', when: 'peur & !invite', steps: ['t:venir.peur'] },
      { id: 'invite', when: 'peur & invite', steps: ['o:venir.invite', 't:venir.reconnu', { set: 'hesite' }, { note: 'casquette' }] },
      { id: 'casquette', when: 'hesite', quiet: true, steps: [{ talk: null }, 'n:venir.casquette', { set: 'venu' }, 't:venir.monde', 'o:venir.tete', 't:venir.toutes', 'n:venir.grande', { go: 'observatoire', by: 'lorgnette' }, 'g:venir.chapeau', { note: 'venu' }] },
    ],
  },
  vrac2: {
    with: 'vrac', choices: [
      { id: 'monde', steps: ['v:vrac.monde'] },
      { id: 'goutte', when: 'soif & !petit', steps: ['v:goutte.combien', 'o:goutte.une', 'v:goutte.emu', { sfx: 'goutte' }, { give: 'goutte' }, { set: 'petit' }, { note: 'goutte' }] },
      { id: 'baches', when: '!bache', steps: [si('petit', ['v:vrac.bache_oui'], ['v:vrac.bache_non'])] },
      { id: 'directrice', steps: ['v:vrac.directrice'] },
    ],
  },
  paulette2: {
    with: 'paulette2', choices: [
      { id: 'conclusion', steps: ['p:paulette.conclusion', { set: 'manque' }, { note: 'manque' }] },
      { id: 'nuit', when: '!soleil', steps: ['p:paulette.nuit'] },
      { id: 'tour', when: 'tour & !tour_pris', steps: ['o:tour.donner', 'p:tour.dormi', 'o:tour.mince', 'p:tour.signe', { set: 'tour_pris' }] },
      { id: 'lui', steps: ['p:paulette.lui'] },
      {
        id: 'oublies', when: 'peur & !invite', lie: 'oublies',
        steps: [si('cachee', [{ lie: 'oublies' }, 'o:oublies.dit', 'p:oublies.preuve', 'o:oublies.girafe', 'p:oublies.silence', 'p:oublies.vienne', { set: 'invite' }, { note: 'invite' }], [...bluff('o:oublies.bafouille', { lie: 'oublies' }), 'p:oublies.moi'])],
      },
    ],
  },
  germaine: {
    with: 'germaine', choices: [
      { id: 'endroit', steps: ['g:germaine.commencera'] },
      { id: 'arbres', steps: ['g:germaine.arbres'] },
      { id: 'poireaux', when: 'poireaux & !pluie', steps: [si('lac', ['g:germaine.soif2'], ['g:germaine.soif', { set: 'soif' }, { note: 'soif' }])] },
      { id: 'boire', when: 'lac & !pluie', steps: [{ talk: null }, 'n:pluie.boit', { sfx: 'sabot' }, 'n:pluie.eclate', { set: 'pluie' }, 'o:pluie.dessous', 'g:pluie.metier', { note: 'pluie' }] },
      { id: 'createur', steps: ['g:germaine.createur'] },
    ],
  },
  pecheur: {
    with: 'pecheur', choices: [
      { id: 'coin', steps: ['c:pecheur.quatre', 'o:pecheur.quatre2', 'c:pecheur.tour', { set: 'coins' }] },
      { id: 'ronde', when: 'coins', steps: ['c:pecheur.ronde', { note: 'ronde' }] },
      { id: 'registre', when: 'coins & !registre_pris', steps: ['c:pecheur.registre', { give: 'registre' }, { set: 'registre_pris' }, 'o:pecheur.copies'] },
    ],
  },
  suite: {
    with: 'virgule', choices: [
      { id: 'sauver', steps: ['f:suite.sauver'] },
      { id: 'recueillir', steps: ['f:suite.recueillir'] },
      { id: 'rien', steps: ['f:suite.rien'] },
      {
        id: 'monsieur', when: 'gomme_sue', steps: [
          { talk: null }, 'n:suite.regarde', 't:suite.gomme', 'n:suite.silence', 'f:suite.gomme2', 't:suite.besoin', 'f:suite.trouvee', 't:suite.trente', 'n:suite.volume', 'f:suite.raison',
          { set: 'suite_ok' }, 'f:suite.dessins', { note: 'dessins' },
        ],
      },
    ],
  },
  theodule3: {
    with: 'theodule_obs', choices: [
      { id: 'chercher', steps: ['t:chercher.air', 'o:chercher.phrase', 't:chercher.gomme', { set: 'gomme_sue' }, { note: 'chercher' }] },
      { id: 'volumes', steps: ['t:chercher.volumes'] },
      { id: 'tenir', when: '!gomme_sue', steps: ['t:chercher.partir'] },
    ],
  },
  voisine: {
    with: 'virgule', stay: true, choices: [
      { id: 'nom', steps: ['f:voisine.nom', { note: 'nom' }] },
      { id: 'regarde', lie: 'regarde', steps: [...bluff('o:voisine.regarde'), 'f:voisine.regarde2'] },
      { id: 'taire', quiet: true, steps: [{ talk: null }, 'n:voisine.taire', 'f:virgule.port'] },
    ],
  },
};
