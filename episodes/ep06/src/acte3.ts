/**
 * Acte 3 : le silence dans la salle. Coincer un maire dans une question, faire taire des rires en boîte,
 * devenir officiellement le plus grand menteur du monde, puis dire une phrase vraie devant mille personnes.
 */
import type { Dialogue, ItemSpec, SceneSpec, StartSpec, Step } from '@odilon/engine/core';
import { decorsCoulisses, reglement } from './acte2.ts';
import { bluff, echarpe, exit, fronton, guichetier, panneaux, placard, si, vary } from './outils.ts';

export const depart: StartSpec = {
  scene: 'coulisses3', items: ['coupe', 'cygne'], flags: ['a3', 'regle', 'boue', 'redit', 'duel', 'ouvert', 'pl1', 'pl2', 'pl3'], lies: ['bain', 'crois', 'pasmoi'],
  script: ['n:condition.matin', 'l:condition.jamais', 'o:condition.oui', 'l:condition.phrase', 'o:condition.rire', 'l:condition.parfait', { note: 'condition' }],
};

const pret = 'finaliste & panneau & silence';

/** L'épilogue : on ne joue plus, on regarde. */
const fin: Step[] = [
  'n:epilogue.coupe', 'n:epilogue.leonie', { go: 'loge4' }, 'n:epilogue.gerard', 'j:epilogue.amortissement', { go: 'hall4' }, 'n:epilogue.sincere', 'n:epilogue.cafard', 'c:epilogue.crois', 'n:epilogue.maire', 'n:epilogue.recu',
  { go: 'bains4' }, { sfx: 'pneumatique' }, 'n:epilogue.douche', 'q:epilogue.photos', 'q:epilogue.cheveux', 'n:epilogue.relit', 'o:epilogue.comment', 'k:epilogue.deuxieme', { sfx: 'papier' }, { set: 'affiche' }, 'n:epilogue.affiche', 'k:epilogue.voyage',
  'c:epilogue.danger', 'n:epilogue.cocarde', { end: true },
];

export const scenes: Record<string, SceneSpec> = {
  coulisses3: {
    art: 'coulisses', music: 'bobard_nuit', walk: [240, 1190, 2360, 1400], depth: [0.78, 0.9], enter: { start: [900, 1370], scene3: [360, 1360], loge3: [2230, 1300], regie: [1870, 1220], hall3: [360, 1360] },
    actors: { leonie: { rig: 'leonie', at: [1420, 1370], scale: 0.9, head: 1070, shadow: 230, mirror: true } },
    props: [{ image: 'prise_mise' }], labels: [...decorsCoulisses, { key: 'panneau.surtout', at: [2226, 1212], size: 38, width: 350, angle: 3 }, { key: 'panneau.branchez', at: [2224, 1266], size: 44, width: 360, angle: 3, color: '#a8322f' }],
    hotspots: [
      exit('retour_scene', [0, 1100, 220, 340], [300, 1360], 'scene3', 'o:retour_scene.regard'),
      exit('porte_loge', [2110, 420, 450, 590], [2250, 1230], 'loge3', 'o:porte_loge.regard'),
      { id: 'echelle', rect: [1790, 0, 170, 1090], stand: [1870, 1220], verbs: { look: ['o:echelle.regard'], use: [si('demi', [{ go: 'regie' }], ['k:echelle.montez', 'o:echelle.gagner', { note: 'echelle' }])] }, items: { _: ['o:cordes.objet'] } },
      { id: 'chateau', rect: [70, 260, 690, 820], stand: [480, 1230], verbs: { look: ['o:chateau.regard'] }, items: { _: ['o:chateau.objet'] } },
      {
        id: 'leonie', rect: [1190, 420, 460, 950], stand: [980, 1390], verbs: { look: ['o:leonie.regard3'], talk: [vary('leonie3', ['l:leonie.jamais_prete'], ['l:leonie.encore3']), { talk: 'leonie3' }] },
        items: { coupe: ['l:leonie.coupe3'], cygne: ['l:leonie.cygne'], ecoutez: ['l:leonie.ecoutez'], diplome: ['l:leonie.diplome'], _: ['l:leonie.objet'] },
      },
    ],
  },

  loge3: {
    art: 'loge', music: 'bobard_nuit', walk: [240, 1180, 1500, 1400], depth: [0.8, 0.9], enter: { coulisses3: [420, 1350] },
    actors: { gerard: { rig: 'gerard', at: [1760, 1380], scale: 0.96, head: 950, shadow: 200, mirror: true } },
    props: [{ image: 'reflet_gerard' }, { image: 'bilans' }], labels: reglement,
    hotspots: [
      exit('retour_coulisses', [0, 1100, 230, 340], [310, 1350], 'coulisses3', 'o:retour_coulisses.regard'),
      { id: 'reglement', rect: [150, 170, 550, 460], stand: [460, 1220], verbs: { look: ['o:reglement.regard3', { set: 'su_regle' }, { note: 'toujours' }] }, items: { diplome: ['o:reglement.diplome'], _: ['o:panneau.objet'] } },
      { id: 'miroir', rect: [980, 140, 930, 540], stand: [1120, 1220], verbs: { look: ['o:miroir.regard2'] }, items: { _: ['o:panneau.objet'] } },
      { id: 'bilans', rect: [1290, 680, 160, 230], stand: [1240, 1230], verbs: { look: ['o:bilans.regard'], take: ['j:bilans.prendre'] }, items: { _: ['o:panneau.objet'] } },
      {
        id: 'gerard', rect: [1560, 640, 420, 740], stand: [1350, 1385], verbs: { look: ['o:gerard.regard'], talk: [vary('gerard3', ['j:gerard.salle'], ['j:gerard.salle2']), { talk: 'gerard' }] },
        items: {
          rouleau: [si('envers', ['j:rouleau.deja'], [si('onze', ['o:rouleau.onze', 'j:rouleau.ecriture', { sfx: 'papier' }, { set: 'envers' }, 'n:rouleau.envers', 'j:rouleau.solde', { note: 'envers' }], ['j:rouleau.duree', { set: 'demande_duree' }, { note: 'duree' }])])],
          diplome: [si('sig_g', ['j:signer.deja'], ['j:signer.gerard', { sfx: 'plume' }, { set: 'sig_g' }, 'n:signer.gerard2'])], coupe: ['j:gerard.coupe'], _: ['j:gerard.objet'],
        },
      },
    ],
  },

  scene3: {
    art: 'scene', music: 'bobard_scene', walk: [260, 1180, 2300, 1370], depth: [0.76, 0.86], enter: { hall3: [420, 1340], coulisses3: [420, 1340] },
    actors: {
      craque3: { rig: 'craque', at: [1620, 1300], scale: 0.8, head: 1050, shadow: 190, mirror: true, when: '!demi' }, craque_bloque: { rig: 'craque_bloque', at: [1620, 1300], scale: 0.8, head: 1050, shadow: 190, mirror: true, when: 'demi' },
      sincere3: { rig: 'sincere_verte', at: [2060, 1320], scale: 0.92, head: 960, shadow: 260 },
    },
    props: [{ image: 'applaudimetre' }, { image: 'micro', z: 1335 }], meter: { at: [2290, 630], length: 150 }, labels: [...panneaux.scene, echarpe(1620, 1300, 0.8, true), fronton(2060, 1320, 0.92)],
    hotspots: [
      exit('retour_hall', [0, 1080, 230, 360], [300, 1340], 'hall3', 'o:retour_hall.regard'),
      exit('vers_coulisses', [2370, 760, 190, 680], [2280, 1340], 'coulisses3', 'o:vers_coulisses.regard'),
      { id: 'applaudimetre', rect: [2090, 370, 400, 230], stand: [2140, 1210], verbs: { look: ['o:applaudimetre.regard'] }, items: { _: ['o:panneau.objet'] } },
      {
        id: 'micro', rect: [1210, 640, 180, 540], stand: [1120, 1335], verbs: {
          look: [si('demi', ['o:micro.regard3'], ['o:micro.regard'])],
          use: [si('vera_place', [
            { go: 'finale' }, { music: 'muet' }, 'n:finale.mille', 'k:finale.derniere', { talk: 'phrase' },
          ], [si('demi', [si(pret, ['o:micro.temoin'], ['o:micro.pas_pret'])], ['k:demi.ouvre', { sfx: 'bravo2' }, { talk: 'demi' }])])],
        },
        items: { _: ['o:micro.objet'] },
      },
      {
        id: 'craque', rect: [1440, 460, 370, 720], stand: [1240, 1360], verbs: { look: [si('demi', ['o:craque.bloque'], ['o:craque.regard'])], talk: [si('demi', ['k:craque.n_o_n'], ['k:demi.ouvre', { sfx: 'bravo2' }, { talk: 'demi' }])] },
        items: { diplome: [si('sig_c', ['k:craque.n_o_n'], ['n:signer.craque', { sfx: 'plume' }, { set: 'sig_c' }, 'o:signer.craque2'])], coupe: [si('demi', ['k:craque.n_o_n'], ['k:craque.coupe', 'n:craque.coupe2'])], _: [si('demi', ['k:craque.n_o_n'], ['k:craque.objet'])] },
      },
      {
        id: 'sincere', rect: [1850, 620, 420, 570], stand: [1840, 1365], verbs: { look: ['o:sincere.regard3'], talk: [vary('sincere3', ['s:sincere.scene'], ['s:sincere.salut2']), { talk: 'sincere3' }] },
        items: { diplome: [si('officiel', ['s:diplome.deja'], ['s:diplome.exact', { set: 'refuse' }, { note: 'refuse' }])], coupe: ['s:sincere.coupe'], rouleau: ['s:sincere.rouleau', { set: 'onze' }, { note: 'onze' }], _: ['s:sincere.objet'] },
      },
    ],
  },

  regie: {
    music: 'bobard_nuit', walk: [260, 1200, 1640, 1400], depth: [0.82, 0.92], enter: { coulisses3: [520, 1360] },
    actors: {},
    props: [{ image: 'carton_riez', when: '!panneau' }, { image: 'carton_ecoutez', when: 'panneau' }, { image: 'carton_applaudissez' }, { image: 'riez_sol', when: 'panneau' }, { image: 'rouleau_rires', when: '!rouleau_pris' }, { image: 'rouleau_silence', when: 'silence' }],
    labels: [
      { key: 'panneau.riez', at: [1880, 322], size: 130, width: 620, color: '#fbf6e8', when: '!panneau' }, { key: 'panneau.ecoutez', at: [1880, 322], size: 116, width: 640, color: '#3f7a4a', when: 'panneau' },
      { key: 'panneau.applaudissez', at: [1130, 1332], size: 42, width: 370, angle: 8 }, { key: 'panneau.riez', at: [1420, 1172], size: 80, width: 290, angle: -14, color: '#fbf6e8', when: 'panneau' },
      { key: 'panneau.ha', at: [1960, 1284], size: 54, width: 450, color: '#f6ecd2' },
    ],
    hotspots: [
      exit('descendre', [0, 1100, 240, 340], [330, 1360], 'coulisses3', 'o:descendre.regard'),
      { id: 'vitre', rect: [110, 150, 1080, 620], stand: [700, 1230], verbs: { look: ['o:vitre.regard', { set: 'fauteuil' }, { note: 'fauteuil' }] }, items: { _: ['o:panneau.objet'] } },
      {
        id: 'panneau_public', rect: [1440, 110, 890, 430], stand: [1560, 1240], verbs: { look: [si('panneau', ['o:panneau_public.regard2'], ['o:panneau_public.regard', { note: 'cartons' }])], take: ['o:panneau_public.prendre'] },
        items: { ecoutez: [{ lose: 'ecoutez' }, { sfx: 'tampon' }, { set: 'panneau' }, 'n:panneau_public.pose', 'o:panneau_public.fait', { note: 'panneau' }], _: ['o:panneau_public.objet'] },
      },
      { id: 'applaudissez', rect: [910, 1230, 440, 180], stand: [860, 1340], verbs: { look: ['o:applaudissez.regard'], take: ['o:applaudissez.prendre'] }, items: { _: ['o:panneau.objet'] } },
      {
        id: 'machine_rires', rect: [1640, 680, 860, 680], stand: [1520, 1330], verbs: {
          look: [si('silence', ['o:machine_rires.regard2'], ['o:machine_rires.regard', { note: 'machine_rires' }])],
          use: [si('silence', [{ sfx: 'rires_envers' }, 'n:machine_rires.silence'], [si('rouleau_pris', ['o:machine_rires.vide'], [{ sfx: 'rires' }, 'n:machine_rires.seule'])])],
          take: [si('rouleau_pris', ['o:machine_rires.rien'], [{ give: 'rouleau' }, { set: 'rouleau_pris' }, 'o:machine_rires.rouleau', 'n:machine_rires.meme'])],
        },
        items: { rouleau: [si('envers', [{ lose: 'rouleau' }, { sfx: 'rires_envers' }, { set: 'silence' }, 'n:machine_rires.annule', 'o:machine_rires.onze', { note: 'silence' }], ['o:machine_rires.endroit'])], _: ['o:machine_rires.objet'] },
      },
    ],
  },

  hall3: {
    art: 'hall', music: 'bobard_dedans', walk: [220, 1180, 2400, 1400], depth: [0.78, 0.88], enter: { scene3: [1860, 1220], placard3: [2160, 1230] },
    actors: { cafard: { rig: 'cafard', at: [1010, 1330], scale: 0.8, head: 860, shadow: 110 }, guichetier, vera: { rig: 'vera_salle', at: [600, 1370], scale: 0.95, head: 700, shadow: 130, when: '!vera_place' } },
    props: [{ image: 'comptoir_guichet', z: 1001 }, { image: 'chaise_hall' }], labels: panneaux.hall,
    hotspots: [
      { id: 'guirlandes', rect: [60, 30, 2440, 220], stand: [1200, 1220], verbs: { look: ['o:guirlandes.regard3'], take: ['o:guirlandes.assez'] }, items: { _: ['o:panneau.objet'] } },
      { id: 'petite_photo', rect: [230, 740, 200, 180], stand: [340, 1230], verbs: { look: ['o:petite_photo.regard3'] }, items: { _: ['o:panneau.objet'] } },
      { id: 'cafard', rect: [840, 560, 330, 770], stand: [1230, 1390], verbs: { look: ['o:cafard.regard'], talk: [vary('cafard3', ['c:cafard.chaise'], ['c:cafard.oreilles'], ['c:cafard.pas_moi'])], take: ['c:cafard.prendre'] }, items: { _: ['c:cafard.objet'] } },
      {
        id: 'guichet', rect: [1180, 410, 580, 670], stand: [1420, 1210], verbs: { look: ['o:guichet.regard'], talk: [{ talk: 'guichet3' }] },
        items: { diplome: [si('sig_c & sig_g', ['g:diplome.manque_une'], ['g:diplome.vide'])], _: ['g:guichet.objet'] },
      },
      exit('porte_scene', [1770, 390, 200, 690], [1860, 1210], 'scene3', 'o:porte_scene.regard2'),
      { id: 'placard', rect: [2010, 340, 430, 740], stand: [2160, 1210], verbs: { look: ['o:placard.regard2'], use: [{ sfx: 'placard' }, { go: 'placard3' }, vary('placard3', ['o:placard.expres'], ['o:placard.chez_moi'])] }, items: { _: ['o:placard.objet'] } },
      {
        id: 'vera', when: '!vera_place', rect: [440, 740, 330, 640], stand: [860, 1390], verbs: { look: ['o:vera.regard2'], talk: [vary('vera3', ['v:vera.matin'], ['v:vera.encore']), { talk: 'vera3' }] },
        items: { coupe: ['v:vera.coupe'], cygne: ['v:vera.cygne'], ecoutez: ['v:vera.ecoutez'], diplome: ['v:vera.diplome'], _: ['v:vera.objet'] },
      },
    ],
  },

  placard3: placard([{ sfx: 'placard' }, { go: 'hall3' }], [
    {
      id: 'chaise', rect: [1300, 650, 300, 610], stand: [1200, 1320], verbs: {
        look: [si('cale_prise', ['o:chaise.branle'], ['o:chaise.stable', { note: 'chaise' }])], use: [si('cale_prise', ['o:chaise.branle'], ['o:chaise.stable', { note: 'chaise' }])],
        take: [si('cale_prise', ['o:chaise.laisse'], [{ give: 'ecoutez' }, { set: 'cale_prise' }, 'o:chaise.carton', 'n:chaise.penche'])],
      }, items: { _: ['o:chaise.objet'] },
    },
  ], [{ image: 'cale_carton', when: '!cale_prise' }]),

  finale: {
    music: 'bobard_scene', walk: [260, 1200, 2300, 1420], depth: [0.84, 0.94], enter: { scene3: [820, 1400] },
    actors: {
      vera_assise: { rig: 'vera_salle', at: [1660, 1120], scale: 0.62, head: 700, shadow: 0 }, craque_fin: { rig: 'craque', at: [520, 1330], scale: 0.86, head: 1050, shadow: 190, when: '!dite' },
      sincere4: { rig: 'sincere_verte', at: [2180, 1430], scale: 0.98, head: 960, shadow: 270 }, leonie_micro: { rig: 'leonie', at: [1480, 1400], scale: 0.9, head: 1070, shadow: 230, mirror: true, when: 'monte' },
    },
    props: [{ image: 'porte_leonie', when: '!monte' }, { image: 'micro_finale', z: 1410 }], labels: [fronton(2180, 1430, 0.98), echarpe(520, 1330, 0.86, false, '!dite')], hotspots: [],
  },

  /** Après la phrase : il reste une ligne à graver sur le socle. */
  coulisses4: {
    art: 'coulisses', music: 'bains', walk: [240, 1190, 2360, 1400], depth: [0.78, 0.9], enter: { finale: [900, 1370] },
    actors: {
      gerard4: { rig: 'gerard', at: [440, 1370], scale: 0.92, head: 950, shadow: 200 },
      leonie4: { rig: 'leonie', at: [1480, 1370], scale: 0.9, head: 1070, shadow: 230, mirror: true, when: '!rendue' }, leonie_emue: { rig: 'leonie_emue', at: [1480, 1370], scale: 0.9, head: 1070, shadow: 230, mirror: true, when: 'rendue' },
    },
    props: [{ image: 'prise_mise' }], labels: [...decorsCoulisses, { key: 'panneau.surtout', at: [2226, 1212], size: 38, width: 350, angle: 3 }, { key: 'panneau.branchez', at: [2224, 1266], size: 44, width: 360, angle: 3, color: '#a8322f' }],
    hotspots: [
      {
        id: 'gerard', rect: [260, 480, 380, 890], stand: [820, 1385], verbs: { look: ['o:gerard.regard'], talk: [si('grave', ['j:graver.fini'], ['j:graver.place'])] },
        items: { coupe: [si('grave', ['j:graver.fini'], ['j:graver.ligne', { talk: 'graver' }])], _: ['j:gerard.objet'] },
      },
      {
        id: 'leonie', rect: [1250, 420, 460, 950], stand: [1040, 1390], verbs: { look: ['o:leonie.regard4'], talk: ['l:leonie.moins'] },
        items: { coupe: [si('grave', [{ lose: 'coupe' }, { set: 'rendue' }, 'n:rendre.lit', 'l:rendre.poids', 'o:rendre.recu', 'l:rendre.signe', { note: 'recu' }, ...fin], ['o:rendre.pas_exact', { note: 'ligne' }])], cygne: ['l:leonie.cygne'], _: ['l:leonie.objet'] },
      },
    ],
  },

  loge4: {
    art: 'loge', music: 'bobard_dedans', walk: [240, 1180, 1500, 1400], depth: [0.8, 0.9], enter: { coulisses4: [820, 1370] },
    actors: { gerard5: { rig: 'gerard', at: [1560, 1380], scale: 0.96, head: 950, shadow: 200, mirror: true } }, props: [{ image: 'bilans' }], labels: reglement, hotspots: [],
  },
  hall4: {
    art: 'hall', music: 'bobard_dedans', walk: [220, 1180, 2400, 1400], depth: [0.78, 0.88], enter: { loge4: [1560, 1380] },
    actors: { cafard: { rig: 'cafard', at: [1010, 1330], scale: 0.8, head: 860, shadow: 110 }, guichetier, vera4: { rig: 'vera_salle', at: [270, 1390], scale: 0.95, head: 700, shadow: 130 }, sincere5: { rig: 'sincere_verte', at: [620, 1380], scale: 0.86, head: 960, shadow: 240 } },
    props: [{ image: 'comptoir_guichet', z: 1001 }, { image: 'chaise_hall' }], labels: [...panneaux.hall, fronton(620, 1380, 0.86)], hotspots: [],
  },
  bains4: {
    art: 'bains', music: 'bains', walk: [320, 1170, 1500, 1400], depth: [0.78, 0.88], enter: { hall4: [900, 1380] },
    actors: { craque_fin2: { rig: 'craque', at: [1360, 1390], scale: 0.86, head: 1050, shadow: 190, mirror: true }, leonie5: { rig: 'leonie', at: [2140, 1200], scale: 0.84, head: 1070, shadow: 0, mirror: true } },
    props: [{ image: 'affiche_illico', when: 'affiche', z: 1392 }],
    labels: [...panneaux.bains, echarpe(1360, 1390, 0.86, true), { key: 'panneau.partez', at: [1663, 557], size: 29, width: 312, angle: 3, z: 1393, when: 'affiche', color: '#fbf6e8' }, { key: 'panneau.illico', at: [1642, 986], size: 38, width: 288, angle: 3, z: 1393, when: 'affiche', color: '#f2bd45' }], hotspots: [],
  },
};

export const items: Record<string, ItemSpec> = {
  ecoutez: { look: ['o:vue.ecoutez'] },
  rouleau: { look: [si('envers', ['o:vue.rouleau2'], ['o:vue.rouleau'])] },
  diplome: { look: [si('officiel', ['o:vue.diplome3'], [si('sig_c | sig_g', ['o:vue.diplome2'], ['o:vue.diplome'])])] },
};
export const combos: Record<string, Step[]> = {
  'ecoutez+_': ['o:combi.ecoutez'], 'rouleau+_': ['o:combi.rouleau'], 'diplome+_': ['o:combi.diplome'],
};

export const dialogues: Record<string, Dialogue> = {
  leonie3: {
    with: 'leonie', choices: [
      { id: 'condition', steps: ['l:condition.rappel'] },
      { id: 'peur', steps: ['l:leonie.peur', 'o:leonie.peur2'] },
      { id: 'silence', when: pret, steps: ['l:leonie.silence', 'o:leonie.silence2'] },
    ],
  },
  demi: {
    with: 'craque3', choices: [
      { id: 'maire', steps: ['o:demi.maire', 'k:demi.maire2', { sfx: 'bravo2' }, 's:demi.maire3'] },
      { id: 'temps', steps: ['o:demi.temps', 'k:demi.temps2', { sfx: 'bravo3' }, 'n:demi.temps3'] },
      {
        id: 'paradoxe', when: 'su_regle', steps: [
          { talk: null }, 'o:demi.question', { sfx: 'tictac' }, 'n:demi.sourire', 'k:demi.non', { set: 'demi' }, { sfx: 'verre' }, 'n:demi.dent', 'k:demi.demain', { sfx: 'vert' }, { sfx: 'rouge' }, 's:demi.lampes', { sfx: 'bouilloire' }, 'n:demi.fumee', 's:demi.agreable', { sfx: 'bravo5' }, 'n:demi.gagne', 's:demi.diplome', { note: 'demi' },
        ],
      },
    ],
  },
  gerard: {
    with: 'gerard', choices: [
      { id: 'maire', steps: ['j:gerard.maire'] },
      { id: 'rires', when: 'rouleau_pris & !silence', steps: ['j:gerard.rires', { note: 'gerard_rires' }] },
      { id: 'envers', when: 'envers & !silence', steps: ['j:gerard.envers'] },
    ],
  },
  sincere3: {
    with: 'sincere3', choices: [
      { id: 'duree', when: 'demande_duree & !onze', steps: ['s:onze.minutes', { sfx: 'vert' }, { set: 'onze' }, { note: 'onze' }] },
      { id: 'exact', when: 'has:diplome & !officiel', steps: ['o:diplome.exact_q', { sfx: 'rouge' }, 's:diplome.exact', { set: 'refuse' }, { note: 'refuse' }] },
      {
        id: 'officiel', when: 'refuse & !officiel', steps: ['o:diplome.officiel_q', si('sig_c & sig_g', [{ sfx: 'vert' }, 's:diplome.officiel', { sfx: 'tampon' }, { set: 'officiel' }, 'n:diplome.signe', { note: 'officiel' }], [{ sfx: 'rouge' }, 's:diplome.manque'])],
      },
      {
        id: 'menteur', when: 'demi & !finaliste', lie: 'menteur', steps: [si('officiel', [
          { lie: 'menteur' }, 'o:menteur.dit', 'n:menteur.hesite', { sfx: 'vert' }, 's:menteur.officiel', 'o:menteur.non_plus', { set: 'finaliste' }, { note: 'finaliste' },
        ], [...bluff('o:menteur.bafouille', { lie: 'menteur' }), { sfx: 'rouge' }, 's:menteur.faux'])],
      },
      { id: 'bien', steps: ['s:sincere.bien', { sfx: 'vert' }] },
    ],
  },
  guichet3: {
    with: 'guichetier', choices: [
      { id: 'diplome', when: 'demi & !diplome_eu', steps: ['g:diplome.trois', { give: 'diplome' }, { set: 'diplome_eu' }, { note: 'diplome' }] },
      { id: 'photo', steps: ['g:guichet.photo'] },
      { id: 'placard', steps: ['g:guichet.placard'] },
    ],
  },
  vera3: {
    with: 'vera', choices: [
      { id: 'main', steps: ['v:vera.main'] },
      { id: 'croire', steps: ['v:vera.croire', 'o:vera.croire2'] },
      { id: 'place', when: `fauteuil & ${pret}`, steps: ['o:vera.place', 'v:vera.place2', 'o:vera.personne', 'v:vera.personne2', { set: 'vera_place' }, { note: 'vera_place' }] },
    ],
  },
  phrase: {
    with: 'craque_fin', stay: true, choices: [
      { id: 'mardi', steps: ['o:finale.mardi', { sfx: 'bravo2' }, 'n:finale.mardi2', 'k:finale.mardi3'] },
      { id: 'onze', steps: ['o:finale.onze', 'p:finale.onze2', 'n:finale.onze3'] },
      { id: 'bien', lie: 'bien', steps: [...bluff('o:finale.bien'), 'n:finale.bien2'] },
      { id: 'malheureuse', steps: [{ set: 'dite' }, 'o:finale.malheureuse', { sfx: 'rires' }, 'n:finale.habitude', { talk: 'silence' }] },
    ],
  },
  silence: {
    with: 'vera_assise', stay: true, choices: [
      { id: 'expliquer', steps: ['o:finale.expliquer', 'v:finale.chut'] },
      { id: 'excuser', steps: ['o:finale.excuser', 'v:finale.chut2'] },
      {
        id: 'taire', quiet: true, steps: [
          { talk: null }, 'n:finale.silence', 'v:finale.vrai', { sfx: 'vert' }, { music: 'bains' }, 'n:finale.lampe', 'd:finale.dame', 'm:finale.monsieur', 'n:finale.allee', { set: 'monte' }, 'l:finale.leonie', { sfx: 'vert' }, 'n:finale.hesite', 'l:finale.moins', { note: 'finale' },
          { go: 'coulisses4' }, 'l:graver.exact', 'j:graver.offre',
        ],
      },
    ],
  },
  graver: {
    with: 'gerard4', choices: [
      { id: 'menteuse', steps: ['j:graver.menteuse'] },
      { id: 'onze', steps: ['j:graver.onze'] },
      { id: 'vraie', steps: [{ talk: null }, 'o:graver.dit', { sfx: 'plume' }, { set: 'grave' }, 'n:graver.droit', { note: 'grave' }] },
    ],
  },
};
