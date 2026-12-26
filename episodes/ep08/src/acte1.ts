/**
 * Acte 1 : personne n'a rien perdu. Odilon fait la queue dans son propre Bureau, où un autre lui-même donne à chacun
 * ce qu'il voulait. Il faut rendre à chacun ce qu'il avait perdu, puis retrouver celui qui manque, tout au fond.
 */
import type { Choice, Dialogue, ItemSpec, SceneSpec, StartSpec, Step } from '@odilon/engine/core';
import { bluff, exit, index, panneaux, si, vary } from './outils.ts';

export const depart: StartSpec = {
  scene: 'pasperdus', items: [], lies: ['complet'],
  script: ['n:intro.manteau', 'n:intro.file', 'o:intro.riant', 'n:intro.trente', { note: 'file' }],
};

/** Ils sont quatre, chacun avec un cadeau qui n'est à personne. */
const VIDE = 'rendu_barnabe & rendu_rose & rendu_theodule & rendu_leonie';
/** Une fois son vrai objet rendu, chacun signe, rend son cadeau et rentre chez lui. */
const rendre = (qui: string, objet: string, ...lignes: Step[]): Step[] => [...lignes, { lose: objet }, { sfx: 'tampon' }, { set: `rendu_${qui}` }, `n:rendre.${qui}`, si(VIDE, ['n:rendre.vide', { note: 'vide' }])];
const personne = (qui: string, objet: string, lettre: string, rect: [number, number, number, number], stand: [number, number], ...lignes: Step[]) => ({
  id: qui, rect, stand, when: `!rendu_${qui}`,
  verbs: { look: [`o:${qui}.regard`], talk: [vary(qui, [`${lettre}:${qui}.bonjour`], [`${lettre}:${qui}.encore`]), { talk: qui }] },
  items: { [objet]: rendre(qui, objet, ...lignes), gros_numero: [`${lettre}:${qui}.numero`], numero: [`${lettre}:${qui}.numero`], _: [`${lettre}:${qui}.objet`] },
});

export const scenes: Record<string, SceneSpec> = {
  pasperdus: {
    music: 'bureau', walk: [260, 1190, 2440, 1400], depth: [0.74, 0.88], enter: { start: [980, 1390], guichets: [1280, 1230] },
    actors: {
      roupillon: { rig: 'roupillon', at: [380, 1135], scale: 0.8, head: 1180, shadow: 150 },
      barnabe_amiral: { rig: 'barnabe_amiral', at: [1580, 1255], scale: 0.78, head: 900, when: '!rendu_barnabe' }, rose_mer: { rig: 'rose_mer', at: [1880, 1300], scale: 0.82, head: 860, when: '!rendu_rose' },
      tampon: { rig: 'tampon4', at: [660, 1330], scale: 0.5, head: 1050, shadow: 230 },
    },
    props: [{ image: 'pas_hall', shake: '!eteint' }, { image: 'tableau_eteint', when: 'eteint' }],
    labels: [
      { key: 'panneau.numero', at: [1160, 268], size: 40, width: 200, color: '#d9cba6' }, { key: 'panneau.sept', at: [1395, 340], size: 185, color: '#f2bd45', when: '!huit' }, { key: 'panneau.huit', at: [1395, 340], size: 185, color: '#f2bd45', when: 'huit & !eteint' },
      { key: 'panneau.personnel', at: [2385, 400], size: 34, width: 250, color: '#8d3340' }, { key: 'panneau.guichets', at: [1280, 640], size: 34, width: 190, color: '#8d3340' },
    ],
    hotspots: [
      {
        id: 'personnel', rect: [2250, 430, 270, 660], stand: [2360, 1220], verbs: { look: ['o:personnel.regard'], use: [si('refuse', ['n:personnel.encore'], ['n:personnel.refus', 'o:personnel.pas_moi', { set: 'refuse' }, { note: 'refuse' }])] },
        items: { gros_numero: ['n:personnel.numero'], numero: ['n:personnel.numero'], _: ['o:porte.objet'] },
      },
      { id: 'presences', rect: [2070, 840, 170, 250], stand: [2150, 1230], verbs: { look: ['o:presences.regard', 'n:presences.violet', { note: 'violet' }], use: ['o:presences.signer', 'n:presences.pleine'] }, items: { _: ['o:presences.objet'] } },
      {
        id: 'distributeur', rect: [870, 750, 150, 340], stand: [950, 1210], verbs: { look: ['o:distributeur.regard'], use: [si('num', ['o:distributeur.deja'], [si('refuse', ['n:distributeur.ticket', { sfx: 'papier' }, { give: 'gros_numero' }, { set: 'num' }, 'o:distributeur.numero', { note: 'numero' }], ['o:distributeur.agent'])])] },
        items: { gros_numero: ['n:distributeur.rendre'], _: ['o:distributeur.objet'] },
      },
      {
        id: 'tableau', rect: [960, 170, 640, 320], stand: [1280, 1230], verbs: { look: [si('eteint', ['o:tableau.eteint'], [si('huit', ['o:tableau.huit'], ['o:tableau.sept'])])], use: [si('eteint', ['o:tableau.eteint'], [si('devise', [{ talk: 'annonce' }], ['o:tableau.annoncer'])])] },
        items: { _: ['o:tableau.objet'] },
      },
      {
        id: 'roupillon', rect: [160, 290, 440, 850], stand: [560, 1240], verbs: { look: [si('huit', ['o:roupillon.regard2'], ['o:roupillon.regard'])], talk: [{ sfx: 'ronfle' }, si('huit', ['u:roupillon.bien'], ['u:roupillon.endroit', { note: 'endroit' }])] },
        items: {
          gros_numero: [{ sfx: 'papier' }, 'o:roupillon.proposer', 'u:roupillon.combien', { lose: 'gros_numero' }, { give: 'numero' }, { set: 'huit' }, 'n:roupillon.dort', { sfx: 'tableau' }, 'n:tableau.appelle', { note: 'huit' }],
          _: ['u:roupillon.objet'],
        },
      },
      { id: 'tampon', rect: [470, 860, 380, 480], stand: [980, 1390], verbs: { look: ['o:tampon.regard'], talk: [si('parle_tampon', [vary('tampon', ['w:tampon.dimanche'], ['w:tampon.six'], ['w:tampon.temps'])], ['w:tampon.numero', 'o:tampon.reclamer', 'w:tampon.sans_objet', { set: 'parle_tampon' }, { note: 'tampon' }])] }, items: { gros_numero: ['w:tampon.apres'], _: ['w:tampon.objet'] } },
      personne('barnabe', 'sifflet', 'b', [1400, 560, 350, 690], [1170, 1360], 'n:barnabe.siffle', { sfx: 'sifflet' }, 'n:barnabe.arretent', 'b:barnabe.serrait'),
      personne('rose', 'bonnet', 'r', [1760, 620, 290, 680], [2200, 1390], 'n:rose.tend', 'r:rose.maille', 'r:rose.calme'),
      { id: 'pas', rect: [1000, 1190, 480, 190], stand: [960, 1390], verbs: { look: [si('eteint', ['o:pas.arretes'], ['o:pas.regard'])], talk: ['o:pas.parler', 'n:pas.poliment'] }, items: { _: ['n:pas.objet'] } },
      exit('arche', [1110, 570, 340, 520], [1280, 1200], [{ go: 'guichets' }], 'o:arche.regard', 'o:porte.objet'),
    ],
  },

  guichets: {
    music: 'bureau', walk: [240, 1190, 2380, 1400], depth: [0.76, 0.88], enter: { pasperdus: [860, 1390], rayonnages: [1880, 1240] },
    actors: {
      menteur_guichet: { rig: 'menteur_guichet', at: [1210, 1126], scale: 0.95, head: 640, shadow: 0, when: '!rideau' }, theodule_diplome: { rig: 'theodule_diplome', at: [480, 1370], scale: 0.86, head: 1000, when: '!rendu_theodule' },
      leonie_reine: { rig: 'leonie_reine', at: [2220, 1380], scale: 0.86, head: 1080, mirror: true, when: '!rendu_leonie' }, pingouin: { rig: 'pingouin_tuba', at: [1800, 1395], scale: 1, head: 400, shadow: 90, when: '!rideau' },
    },
    props: [{ image: 'comptoir', z: 1131 }, { image: 'rideau', when: 'rideau', z: 1127 }],
    labels: [...panneaux.guichets, { key: 'panneau.reviens', at: [1240, 640], size: 46, width: 340, angle: -1, hand: true, when: 'rideau', z: 1128 }],
    hotspots: [
      exit('hall', [0, 1140, 230, 300], [300, 1370], [{ go: 'pasperdus' }], 'o:hall.regard', 'o:porte.objet'),
      {
        id: 'guichetier', rect: [990, 380, 430, 430], stand: [1000, 1230], when: '!rideau', verbs: { look: ['o:guichetier.regard', 'n:guichetier.manchettes'], talk: [si('servi', ['m:guichet.toujours', { talk: 'guichet' }], ['m:guichet.numero'])] },
        items: { gros_numero: ['m:guichet.gros_numero'], numero: [{ lose: 'numero' }, { set: 'servi' }, 'n:guichet.pingouin', 'm:guichet.suivant', 'n:guichet.imposteur', { talk: 'guichet' }], _: ['m:guichet.objet'] },
      },
      { id: 'rideau', rect: [885, 350, 710, 420], stand: [1100, 1230], when: 'rideau', verbs: { look: ['o:rideau.regard'], use: ['o:rideau.frapper', 'n:rideau.rien'] }, items: { _: ['o:rideau.objet'] } },
      { id: 'souches', rect: [810, 745, 150, 80], stand: [860, 1230], verbs: { look: [si('rideau', ['o:souches.regard2'], ['o:souches.regard', { set: 'intact' }, { note: 'intact' }])], use: [si('rideau', ['o:souches.pris'], ['m:souches.touche'])] }, items: { _: ['o:souches.objet'] } },
      {
        id: 'registre', rect: [1330, 770, 280, 90], stand: [1460, 1230], verbs: { look: [si('rideau', ['o:registre.colonne', 'n:registre.reve', 'o:registre.voulaient', { set: 'reve' }, { note: 'reve' }], ['o:registre.main'])] },
        items: { souches: ['o:registre.souches'], _: ['o:registre.objet'] },
      },
      personne('theodule', 'crayon', 't', [340, 540, 270, 830], [780, 1395], 'n:theodule.tend', 't:theodule.oreille', 't:theodule.vague'),
      personne('leonie', 'serviette', 'l', [2050, 440, 340, 940], [1960, 1395], 'n:leonie.tend', 'l:leonie.douze', 'l:leonie.lourde'),
      exit('couloir', [1770, 470, 260, 620], [1900, 1200], [si('rideau', [{ go: 'rayonnages' }], ['m:couloir.public'])], 'o:couloir.regard', 'o:porte.objet'),
    ],
  },

  rayonnages: {
    music: 'bureau', walk: [300, 1190, 1400, 1400], depth: [0.74, 0.88], enter: { guichets: [520, 1380], dernier: [1240, 1210] }, actors: { index }, props: [], labels: [],
    hotspots: [
      exit('retour', [0, 1140, 230, 300], [340, 1380], [{ go: 'guichets' }], 'o:retour.regard', 'o:porte.objet'),
      {
        id: 'index', rect: [1500, 130, 420, 1240], stand: [1190, 1390], verbs: { look: ['o:index.regard', 'n:index.tiroirs'], talk: [si('vu_index', [vary('index', ['i:index.voir'], ['i:index.encore'])], ['i:index.bonjour', 'i:index.classe', { set: 'vu_index' }, { note: 'index' }]), { talk: 'index' }] },
        items: { souches: ['i:index.souches'], sifflet: ['i:index.deja_classe'], bonnet: ['i:index.deja_classe'], crayon: ['i:index.deja_classe'], serviette: ['i:index.deja_classe'], _: ['i:index.objet'] },
      },
      { id: 'boites', rect: [20, 160, 900, 900], stand: [620, 1240], verbs: { look: ['o:boites.regard', vary('boites', ['n:boites.une'], ['n:boites.deux'], ['n:boites.trois'])], use: ['i:boites.toucher'] }, items: { _: ['i:boites.objet'] } },
      exit('fond', [1060, 240, 440, 760], [1280, 1200], [si('eteint', [{ go: 'dernier' }], ['i:fond.catalogue'])], 'o:fond.regard', 'o:porte.objet'),
    ],
  },

  dernier: {
    music: 'boite_zero', walk: [260, 1190, 2380, 1400], depth: [0.74, 0.88], enter: { rayonnages: [360, 1390] }, pipe: [1480, 860], labels: panneaux.dernier,
    actors: { menteur_assis: { rig: 'menteur_assis', at: [860, 1350], scale: 0.86, head: 800, shadow: 200, when: '!manche' }, quittance_lampe: { rig: 'quittance_lampe', at: [2120, 1390], scale: 0.9, head: 1190, mirror: true, when: 'arrivee' } },
    props: [{ image: 'boite' }],
    hotspots: [
      exit('revenir', [0, 1140, 230, 300], [300, 1380], [{ go: 'rayonnages' }], 'o:revenir.regard', 'o:porte.objet'),
      { id: 'boite', rect: [1290, 640, 400, 490], stand: [1600, 1300], verbs: { look: ['o:boite.regard', 'n:boite.lumiere'], talk: ['z:boite.qui', 'o:boite.qui_quoi', 'n:boite.attend'], use: ['z:boite.qui', 'm:boite.essaye'] }, items: { _: ['z:boite.qui', 'n:boite.objet'] } },
      {
        id: 'menteur', rect: [670, 660, 400, 690], stand: [470, 1395], when: '!manche', verbs: {
          look: ['o:assis.regard'],
          talk: [si('retrouve', ['m:assis.encore'], ['z:boite.qui', 'm:assis.facteur', 'n:assis.repond_pas', si('vote_nous', ['m:assis.nous'], [si('vote_convenables', ['m:assis.convenables'], ['m:assis.taire'])]), { set: 'retrouve' }]), { talk: 'manque' }],
        },
        items: { _: ['m:assis.objet'] },
      },
    ],
  },
};

/** Il se lève, il prend la manche. Quelqu'un arrive avec une lampe. */
const manche: Step[] = [
  { talk: null }, { set: 'manche' }, 'n:manche.prend', { note: 'manche' }, 'm:manche.chez_nous', { sfx: 'pas' }, 'n:manche.lampe', { set: 'arrivee' }, 'q:quittance.retard', 'n:manche.chaise', { act: 'acte2' },
];

/** Les tiroirs d'Index : à chaque objet sa façon d'être perdu. */
const TIROIRS = ['courant', 'amour', 'reflechissant', 'expres', 'fenetre'] as const;
const BONS = { sifflet: 'courant', bonnet: 'amour', crayon: 'reflechissant', serviette: 'expres' } as const;
const QUI = { sifflet: 'barnabe', bonnet: 'rose', crayon: 'theodule', serviette: 'leonie' } as const;
const tiroirs: Choice[] = (Object.keys(BONS) as (keyof typeof BONS)[]).flatMap((objet) => TIROIRS.map((t): Choice => ({
  id: `${objet}_${t}`, pick: [objet, t], when: `dit_${QUI[objet]} & !${objet}_trouve`,
  steps: t === BONS[objet] ? [{ sfx: 'tiroir' }, `i:trouve.${objet}`, { give: objet }, { set: `${objet}_trouve` }, { note: `trouve_${objet}` }] : [{ sfx: 'tiroir' }, `i:tiroir.${t}`],
})));
const parler = (qui: string, lettre: string, ...comment: Step[]): Dialogue => ({
  with: `${qui}`, choices: [
    { id: 'cadeau', steps: [`${lettre}:${qui}.cadeau`] },
    { id: 'comment', when: 'reve', steps: [...comment, { set: `dit_${qui}` }, { note: `dit_${qui}` }] },
  ],
});

export const dialogues: Record<string, Dialogue> = {
  guichet: {
    with: 'menteur_guichet', choices: [
      { id: 'vous', steps: ['m:guichet.r_vous'] },
      { id: 'imposteur', shut: true, steps: [] },
      { id: 'travaillez', steps: ['m:guichet.depuis', 'o:guichet.non', 'm:guichet.piece', 'm:guichet.devise', { set: 'devise' }, { lie: 'personne' }, { note: 'devise' }] },
      {
        id: 'recu', when: 'devise & intact', steps: [
          'n:guichet.regarde', 'm:guichet.reviens', { talk: null }, { sfx: 'rideau' }, { set: 'rideau' }, 'n:guichet.laisse', { give: 'souches' }, { note: 'rideau' },
        ],
      },
    ],
  },
  barnabe: parler('barnabe', 'b', 'b:barnabe.siffle_pas', 'b:barnabe.courant'),
  rose: parler('rose', 'r', 'r:rose.bonnet', 'r:rose.froid'),
  theodule: parler('theodule', 't', 't:theodule.crayon', 't:theodule.pense'),
  leonie: parler('leonie', 'l', 'l:leonie.serviette', 'l:leonie.jamais'),
  index: {
    with: 'index', grid: 'paires', choices: [
      ...tiroirs,
      { id: 'comment', steps: ['i:index.comment'] },
      { id: 'jete', steps: ['i:index.jete'] },
      { id: 'vous', steps: ['i:index.vide', 'n:index.vide2'] },
    ],
  },
  annonce: {
    with: 'tableau', choices: [
      {
        id: 'personne', lie: 'personne', steps: [si(VIDE, [
          { talk: null }, 'o:annonce.dit', { sfx: 'eteint' }, { set: 'eteint' }, 'n:annonce.eteint', 'n:annonce.silence', { sfx: 'toctoc' }, 'n:annonce.frappe', { note: 'frappe' },
        ], bluff('o:annonce.bafouille', 'n:annonce.clignote'))],
      },
    ],
  },
  manque: {
    with: 'menteur_assis', choices: [
      { id: 'quelquun', steps: ['m:manque.quelquun', ...manche] },
      { id: 'complet', lie: 'complet', steps: bluff('o:manque.bafouille', 'm:manque.flotte') },
      { id: 'bon', steps: ['m:manque.bon', ...manche] },
    ],
  },
};

const regard = (...ids: string[]) => Object.fromEntries(ids.map((i) => [i, { look: [`o:objet.${i}_regard`] } as ItemSpec]));
export const items: Record<string, ItemSpec> = regard('gros_numero', 'numero', 'souches', 'sifflet', 'bonnet', 'crayon', 'serviette');
export const combos: Record<string, Step[]> = Object.fromEntries(['gros_numero', 'numero', 'souches', 'sifflet', 'bonnet', 'crayon', 'serviette'].map((i) => [`${i}+_`, [i === 'souches' ? 'o:combo.souches' : 'o:combo.objets']]));
