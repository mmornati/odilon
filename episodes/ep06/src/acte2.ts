/**
 * Acte 2 : la lumière verte. Rallumer la seule machine de la ville qui ait dit la vérité, recoller son ruban,
 * laver les manchettes d'un baron, gagner un duel contre un comptable, puis croire quelqu'un.
 */
import type { Dialogue, ItemSpec, LabelSpec, SceneSpec, StartSpec, Step } from '@odilon/engine/core';
import { bluff, echarpe, exit, fronton, guichetier, panneaux, phrase, placard, si, vary } from './outils.ts';

export const depart: StartSpec = {
  scene: 'bains2', items: ['carton'], flags: ['a2', 'regle', 'inscrit', 'manche1', 'boue', 'ouvert', 'pl1', 'pl2', 'pl3'], lies: ['bain'],
  script: ['n:lumiere.soir', 'l:lumiere.propre', 'o:lumiere.volee', 'l:lumiere.moque', 'o:lumiere.preuve', { note: 'acte2' }],
};

const chateau: LabelSpec = { key: 'panneau.chateau', at: [400, 668], size: 36, width: 300, angle: -7 };
export const decorsCoulisses: LabelSpec[] = [chateau];
export const reglement: LabelSpec[] = [
  { key: 'panneau.regle1', at: [416, 280], size: 54, width: 440, angle: -3, color: '#a8322f' }, { key: 'panneau.regle2', at: [418, 360], size: 38, width: 460, angle: -3 }, { key: 'panneau.regle3', at: [420, 412], size: 38, width: 460, angle: -3 },
  { key: 'panneau.regle4', at: [423, 464], size: 38, width: 460, angle: -3 }, { key: 'panneau.regle5', at: [426, 516], size: 38, width: 460, angle: -3 },
];

/** Une question à La Sincère : elle répond d'une lampe. */
export const lampe = (couleur: 'vert' | 'rouge', ...puis: Step[]): Step[] => [{ sfx: couleur }, ...puis];
const reglee: Step[] = [si('vraie & fausse', [{ sfx: 'ding' }, 's:regler.reglee', { note: 'reglee' }])];
/** Chaque question au maire, devant la machine : deux sont fausses et la règlent. La troisième est une surprise. */
const aCraque = (id: string, couleur: 'vert' | 'rouge') => ({
  id, when: 'craque_vient & vraie & !fausse',
  steps: [`o:regler.${id}`, `k:regler.${id}_dit`, ...lampe(couleur), ...(couleur === 'rouge' ? [`s:regler.${id}_faux`, { set: 'fausse' }, ...reglee] : [`s:regler.${id}_vrai`, `k:regler.${id}_non`])] as Step[],
});
const morceaux = ['a', 'b', 'c'];
const duelFini: Step[] = [
  { set: 'duel' }, { sfx: 'bravo5' }, 'n:duel.leve', 'k:duel.nul', 'j:duel.coupe', { give: 'coupe' }, { note: 'duel' }, { go: 'scene2' }, 'n:duel.reste',
];

export const scenes: Record<string, SceneSpec> = {
  bains2: {
    art: 'bains', music: 'bains', night: 'soir', walk: [320, 1170, 1500, 1400], depth: [0.78, 0.88], enter: { start: [1160, 1370], hall2: [420, 1350] },
    actors: { leonie: { rig: 'leonie', at: [2000, 1200], scale: 0.86, head: 1070, shadow: 0, mirror: true } },
    props: [{ image: 'rouleau_bains', when: '!morceau_b' }, { image: 'fenetre_nuit', when: 'soir', top: true }], labels: panneaux.bains,
    hotspots: [
      exit('sortie_hall', [0, 1100, 240, 340], [340, 1350], 'hall2', 'o:sortie_hall.regard'),
      { id: 'cabines', rect: [100, 230, 620, 860], stand: [420, 1210], verbs: { look: ['o:cabines.regard'], use: ['p:cabines.occupee'] }, items: { _: ['o:cabines.objet'] } },
      { id: 'douche', rect: [780, 270, 190, 300], stand: [880, 1210], verbs: { look: ['o:douche.regard'], use: ['o:douche.use2'] }, items: { _: ['o:douche.objet'] } },
      {
        id: 'papier_vert', when: '!morceau_b', rect: [900, 710, 160, 260], stand: [980, 1210],
        verbs: { look: [si('rubans', ['o:papier_vert.date'], ['o:papier_vert.regard'])], take: [si('rubans', [{ sfx: 'papier' }, { give: 'ruban_b' }, { set: 'morceau_b' }, 'o:papier_vert.pris'], ['l:papier_vert.prendre'])] }, items: { _: ['o:panneau.objet'] },
      },
      { id: 'cygnes', rect: [1650, 340, 870, 280], stand: [1440, 1260], verbs: { look: ['o:cygnes.regard'], take: ['l:cygnes.prendre'] }, items: { _: ['l:cygnes.prendre'] } },
      {
        id: 'leonie', rect: [1740, 300, 530, 760], stand: [1430, 1360], verbs: { look: ['o:leonie.regard2'], talk: [si('cru', ['l:leonie.apres'], [vary('leonie2', ['l:leonie.encore'], ['l:leonie.encore2']), { talk: 'leonie2' }])] },
        items: { ruban: [{ talk: 'leonie2' }], coupe: ['l:leonie.coupe2'], cygne: ['l:leonie.cygne'], _: ['l:leonie.objet'] },
      },
    ],
  },

  hall2: {
    art: 'hall', music: 'bobard_dedans', walk: [220, 1180, 2400, 1400], depth: [0.78, 0.88], enter: { bains2: [360, 1350], placard2: [2160, 1230], scene2: [1860, 1220] },
    actors: { cafard: { rig: 'cafard', at: [1010, 1330], scale: 0.8, head: 860, shadow: 110 }, guichetier, vera: { rig: 'vera_salle', at: [600, 1370], scale: 0.95, head: 700, shadow: 130 } },
    props: [{ image: 'comptoir_guichet', z: 1001 }, { image: 'chaise_hall' }], labels: panneaux.hall,
    hotspots: [
      exit('sortie_bains', [0, 1100, 210, 340], [290, 1350], 'bains2', 'o:sortie_bains.regard'),
      {
        id: 'guirlandes', rect: [60, 30, 2440, 220], stand: [1200, 1220],
        verbs: { look: [si('morceau_a', ['o:guirlandes.regard3'], [si('rubans', ['o:guirlandes.regard2'], ['o:guirlandes.regard'])])], take: [si('morceau_a', ['o:guirlandes.assez'], [si('rubans', [{ sfx: 'papier' }, { give: 'ruban_a' }, { set: 'morceau_a' }, 'o:guirlandes.pris'], ['o:guirlandes.prendre'])])] },
        items: { _: ['o:panneau.objet'] },
      },
      { id: 'championne', rect: [80, 280, 810, 410], stand: [480, 1230], verbs: { look: ['o:championne.regard2'], take: ['g:mur.prendre'] }, items: { _: ['o:panneau.objet'] } },
      { id: 'petite_photo', rect: [230, 740, 200, 180], stand: [340, 1230], verbs: { look: ['o:petite_photo.regard2'], take: ['g:mur.prendre'] }, items: { _: ['o:panneau.objet'] } },
      { id: 'cafard', rect: [840, 560, 330, 770], stand: [1230, 1390], verbs: { look: ['o:cafard.regard'], talk: [vary('cafard2', ['c:cafard.branchez'], ['c:cafard.manchettes'], ['c:cafard.phoque'])], take: ['c:cafard.prendre'] }, items: { _: ['c:cafard.objet'] } },
      { id: 'guichet', rect: [1180, 410, 580, 670], stand: [1420, 1210], verbs: { look: ['o:guichet.regard'], talk: [vary('guichet2', ['g:guichet.vol'], ['g:guichet.vol2'])] }, items: { _: ['g:guichet.objet'] } },
      exit('porte_scene', [1770, 390, 200, 690], [1860, 1210], 'scene2', 'o:porte_scene.regard2'),
      { id: 'placard', rect: [2010, 340, 430, 740], stand: [2160, 1210], verbs: { look: ['o:placard.regard2'], use: [{ sfx: 'placard' }, { go: 'placard2' }, 'o:placard.expres'] }, items: { _: ['o:placard.objet'] } },
      {
        id: 'vera', rect: [440, 740, 330, 640], stand: [860, 1390], verbs: { look: ['o:vera.regard'], talk: [vary('vera', ['v:vera.salut', 'o:vera.salut2'], ['v:vera.encore']), { talk: 'vera' }] },
        items: { coupe: ['v:vera.coupe'], cygne: ['v:vera.cygne'], ruban: ['v:vera.ruban'], _: ['v:vera.objet'] },
      },
    ],
  },

  placard2: placard([{ sfx: 'placard' }, { go: 'hall2' }], [
    { id: 'chaise', rect: [1300, 650, 300, 610], stand: [1200, 1320], verbs: { look: ['o:chaise.regard2'], use: ['o:chaise.asseoir'] }, items: { _: ['o:chaise.objet'] } },
  ]),

  scene2: {
    art: 'scene', music: 'bobard_scene', walk: [260, 1180, 2300, 1370], depth: [0.76, 0.86], enter: { hall2: [420, 1340], coulisses: [2200, 1340], duel_scene: [1120, 1335] },
    actors: { craque2: { rig: 'craque', at: [1820, 1300], scale: 0.8, head: 1050, shadow: 190, mirror: true } },
    props: [{ image: 'applaudimetre' }, { image: 'micro', z: 1335 }], meter: { at: [2290, 630], length: 150 }, labels: [...panneaux.scene, echarpe(1820, 1300, 0.8, true)],
    hotspots: [
      exit('retour_hall', [0, 1080, 230, 360], [300, 1340], 'hall2', 'o:retour_hall.regard'),
      exit('vers_coulisses', [2370, 760, 190, 680], [2280, 1340], 'coulisses', 'o:vers_coulisses.regard'),
      { id: 'applaudimetre', rect: [2080, 370, 420, 330], stand: [2140, 1210], verbs: { look: ['o:applaudimetre.regard'] }, items: { _: ['o:panneau.objet'] } },
      { id: 'salle', rect: [620, 1190, 520, 250], stand: [900, 1340], verbs: { look: ['o:salle.regard'], talk: ['p:salle.parler'] }, items: { _: ['p:salle.objet'] } },
      {
        id: 'micro', rect: [1210, 640, 180, 540], stand: [1120, 1335], verbs: {
          look: [si('duel', ['o:micro.regard2'], ['o:micro.regard'])],
          use: [si('duel', ['o:micro.gagne'], [
            { go: 'duel_scene' }, 'k:duel.ouvre', si('essuye', ['n:duel.blanche', 'b:duel.dine', { talk: 'duel1' }], ['n:duel.manchette', 'b:duel.volcan', { sfx: 'bravo3' }, 'k:duel.egalite', { set: 'manchettes' }, { note: 'manchettes' }, { go: 'scene2' }, 'o:duel.recommencer']),
          ])],
        },
        items: { _: ['o:micro.objet'] },
      },
      {
        id: 'craque', rect: [1640, 460, 370, 720], stand: [1500, 1360], verbs: { look: ['o:craque.regard'], talk: [vary('craque2', ['k:craque.bonsoir'], ['k:craque.salut2']), { talk: 'craque2' }] },
        items: { coupe: ['k:craque.coupe', 'n:craque.coupe2'], ruban: ['k:craque.ruban'], _: ['k:craque.objet'] },
      },
    ],
  },

  /** Le duel : on joue, on ne se promène pas. */
  duel_scene: {
    art: 'scene', music: 'bobard_scene', walk: [260, 1180, 2300, 1370], depth: [0.76, 0.86], enter: { scene2: [1120, 1335] },
    actors: {
      craque_duel: { rig: 'craque', at: [2080, 1290], scale: 0.76, head: 1050, shadow: 190, mirror: true },
      baron: { rig: 'baron', at: [1600, 1330], scale: 0.84, head: 1180, shadow: 200, mirror: true },
    },
    props: [{ image: 'applaudimetre' }, { image: 'micro', z: 1335 }], meter: { at: [2290, 630], length: 150 }, labels: [...panneaux.scene, echarpe(2080, 1290, 0.76, true)], hotspots: [],
  },

  coulisses: {
    music: 'bobard_nuit', walk: [240, 1190, 2360, 1400], depth: [0.78, 0.9], enter: { scene2: [420, 1360], loge: [2230, 1300] },
    actors: {
      sincere: { rig: 'sincere', at: [1430, 1350], scale: 1.12, head: 960, shadow: 300, when: 'housse & !branchee' }, sincere_verte: { rig: 'sincere_verte', at: [1430, 1350], scale: 1.12, head: 960, shadow: 300, when: 'housse & branchee' },
      craque3: { rig: 'craque', at: [980, 1330], scale: 0.84, head: 1050, shadow: 190, when: 'craque_vient & !fausse' },
    },
    props: [
      { image: 'ruban_decor', when: '!morceau_c' }, { image: 'prise_libre', when: '!branchee' }, { image: 'prise_mise', when: 'branchee' }, { image: 'housse', when: '!housse' }, { image: 'housse_tombee', when: 'housse', z: 1392 },
    ],
    labels: [
      ...decorsCoulisses, { key: 'panneau.surtout', at: [2226, 1212], size: 38, width: 350, angle: 3 }, { key: 'panneau.branchez', at: [2224, 1266], size: 44, width: 360, angle: 3, color: '#a8322f' },
      fronton(1430, 1350, 1.12, 'housse'), echarpe(980, 1330, 0.84, false, 'craque_vient & !fausse'),
    ],
    hotspots: [
      exit('retour_scene', [0, 1100, 220, 340], [300, 1360], 'scene2', 'o:retour_scene.regard'),
      exit('porte_loge', [2110, 420, 450, 590], [2250, 1230], 'loge', 'o:porte_loge.regard'),
      { id: 'cordes', rect: [780, 0, 220, 790], stand: [880, 1220], verbs: { look: ['o:cordes.regard'], use: ['o:cordes.tirer'] }, items: { _: ['o:cordes.objet'] } },
      { id: 'echelle', rect: [1790, 0, 170, 1000], stand: [1870, 1220], verbs: { look: ['o:echelle.regard'], use: ['o:echelle.non'] }, items: { _: ['o:cordes.objet'] } },
      { id: 'chateau', rect: [70, 260, 690, 820], stand: [480, 1230], verbs: { look: ['o:chateau.regard'] }, items: { _: ['o:chateau.objet'] } },
      {
        id: 'ruban_decor', when: '!morceau_c', rect: [580, 670, 130, 180], stand: [700, 1230],
        verbs: { look: [si('rubans', ['o:ruban_decor.date'], ['o:ruban_decor.regard'])], take: [si('rubans', [{ sfx: 'papier' }, { give: 'ruban_c' }, { set: 'morceau_c' }, 'o:ruban_decor.pris'], ['o:ruban_decor.prendre'])] }, items: { _: ['o:panneau.objet'] },
      },
      { id: 'housse', when: '!housse', rect: [1090, 270, 680, 1070], stand: [980, 1390], verbs: { look: ['o:housse.regard'], take: [{ sfx: 'serviette' }, { set: 'housse' }, 'n:housse.tombe', 'o:housse.dessous', { note: 'sincere' }] }, items: { _: ['o:housse.objet'] } },
      {
        id: 'prise', rect: [1980, 960, 200, 420], stand: [1880, 1380], verbs: {
          look: [si('branchee', ['o:prise.regard2'], ['o:prise.regard', { note: 'prise' }])],
          use: [si('branchee', ['o:prise.debrancher'], [si('housse', [{ sfx: 'interrupteur' }, { set: 'branchee' }, 'n:reveil.lampes', 's:reveil.panne', 'o:reveil.non', { sfx: 'vert' }, 'n:reveil.ding', 's:reveil.pensais', 'o:reveil.qui', { sfx: 'vert' }, 's:reveil.monde', 's:reveil.croire', { note: 'reveil' }], ['o:prise.quoi'])])],
        },
        items: { _: ['o:prise.objet'] },
      },
      {
        id: 'sincere', when: 'housse', rect: [1200, 340, 470, 1010], stand: [980, 1390], verbs: { look: [si('branchee', ['o:sincere.regard2'], ['o:sincere.regard'])], talk: [si('branchee', [vary('sincere', ['s:sincere.salut'], ['s:sincere.salut2']), { talk: 'sincere' }], ['n:sincere.eteinte'])] },
        items: { ruban: ['s:sincere.ruban'], coupe: [si('branchee', ['s:sincere.coupe'], ['n:sincere.eteinte'])], serviette: ['o:sincere.serviette'], _: [si('branchee', ['s:sincere.objet'], ['n:sincere.eteinte'])] },
      },
    ],
  },

  loge: {
    music: 'bobard_nuit', walk: [240, 1180, 1500, 1400], depth: [0.8, 0.9], enter: { coulisses: [420, 1350] },
    actors: {
      baron2: { rig: 'baron', at: [1760, 1380], scale: 0.92, head: 1180, shadow: 280, mirror: true, when: '!duel' }, gerard: { rig: 'gerard', at: [1760, 1380], scale: 0.96, head: 950, shadow: 200, mirror: true, when: 'duel' },
    },
    props: [{ image: 'reflet_baron', when: '!duel' }, { image: 'reflet_gerard', when: 'duel' }, { image: 'carte_visite', when: '!carte_eue' }],
    labels: [...reglement, { key: 'panneau.lebrun', at: [1189, 846], size: 34, width: 220, angle: -6, when: '!carte_eue' }, { key: 'panneau.bilans', at: [1193, 882], size: 28, width: 200, angle: -6, color: '#6a5b66', when: '!carte_eue' }],
    hotspots: [
      exit('retour_coulisses', [0, 1100, 230, 340], [310, 1350], 'coulisses', 'o:retour_coulisses.regard'),
      { id: 'reglement', rect: [150, 170, 550, 460], stand: [460, 1220], verbs: { look: ['o:reglement.regard'] }, items: { _: ['o:panneau.objet'] } },
      { id: 'miroir', rect: [980, 140, 930, 620], stand: [1120, 1220], verbs: { look: [si('duel', ['o:miroir.regard2'], ['o:miroir.regard'])] }, items: { _: ['o:panneau.objet'] } },
      { id: 'carte_visite', when: '!carte_eue', rect: [1050, 770, 280, 150], stand: [1160, 1220], verbs: { look: ['o:carte_visite.regard', { note: 'lebrun' }], take: [{ sfx: 'papier' }, { give: 'carte' }, { set: 'carte_eue' }, { note: 'lebrun' }, 'o:carte_visite.prendre'] }, items: { _: ['o:panneau.objet'] } },
      { id: 'capes', rect: [1980, 250, 560, 600], stand: [1480, 1240], verbs: { look: ['o:capes.regard'], take: ['b:capes.prendre'] }, items: { _: ['o:panneau.objet'] } },
      {
        id: 'baron', when: '!duel', rect: [1560, 640, 420, 740], stand: [1350, 1385],
        verbs: { look: [si('essuye', ['o:baron.regard2'], ['o:baron.regard', { set: 'manchettes' }, { note: 'manchettes' }])], talk: [si('essuye', ['b:baron.salut3'], [vary('baron', ['b:baron.salut'], ['b:baron.salut2']), { talk: 'baron' }])] },
        items: { serviette: [{ lose: 'serviette' }, 'o:essuyer.front', 'b:essuyer.volontiers', { sfx: 'serviette' }, { set: 'essuye' }, 'n:essuyer.manchettes', { note: 'essuye' }], carte: ['b:baron.carte'], _: ['b:baron.objet'] },
      },
      { id: 'gerard', when: 'duel', rect: [1560, 640, 420, 740], stand: [1350, 1385], verbs: { look: ['o:gerard.regard'], talk: [vary('gerard', ['j:gerard.merci'], ['j:gerard.merci2'])] }, items: { carte: ['j:gerard.carte'], _: ['j:gerard.objet'] } },
    ],
  },

  mur: {
    music: 'bobard_nuit', walk: [0, 1300, 2560, 1400], depth: [1, 1], close: [700, 1130], enter: { hall2: [1280, 1350] },
    actors: { vera_lampe: { rig: 'vera', at: [330, 1500], scale: 1.55, head: 700, shadow: 0 } },
    props: [], hotspots: [],
    labels: [
      { key: 'panneau.moins_de_dix', at: [1190, 1082], size: 36, width: 860 }, { key: 'panneau.phrase', at: [1190, 1230], size: 28, width: 660, angle: 1, color: '#6a4a50' },
      { key: 'panneau.cassee', at: [2179, 1046], size: 35, width: 480, angle: -2 }, { key: 'panneau.coupable', at: [2181, 1096], size: 33, width: 490, angle: -2, color: '#a8322f' }, { key: 'panneau.classee', at: [2182, 1144], size: 33, width: 480, angle: -2 },
    ],
  },
};

export const items: Record<string, ItemSpec> = {
  serviette: { look: ['o:vue.serviette'] }, cygne: { look: ['o:vue.cygne'] }, carte: { look: ['o:vue.carte'] },
  ruban_a: { look: ['o:vue.ruban_a'] }, ruban_b: { look: ['o:vue.ruban_b'] }, ruban_c: { look: ['o:vue.ruban_c'] }, ruban: { look: ['o:vue.ruban'] },
};
const aRecoller: Step[] = ['o:combi.recoller'];
export const combos: Record<string, Step[]> = {
  'ruban_a+ruban_b': aRecoller, 'ruban_a+ruban_c': aRecoller, 'ruban_b+ruban_c': aRecoller, 'coupe+cygne': ['o:combi.coupe_cygne'],
  'serviette+_': ['o:combi.serviette'], 'cygne+_': ['o:combi.cygne'], 'carte+_': ['o:combi.carte'], 'ruban+_': ['o:combi.ruban'], 'ruban_a+_': ['o:combi.ruban'], 'ruban_b+_': ['o:combi.ruban'], 'ruban_c+_': ['o:combi.ruban'],
};

export const dialogues: Record<string, Dialogue> = {
  leonie2: {
    with: 'leonie', choices: [
      { id: 'finale', steps: ['l:versions.premiere', 'l:versions.deuxieme', 'l:versions.troisieme', { note: 'versions' }, { talk: 'versions' }] },
      { id: 'savon', when: 'manchettes & !savon', steps: ['l:savon.propre', { give: 'serviette' }, { set: 'savon' }, 'n:savon.mousse'] },
      {
        id: 'ruban', when: 'has:ruban', steps: [si('duel', [
          { talk: null }, { dark: true }, { set: 'soir' }, { dark: false }, 'n:soir.vapeur', { lose: 'ruban' }, 'l:soir.faux', 'o:soir.dit', 'l:soir.phoque', 'l:soir.rien', { talk: 'soir' },
        ], ['l:soir.sans_coupe', { note: 'sans_coupe' }])],
      },
    ],
  },
  versions: {
    with: 'leonie', choices: [
      { id: 'crois', lie: 'crois', steps: [...bluff('o:crois.bafouille', { lie: 'crois' }), 'l:crois.rien'] },
      { id: 'machine', steps: ['l:machine.personne', 'o:machine.ou', 'l:machine.housse', { note: 'machine' }] },
    ],
  },
  soir: {
    with: 'leonie', stay: true, choices: [
      { id: 'machine', steps: ['o:soir.machine', 'l:soir.machine2'] },
      { id: 'attendre', when: '!redit', steps: ['o:soir.attendre', { sfx: 'serviette' }, 'n:soir.cygne', { set: 'redit' }, 'l:soir.malheureuse'] },
      {
        id: 'crois', lie: 'crois', steps: [si('redit', [{ talk: null }, { lie: 'crois' }, 'o:soir.crois', { sfx: 'serviette' }, 'n:soir.propre', { give: 'cygne' }, { set: 'cru' }, { note: 'cru' }], [...bluff('o:crois.bafouille', { lie: 'crois' }), 'n:soir.pas_encore'])],
      },
    ],
  },
  craque2: {
    with: 'craque2', choices: [
      { id: 'baron', steps: ['k:craque.baron', { talk: 'r_baron' }] },
      { id: 'machine', steps: ['k:craque.machine', { talk: 'r_machine' }] },
      { id: 'venir', when: 'demande & !craque_vient', steps: ['k:craque.venir', { talk: 'r_venir' }] },
    ],
  },
  r_baron: phrase('craque2', 'craque2', ['o:craque.baron_non', { note: 'baron_ecrit' }], ['o:craque.baron_tel']),
  r_machine: phrase('craque2', 'craque2', ['o:craque.machine_non'], ['o:craque.machine_tel']),
  r_venir: phrase('craque2', 'craque2', [{ set: 'craque_vient' }, 'o:craque.venir_oui', 'k:craque.arrive_pas', { note: 'craque_vient' }], ['o:craque.venir_tel']),
  baron: {
    with: 'baron2', choices: [
      { id: 'titre', steps: ['b:baron.titre', { talk: 'r_titre' }] },
      { id: 'suite', steps: ['b:baron.suite', 'n:baron.suite2', 'b:baron.suite3', { set: 'manchettes' }, { note: 'manchettes' }] },
      { id: 'coupe', steps: ['b:baron.coupe', 'o:baron.coupe2'] },
      { id: 'lebrun', when: 'carte_eue', steps: ['b:baron.lebrun'] },
    ],
  },
  r_titre: phrase('baron2', 'baron', ['b:baron.titre_non'], ['o:baron.titre_tel']),
  duel1: {
    with: 'baron', stay: true, choices: [
      { id: 'qui', steps: ['o:duel.qui', 'b:duel.soupe', 'n:duel.rire', { talk: 'duel2' }] },
      { id: 'volcan', steps: ['o:duel.aider', 'b:duel.merci', 'n:duel.baille'] },
    ],
  },
  duel2: {
    with: 'baron', stay: true, choices: [
      { id: 'vie', steps: ['o:duel.vie', 'b:duel.comptable', ...duelFini] },
      { id: 'soupe', steps: ['o:duel.quelle_soupe', 'b:duel.poireaux', 'n:duel.rire2'] },
      { id: 'cape', steps: ['o:duel.cape', 'b:duel.cape2', 'n:duel.rire2'] },
    ],
  },
  sincere: {
    with: 'sincere_verte', choices: [
      { id: 'regler', when: '!reglee_dit', steps: ['s:regler.besoin', { set: 'reglee_dit' }, { note: 'regler' }] },
      { id: 'vraie', when: 'reglee_dit & !vraie', steps: ['o:regler.vraie', ...lampe('vert', 's:regler.vraie2', { set: 'vraie' }, { note: 'vraie' }), ...reglee] },
      { id: 'fausse', when: 'reglee_dit & !fausse & !craque_vient', steps: [...bluff('o:regler.fausse'), 's:regler.fausse2', 'o:regler.professionnel', { set: 'demande' }, { note: 'professionnel' }] },
      aCraque('maire', 'vert'), aCraque('ponctuel', 'rouge'), aCraque('dents', 'rouge'),
      { id: 'finale', when: 'vraie & fausse & !rubans', steps: ['s:finale.imprime', { sfx: 'ruban' }, 's:finale.papier', 'o:finale.ou', 's:finale.trois', { set: 'rubans' }, { note: 'rubans' }] },
      { id: 'coller', when: 'has:ruban_a & has:ruban_b & has:ruban_c', steps: ['s:coller.ordre', { talk: 'coller' }] },
      { id: 'neuf', steps: ['s:sincere.neuf', { sfx: 'vert' }, 'o:sincere.neuf2'] },
    ],
  },
  coller: {
    with: 'sincere_verte', grid: 'paires', choices: morceaux.flatMap((d) => morceaux.map((f) => ({
      id: `${d}_${f}`, pick: [`d_${d}`, `f_${f}`] as [string, string],
      steps: (d === 'a' && f === 'c' ? [
        { talk: null }, { sfx: 'ruban' }, { lose: 'ruban_a' }, { lose: 'ruban_b' }, { lose: 'ruban_c' }, { give: 'ruban' }, 'n:coller.lit', { sfx: 'vert' }, 's:coller.souviens', 'o:coller.phrase', 's:coller.cafe', { note: 'ruban' },
      ] : d === f ? ['s:coller.meme'] : d === 'c' ? ['s:coller.rire_avant'] : f === 'a' ? ['s:coller.date_fin'] : ['s:coller.date_milieu']) as Step[],
    }))),
  },
  vera: {
    with: 'vera', choices: [
      { id: 'concourir', steps: ['v:vera.concourir', 'o:vera.concourir2', 'v:vera.concourir3'] },
      { id: 'maitresse', steps: ['v:vera.maitresse'] },
      { id: 'montrer', when: '!cru', steps: ['v:vera.montrer', { note: 'vera' }] },
      {
        id: 'suivre', when: 'cru', steps: [
          'o:vera.je_viens', { dark: true }, { go: 'mur' }, { dark: false }, 'n:mur.nuit', 'v:mur.vous', { talk: 'mur' },
        ],
      },
    ],
  },
  mur: {
    with: 'vera_lampe', stay: true, choices: [
      { id: 'pas_moi', lie: 'pasmoi', steps: [{ mood: 'mensonge' }, 'o:mur.pas_moi', 'n:mur.arrete', { mood: 'poli' }, 'o:mur.entendu', { lie: 'pasmoi' }] },
      { id: 'main', steps: ['o:mur.main', 'v:mur.main2'] },
      { id: 'coupe', steps: ['o:mur.coupe', 'v:mur.coupe2'] },
      { id: 'souviens', steps: [{ talk: null }, 'o:mur.souviens', 'v:mur.sourit', 'v:mur.quelquun', { note: 'photo' }, 'n:mur.fin', { act: 'acte3' }] },
    ],
  },
};
