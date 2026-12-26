/**
 * Acte 1 : bienvenue, allez-vous-en. Lire une ville où tout se dit à l'envers, s'inscrire sans mentir, arriver à trois heures,
 * gagner une manche avec un souvenir vrai, puis rendre une coupe à une dame qui n'est pas celle qu'elle est.
 */
import type { Choice, Dialogue, ItemSpec, SceneSpec, StartSpec, Step } from '@odilon/engine/core';
import { auPlacard, bluff, echarpe, exit, guichetier, panneaux, phrase, placard, si, vary } from './outils.ts';

export const depart: StartSpec = {
  scene: 'promenade', items: ['coupe', 'carton'],
  script: [
    { dark: true }, { sfx: 'pneumatique' }, 'q:intro.mission', { note: 'mission' }, { note: 's_mardi' }, { note: 's_mer' }, { note: 's_echo' }, { note: 's_valise' }, { dark: false },
    'n:intro.bus', 'k:intro.revoir', 'o:intro.erreur', 'k:intro.commence', 'o:intro.echarpe', 'k:intro.vrai',
  ],
};

const nom = 'su_leonie & t_curiste & t_cafard';
const chez: Step[] = [si('ouvert', [{ go: 'hall' }], ['o:palais.quoi'])];
/** Un souvenir raconté au micro : vrai, donc applaudi, mais pas assez fou pour gagner. */
const souvenir = (id: string, bravo: number): Choice => ({ id, steps: [`o:manche.${id}`, { sfx: `bravo${bravo}` }, `n:manche.${id}_salle`, `p:manche.${id}_voix`] });

export const scenes: Record<string, SceneSpec> = {
  promenade: {
    music: 'bobard', walk: [200, 1160, 2440, 1400], depth: [0.74, 0.86], enter: { start: [440, 1370], hall: [1900, 1190], bains: [2360, 1340], placard: [1240, 1240] },
    actors: {
      craque: { rig: 'craque', at: [820, 1370], scale: 0.86, head: 1050, shadow: 190, mirror: true },
      curiste: { rig: 'curiste', at: [1640, 1375], scale: 0.84, head: 930, shadow: 200, mirror: true },
    },
    props: [], labels: [...panneaux.promenade, echarpe(820, 1370, 0.86, true)],
    hotspots: [
      { id: 'palais', rect: [1530, 330, 800, 500], stand: [1900, 1180], verbs: { look: [si('ouvert', ['o:palais.regard2'], ['o:palais.regard'])], use: chez }, items: { _: ['o:sortie.objet'] } },
      { id: 'arche', rect: [170, 230, 930, 210], stand: [630, 1180], verbs: { look: ['o:arche.regard'] }, items: { _: ['o:panneau.objet'] } },
      { id: 'mer', rect: [560, 700, 560, 260], stand: [800, 1180], verbs: { look: ['o:mer.regard'] }, items: { _: ['o:mer.objet'] } },
      { id: 'horloge', rect: [250, 470, 270, 320], stand: [430, 1200], verbs: { look: ['o:horloge.regard', { set: 'horloge' }, { note: 'horloge' }] }, items: { _: ['o:panneau.objet'] } },
      ...(['grand_hotel', 'palais', 'sortie'] as const).map((p, i) => ({
        id: `fleche_${p}`, rect: [1290, [425, 545, 665][i]!, 430, 112] as [number, number, number, number], stand: [1420, 1190] as [number, number],
        verbs: { look: [`o:fleche_${p}.regard`], use: [si('ouvert', ['o:fleche.non'], [`n:fleche.${p}`, ...auPlacard()])] }, items: { _: ['o:panneau.objet'] },
      })),
      { id: 'empreintes', rect: [1520, 1270, 290, 110], stand: [1480, 1390], verbs: { look: ['o:empreintes.regard', { note: 'empreintes' }] }, items: { _: ['o:empreintes.objet'] } },
      {
        id: 'fontaine', rect: [1890, 830, 490, 480], stand: [1850, 1380], verbs: {
          look: [si('boue', ['o:fontaine.regard2'], ['o:fontaine.regard'])], take: ['o:fontaine.prendre'],
          use: [si('boue', ['o:fontaine.assez'], [{ sfx: 'bulles' }, 'n:fontaine.gargouille', { sfx: 'plouf' }, { set: 'boue' }, 'n:fontaine.boue', 'u:fontaine.teint1', 'o:fontaine.claire', { note: 'boue' }])],
        },
        items: { coupe: ['o:fontaine.coupe'], _: ['o:fontaine.objet'] },
      },
      {
        id: 'craque', rect: [640, 480, 370, 890], stand: [500, 1385], verbs: { look: ['o:craque.regard'], talk: [vary('craque', ['k:craque.salut'], ['k:craque.salut2']), { talk: 'craque' }] },
        items: { coupe: ['k:craque.coupe', 'n:craque.coupe2'], carton: ['k:craque.carton'], _: ['k:craque.objet'] },
      },
      {
        id: 'curiste', rect: [1480, 610, 340, 660], stand: [1330, 1390], verbs: { look: ['o:curiste.regard'], talk: [{ talk: 'curiste' }] },
        items: { coupe: ['u:curiste.coupe1', 'u:curiste.coupe2'], _: ['u:curiste.objet1', 'u:curiste.objet2'] },
      },
      exit('chemin_bains', [2390, 960, 170, 480], [2380, 1350], 'bains', 'o:chemin_bains.regard'),
    ],
  },

  hall: {
    music: 'bobard_dedans', walk: [220, 1180, 2400, 1400], depth: [0.78, 0.88], enter: { promenade: [360, 1350], placard: [2160, 1230], scene: [1860, 1220] },
    actors: { cafard: { rig: 'cafard', at: [1010, 1330], scale: 0.8, head: 860, shadow: 110 }, guichetier },
    props: [{ image: 'comptoir_guichet', z: 1001 }, { image: 'chaise_hall', when: 'pl2' }], labels: panneaux.hall,
    hotspots: [
      exit('sortie_plage', [0, 1100, 210, 340], [290, 1350], 'promenade', 'o:sortie_plage.regard'),
      { id: 'guirlandes', rect: [60, 30, 2440, 220], stand: [1200, 1220], verbs: { look: ['o:guirlandes.regard'], take: ['o:guirlandes.prendre'] }, items: { _: ['o:panneau.objet'] } },
      { id: 'championne', rect: [80, 280, 810, 410], stand: [480, 1230], verbs: { look: ['o:championne.regard', { note: 'championne' }], take: ['g:mur.prendre'] }, items: { coupe: ['o:championne.coupe'], _: ['o:panneau.objet'] } },
      { id: 'petite_photo', rect: [230, 740, 200, 220], stand: [340, 1230], verbs: { look: ['o:petite_photo.regard'], take: ['g:mur.prendre'] }, items: { _: ['o:panneau.objet'] } },
      {
        id: 'cafard', rect: [840, 560, 330, 770], stand: [700, 1385], verbs: { look: ['o:cafard.regard'], talk: [vary('cafard', ['c:cafard.leonie', 'o:cafard.qui', 'c:cafard.leonie2'], ['c:cafard.leonie2']), { set: 't_cafard' }, { note: 'cafard' }, { talk: 'cafard' }], take: ['c:cafard.prendre'] },
        items: { coupe: ['c:cafard.coupe'], _: ['c:cafard.objet'] },
      },
      {
        id: 'guichet', rect: [1080, 410, 680, 670], stand: [1420, 1210], verbs: { look: ['o:guichet.regard'], talk: [si('inscrit', ['g:guichet.encore'], ['g:guichet.menteur']), { talk: 'guichet' }] },
        items: { carton: [si('inscrit', ['g:guichet.carton2'], ['g:guichet.carton'])], coupe: ['g:guichet.coupe'], _: ['g:guichet.objet'] },
      },
      {
        id: 'porte_scene', rect: [1770, 390, 200, 690], stand: [1860, 1210], verbs: {
          look: ['o:porte_scene.regard'],
          use: [si('manche1', ['r:porte.fermee'], [si('inscrit', ['r:porte.heure', { note: 'heure' }, { talk: 'porte' }], ['r:porte.inscrit'])])],
        },
        items: { carton: ['r:porte.carton'], _: ['r:porte.objet'] },
      },
      { id: 'placard', rect: [2010, 340, 430, 740], stand: [2160, 1210], verbs: { look: [si('pl1', ['o:placard.regard2'], ['o:placard.regard'])], use: [si('pl1', [{ sfx: 'placard' }, { go: 'placard' }, 'o:placard.expres'], ['n:fleche.sortie', ...auPlacard()])] }, items: { _: ['o:placard.objet'] } },
    ],
  },

  placard: placard([{ sfx: 'placard' }, si('ouvert', [{ go: 'hall' }], [{ go: 'promenade' }])], [
    { id: 'chaise', when: 'pl2', rect: [1300, 650, 300, 610], stand: [1200, 1320], verbs: { look: ['o:chaise.regard'], use: ['o:chaise.asseoir'] }, items: { _: ['o:chaise.objet'] } },
  ]),

  scene: {
    music: 'bobard_scene', walk: [500, 1180, 2300, 1370], depth: [0.76, 0.86], enter: { hall: [1090, 1330] },
    actors: {
      craque_scene: { rig: 'craque', at: [1660, 1300], scale: 0.8, head: 1050, shadow: 190, mirror: true },
      baron: { rig: 'baron', at: [2080, 1320], scale: 0.8, head: 1180, shadow: 200, mirror: true },
    },
    props: [{ image: 'applaudimetre' }, { image: 'micro', z: 1335 }], meter: { at: [2290, 630], length: 150 }, labels: [...panneaux.scene, echarpe(1660, 1300, 0.8, true)], hotspots: [],
  },

  bains: {
    music: 'bains', walk: [320, 1170, 1500, 1400], depth: [0.78, 0.88], enter: { promenade: [420, 1350] },
    actors: {
      craque_bains: { rig: 'craque', at: [600, 1390], scale: 0.86, head: 1050, shadow: 190, when: 'vol' },
      leonie: { rig: 'leonie', at: [2000, 1200], scale: 0.86, head: 1070, shadow: 0, mirror: true },
      baron2: { rig: 'baron', at: [1000, 1400], scale: 0.86, head: 1180, shadow: 200, mirror: true, when: 'vol' },
    },
    props: [{ image: 'rouleau_bains' }], labels: [...panneaux.bains, echarpe(600, 1390, 0.86, false, 'vol')],
    hotspots: [
      exit('sortie_promenade', [0, 1100, 240, 340], [340, 1350], 'promenade', 'o:sortie_promenade.regard'),
      { id: 'cabines', rect: [100, 230, 620, 860], stand: [420, 1210], verbs: { look: ['o:cabines.regard'], use: ['p:cabines.occupee'] }, items: { _: ['o:cabines.objet'] } },
      { id: 'douche', rect: [780, 270, 190, 300], stand: [880, 1210], verbs: { look: ['o:douche.regard'], use: ['o:douche.use'] }, items: { _: ['o:douche.objet'] } },
      { id: 'papier_vert', rect: [900, 710, 160, 260], stand: [980, 1210], verbs: { look: ['o:papier_vert.regard'], take: ['l:papier_vert.prendre'] }, items: { _: ['o:panneau.objet'] } },
      { id: 'cygnes', rect: [1650, 340, 870, 280], stand: [1440, 1260], verbs: { look: ['o:cygnes.regard', { note: 'cygnes' }], take: ['l:cygnes.prendre'] }, items: { _: ['l:cygnes.prendre'] } },
      {
        id: 'leonie', rect: [1740, 300, 530, 760], stand: [1430, 1360], verbs: { look: [si(nom, ['o:leonie.regard2'], ['o:leonie.regard'])], talk: [vary('leonie', ['l:leonie.serviette'], ['l:leonie.encore']), { talk: 'leonie' }] },
        items: { coupe: [si('nommee', [{ talk: 'leonie' }], ['l:leonie.coupe'])], _: ['l:leonie.objet'] },
      },
    ],
  },
};

export const items: Record<string, ItemSpec> = {
  coupe: { look: ['o:vue.coupe', { note: 'coupe' }] },
  carton: { look: [si('regle', ['o:vue.carton2'], ['o:vue.carton', 'n:vue.carton_dos', { set: 'regle' }, { note: 'regle' }])] },
};
export const combos: Record<string, Step[]> = {
  'carton+coupe': ['o:combi.carton_coupe'], 'carton+_': ['o:combi.carton'], 'coupe+_': ['o:combi.coupe'],
};

export const dialogues: Record<string, Dialogue> = {
  craque: {
    with: 'craque', choices: [
      { id: 'palais', when: '!ouvert', steps: ['k:craque.palais', { talk: 'r_palais' }] },
      { id: 'panneaux', steps: ['k:craque.panneaux', { talk: 'r_panneaux' }] },
      { id: 'maire', steps: ['k:craque.maire', { talk: 'r_maire' }] },
      { id: 'leonie', when: 'inscrit & !su_leonie', steps: ['k:craque.leonie', { talk: 'r_leonie' }] },
      { id: 'gagner', when: 'inscrit', steps: ['k:craque.gagner', { talk: 'r_gagner' }] },
      { id: 'cocarde', when: '!regle', steps: ['k:craque.cocarde'] },
    ],
  },
  r_palais: phrase('craque', 'craque', [{ set: 'ouvert' }, 'o:craque.palais_non', { note: 'palais' }, 'k:craque.zut'], ['o:craque.palais_tel']),
  r_panneaux: phrase('craque', 'craque', ['o:craque.panneaux_non', { note: 'panneaux' }], ['o:craque.panneaux_tel', 'n:fleche.grand_hotel', ...auPlacard()]),
  r_maire: phrase('craque', 'craque', ['k:craque.maire_non', 'o:craque.merci'], ['o:craque.maire_tel']),
  r_leonie: phrase('craque', 'craque', [{ set: 'su_leonie' }, 'o:craque.leonie_non', { note: 'pas_aux_bains' }], ['o:craque.leonie_tel', ...auPlacard()]),
  r_gagner: phrase('craque', 'craque', ['o:craque.gagner_non', { note: 'gagner' }], ['o:craque.gagner_tel']),
  curiste: {
    with: 'curiste', choices: [
      { id: 'heure', when: 'horloge & !su_heure', steps: ['u:curiste.heure1', 'u:curiste.heure2', 'u:curiste.heure3', { talk: 'r_heure' }] },
      { id: 'leonie', when: 'inscrit & !t_curiste', steps: ['u:curiste.leonie1', 'u:curiste.leonie2', 'u:curiste.leonie3', { talk: 'r_morte' }] },
      { id: 'eau', steps: ['u:curiste.eau1', 'u:curiste.eau2', 'u:curiste.eau3', { talk: 'r_eau' }] },
      { id: 'cocarde', when: '!regle', steps: ['u:curiste.cocarde1', 'u:curiste.cocarde2', 'u:curiste.cocarde3'] },
    ],
  },
  /** Une fausse, une vraie, une fausse : celle du milieu se garde, les deux autres se retournent. */
  r_heure: {
    with: 'curiste', choices: [
      { id: 'garder', when: 'regle', steps: [{ sfx: 'papier' }, { set: 'su_heure' }, 'o:curiste.heure_oui', { note: 'six_heures' }, { talk: 'curiste' }] },
      { id: 'contraire1', flip: true, when: 'regle', steps: [{ sfx: 'papier' }, 'o:curiste.horloge_non'] },
      { id: 'contraire2', flip: true, when: 'regle', steps: [{ sfx: 'papier' }, 'o:curiste.neuf_heures', ...auPlacard()] },
      { id: 'telle', quiet: true, when: '!regle', steps: ['o:curiste.laquelle'] },
    ],
  },
  r_morte: {
    with: 'curiste', choices: [
      { id: 'garder', when: 'regle', steps: [{ sfx: 'papier' }, { set: 't_curiste' }, 'o:curiste.leonie_oui', { note: 'serviettes' }, { talk: 'curiste' }] },
      { id: 'contraire1', flip: true, when: 'regle', steps: [{ sfx: 'papier' }, 'o:curiste.morte_non', { note: 'vivante' }] },
      { id: 'contraire2', flip: true, when: 'regle', steps: [{ sfx: 'papier' }, 'o:curiste.sans_serviettes', ...auPlacard()] },
      { id: 'telle', quiet: true, when: '!regle', steps: ['o:curiste.laquelle'] },
    ],
  },
  r_eau: phrase('curiste', 'curiste', ['o:curiste.eau_non'], ['o:curiste.eau_tel']),
  cafard: {
    with: 'cafard', choices: [
      { id: 'retourner', flip: true, when: 'regle', steps: ['c:cafard.retourner'] },
      { id: 'ou', steps: ['c:cafard.ou'] },
      { id: 'seuls', steps: ['c:cafard.seuls', 'o:cafard.seuls2'] },
    ],
  },
  guichet: {
    with: 'guichetier', choices: [
      { id: 'non', when: '!inscrit', steps: ['o:guichet.non', { sfx: 'tampon' }, 'n:guichet.tamponne', 'g:guichet.tous', { set: 'inscrit' }, { note: 'inscrit' }, 'g:guichet.trois_heures'] },
      { id: 'oui', when: '!inscrit', lie: 'oui', steps: [...bluff('o:guichet.oui'), 'g:guichet.nulle_part'] },
      { id: 'agent', when: '!inscrit', steps: ['o:guichet.agent', 'g:guichet.agent2'] },
      { id: 'leonie', when: 'inscrit', steps: ['g:guichet.leonie'] },
      { id: 'reglement', when: 'inscrit', steps: ['g:guichet.reglement', 'o:guichet.lequel', 'g:guichet.lequel2'] },
    ],
  },
  porte: {
    with: 'guichetier', choices: [
      { id: 'neuf', when: 'horloge', steps: ['o:porte.neuf', 'r:porte.neuf2', ...auPlacard()] },
      { id: 'montre', steps: ['o:porte.montre', 'r:porte.montre2'] },
      { id: 'sais_pas', steps: ['o:porte.sais_pas', 'r:porte.sais_pas2'] },
      {
        id: 'trois', when: 'horloge & su_heure', steps: [
          'o:porte.trois', 'r:porte.trois2', { go: 'scene' }, 'k:scene.ouverture', { sfx: 'bravo2' }, 'k:scene.favori', 'n:scene.manchette', 'b:scene.volcan', { sfx: 'bravo3' }, 'p:scene.genie', 'k:scene.treize', { walk: [1120, 1335] }, 'n:scene.tapote', { note: 'public' }, { talk: 'manche1' },
        ],
      },
    ],
  },
  manche1: {
    with: 'craque_scene', stay: true, choices: [
      { id: 'jamais', steps: ['o:manche.jamais', { sfx: 'bravo4' }, 'n:manche.tonnerre', 'k:manche.matiere'] },
      { id: 'bus', steps: ['o:manche.bus', { sfx: 'siffle' }, 'p:manche.vraisemblable', 'o:manche.bus2'] },
      souvenir('mer', 3), souvenir('echo', 2), souvenir('valise', 3),
      {
        id: 'mardi', steps: [
          'o:manche.mardi', { sfx: 'bravo4' }, 'n:manche.eventee', 'p:manche.signe', 'o:manche.sabot', { sfx: 'bravo5' }, 'n:manche.debout', 'k:manche.nul', 'o:manche.rouge', { set: 'manche1' }, { note: 'manche1' }, { go: 'hall' }, 'g:manche.qualifie',
        ],
      },
    ],
  },
  leonie: {
    with: 'leonie', choices: [
      { id: 'animaux', steps: ['l:leonie.animaux', 'o:leonie.oreilles', 'l:leonie.oreilles2'] },
      { id: 'vous', steps: ['l:leonie.heureuse'] },
      {
        id: 'bain', when: '!client', lie: 'bain', steps: [si('boue', [{ lie: 'bain' }, 'o:bain.dit', 'n:bain.incontestable', 'l:bain.propre', { set: 'client' }], [...bluff('o:bain.bafouille', { lie: 'bain' }), 'l:bain.sale'])],
      },
      { id: 'nom', when: `client & !nommee & ${nom}`, steps: ['o:nom.dit', 'l:nom.connais', { sfx: 'serviette' }, 'l:nom.cygne', { set: 'nommee' }, { note: 'nommee' }] },
      { id: 'coupe', when: 'nommee', steps: ['o:coupe.dit', 'n:coupe.arrete', si('manche1', ['l:coupe.poids', { talk: 'r_coupe' }], ['l:coupe.micro', 'n:coupe.contraire', { note: 'micro' }])] },
    ],
  },
  r_coupe: {
    with: 'leonie', choices: [
      {
        id: 'contraire', flip: true, steps: [
          { talk: null }, { sfx: 'papier' }, 'o:vol.a_vous', 'l:vol.posez', { sfx: 'verre' }, 'n:vol.regarde', { sfx: 'rires' }, { lose: 'coupe' }, { set: 'vol' }, 'n:vol.cape', 'b:vol.a_moi', 'b:vol.rire', 'o:vol.ment', 'k:vol.reglement', 'n:vol.fin', { act: 'acte2' },
        ],
      },
      { id: 'telle', quiet: true, steps: ['o:coupe.telle', 'l:coupe.telle2'] },
    ],
  },
};
