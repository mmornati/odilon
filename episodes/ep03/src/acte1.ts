/**
 * Acte 1 : la lune qui se tait. Débarquer sans bruit, gagner une ardoise, puis laisser le bocal parler à la place d'Odilon.
 * Deux fils se croisent : se faire attendre par Philomène, et délivrer Placide de son hoquet pour écouter la nuit.
 */
import type { Dialogue, ItemSpec, SceneSpec, StartSpec, Step } from '@odilon/engine/core';
import { airRendu, bluff, essais, exit, phrase, si, vary } from './outils.ts';

const vol: Step[] = [
  'n:ut.ouvre', { sfx: 'echo' }, 'e:ut.voix', 'n:ut.ardoise', { set: 'crie' }, { sfx: 'cri' }, 'v:ut.cri', { dark: true }, { sfx: 'cri' }, 'n:ut.vol', 'l:ut.prix', { dark: false }, { act: 'acte2' },
];
const dedans: Step[] = ['p:ut.question', { talk: 'dedans' }];
const nuit: Step[] = [si('volets', [{ dark: true }, 'n:nuit.attend', { dark: false }, { go: 'belvedere_nuit' }], ['o:cle.heure'])];

export const depart: StartSpec = {
  scene: 'quai', items: ['bocal', 'sandwich', 'etiquettes', 'recu'],
  script: [
    { dark: true }, 'n:intro.mer', 'o:intro.plage', { sfx: 'echo' }, 'e:intro.plage2', 'o:intro.moment', { sfx: 'dong' }, 'n:intro.quai', { dark: false }, 'l:intro.choc', 'o:intro.bonsoir', { sfx: 'hoquet' }, 'l:intro.mots', 'o:intro.pasmoi', 'l:intro.toujours',
    { sfx: 'pneumatique' }, 'q:intro.mission', { note: 'mission' },
  ],
};

export const scenes: Record<string, SceneSpec> = {
  quai: {
    music: 'silence', walk: [700, 1170, 2460, 1405], depth: [0.6, 0.74], enter: { start: [980, 1330], place: [2200, 1190] },
    actors: { placide: { rig: 'placide', at: [1880, 1340], scale: 0.7, head: 440, when: '!semelles' } },
    props: [{ image: 'baignoire' }],
    labels: [
      { key: 'panneau.semelles', at: [1102, 720], size: 60, width: 400, angle: -1 }, { key: 'panneau.semelles2', at: [1102, 793], size: 38, width: 390, angle: -1, color: '#a8322f' },
      { key: 'panneau.tronc', at: [1500, 1057], size: 26, width: 116, angle: -1 },
    ],
    hotspots: [
      { id: 'plafond', rect: [0, 40, 1080, 500], stand: [900, 1200], verbs: { look: ['o:plafond.regard'] }, items: { _: ['o:plafond.objet'] } },
      { id: 'terre', rect: [1180, 270, 300, 300], stand: [1300, 1200], verbs: { look: ['o:terre.regard'] }, items: { _: ['o:plafond.objet'] } },
      { id: 'mer', rect: [20, 985, 560, 100], stand: [760, 1200], verbs: { look: ['o:mer.regard'] }, items: { _: ['o:mer.objet'] } },
      { id: 'baignoire', rect: [50, 1095, 540, 210], stand: [760, 1260], verbs: { look: ['o:baignoire.regard'], use: ['o:baignoire.non'] }, items: { etiquettes: ['o:baignoire.etiquette'], _: ['o:mer.objet'] } },
      { id: 'panneau', rect: [880, 640, 445, 215], stand: [1120, 1300], verbs: { look: ['o:panneau.regard', { note: 'semelles' }] }, items: { _: ['o:panneau.objet'] } },
      { id: 'tronc', rect: [1405, 910, 195, 285], stand: [1300, 1300], verbs: { look: ['o:tronc.regard'] }, items: { recu: ['l:tronc.recu'], _: ['o:tronc.objet'] } },
      {
        id: 'echelle', rect: [2130, 510, 180, 600], stand: [2220, 1185],
        verbs: { look: ['o:echelle.regard'], use: [si('semelles', [{ go: 'place' }], [{ sfx: 'girouette' }, 'n:echelle.grince', vary('grince', ['l:echelle.amende'], ['l:echelle.amende2'], ['l:echelle.amende3'])])] },
        items: { _: ['o:sortie.objet'] },
      },
      {
        id: 'placide', rect: [1700, 900, 360, 440], stand: [1470, 1370], when: '!semelles',
        verbs: { look: ['o:placide.regard'], talk: [vary('placide', ['o:placide.bonjour', 'l:placide.sous'], ['o:placide.combien', { sfx: 'hoquet' }, 'l:placide.sous2'], ['l:placide.semelles'])] },
        items: { sandwich: ['l:placide.sandwich'], pain: ['l:placide.pain'], bocal: ['l:placide.bocal'], etiquettes: ['l:placide.etiquettes'], recu: ['l:placide.recu'], _: ['l:placide.objet'] },
      },
    ],
  },

  place: {
    music: 'silence', walk: [180, 1140, 2440, 1405], depth: [0.56, 0.72], enter: { quai: [900, 1250], belvedere: [960, 1250], belvedere_nuit: [960, 1250], conservatoire: [2200, 1180] },
    actors: {
      mirette: { rig: 'mirette', at: [580, 1385], scale: 0.7, head: 470 },
      placide: { rig: 'placide', at: [1420, 1370], scale: 0.7, head: 440, when: 'inspecteur' },
    },
    props: [{ image: 'housse', when: '!inspecteur' }, { image: 'cordon', when: '!inspecteur' }, { image: 'boites' }],
    labels: [
      { key: 'panneau.quai', at: [764, 740], size: 40, width: 150 }, { key: 'panneau.belvedere', at: [786, 840], size: 36, width: 168 },
      { key: 'panneau.amendes', at: [986, 682], size: 34, width: 146, angle: -1, color: '#f6ecd2' },
      { key: 'panneau.registre', at: [1762, 626], size: 44, width: 300, angle: -1 },
      { key: 'panneau.personne', at: [2190, 870], size: 34, width: 200, angle: -2, hand: true, color: '#f4f0e2' },
    ],
    hotspots: [
      { id: 'plafond', rect: [200, 60, 1840, 370], stand: [1200, 1200], verbs: { look: [vary('plafond', ['o:plafond.regard'], ['o:plafond.regard2'])] }, items: { _: ['o:plafond.objet'] } },
      exit('vers_quai', [655, 695, 225, 90], [800, 1180], 'quai', 'o:sortie.quai'),
      {
        id: 'vers_belvedere', rect: [680, 797, 230, 88], stand: [830, 1180],
        verbs: { look: ['o:sortie.belvedere'], use: [{ go: 'belvedere' }] }, items: { cle: nuit, _: ['o:sortie.objet'] },
      },
      {
        id: 'compteur', rect: [895, 640, 185, 230], stand: [1040, 1200],
        verbs: { look: ['o:compteur.regard', si('inspecteur', [{ sfx: 'hoquet' }, 'n:compteur.barre', 'o:compteur.compris', { set: 'compteur' }, { note: 'compteur' }], ['o:compteur.parle'])] },
        items: { _: ['o:compteur.objet'] },
      },
      { id: 'cloche', rect: [1140, 560, 260, 280], stand: [1270, 1180], verbs: { look: ['o:cloche.regard'], use: ['o:cloche.non'] }, items: { _: ['o:cloche.objet'] } },
      { id: 'cordon', rect: [1570, 760, 960, 370], stand: [1500, 1200], when: '!inspecteur', verbs: { look: ['o:cordon.regard', { note: 'cordon' }], use: ['o:cordon.non'] }, items: { _: ['o:cordon.objet'] } },
      {
        id: 'registre', rect: [1590, 550, 345, 540], stand: [1560, 1190], when: 'inspecteur',
        verbs: {
          look: ['o:registre.regard', 'o:registre.ligne', { set: 'registre' }, { note: 'registre' }],
          use: [si('registre', ['o:registre.pencher', 'n:registre.trace', 'o:registre.conservatoire', { set: 'proprio' }, { note: 'proprio' }], ['o:registre.dabord'])],
        },
        items: { etiquettes: ['o:registre.etiquette'], ardoise: ['o:registre.ardoise'], _: ['o:registre.objet'] },
      },
      { id: 'volets', rect: [2235, 480, 320, 290], stand: [2140, 1180], when: 'inspecteur', verbs: { look: ['o:volets.regard', { set: 'volets' }, { note: 'volets' }] }, items: { _: ['o:porte.objet'] } },
      { id: 'attente', rect: [2055, 780, 262, 180], stand: [2080, 1190], when: 'inspecteur', verbs: { look: ['o:attente.regard', { set: 'porte' }, { note: 'porte' }] }, items: { ardoise: ['o:attente.ardoise'], _: ['o:porte.objet'] } },
      {
        id: 'porte', rect: [2320, 790, 165, 230], stand: [2380, 1160], when: 'inspecteur',
        verbs: {
          look: ['o:porte.regard'],
          use: [si('attendu', [{ go: 'conservatoire' }], [{ anim: 'frappe', actor: 'odilon' }, { sfx: 'pouf' }, 'o:porte.frappe'])],
        },
        items: {
          ardoise: [si('attendu', ['o:porte.attend'], [si('proprio', [si('porte', ['o:porte.glisse', { sfx: 'craie' }, { talk: 'mot' }], ['o:porte.lire'])], ['o:porte.pourquoi'])])],
          bocal: ['o:porte.bocal'], _: ['o:porte.objet'],
        },
      },
      { id: 'boites', rect: [160, 1190, 270, 160], stand: [820, 1390], verbs: { look: ['o:boites.regard', 'o:boites.vide', { set: 'boites' }, { note: 'boites' }] }, items: { _: ['m:boites.non'] } },
      {
        id: 'mirette', rect: [440, 960, 280, 420], stand: [880, 1390],
        verbs: { look: ['o:mirette.regard'], talk: [vary('mirette', ['m:mirette.salut'], ['m:mirette.salut2']), { talk: 'mirette' }] },
        items: { bocal: [si('jour', ['m:mirette.encore'], ['m:mirette.bocal', { talk: 'echo_mirette' }])], ardoise: ['m:mirette.ardoise'], etiquettes: ['m:mirette.etiquettes'], cle: ['m:mirette.cle'], _: ['m:mirette.objet'] },
      },
      {
        id: 'placide2', rect: [1250, 930, 340, 440], stand: [1120, 1390], when: 'inspecteur',
        verbs: { look: [si('gueri', ['o:placide2.gueri'], ['o:placide.regard'])], talk: [si('gueri', ['l:placide2.calme'], [{ sfx: 'hoquet' }, 'l:placide2.salut']), { talk: 'placide2' }] },
        items: { bocal: [si('compteur & !gueri', [{ talk: 'echo_place' }], ['l:placide2.bocal'])], ardoise: ['l:placide2.ardoise'], cle: ['l:placide2.cle'], etiquettes: ['l:placide.etiquettes'], recu: ['l:placide.recu'], _: ['l:placide.objet'] },
      },
    ],
  },

  belvedere: {
    music: 'belvedere', walk: [760, 1140, 2280, 1400], depth: [0.6, 0.74], enter: { place: [1180, 1260] },
    actors: { placide: { rig: 'placide', at: [1760, 1350], scale: 0.7, head: 440, when: '!inspecteur' } }, props: [],
    labels: [{ key: 'panneau.place', at: [1240, 950], size: 36, width: 164 }],
    hotspots: [
      { id: 'enface', rect: [160, 60, 2300, 560], stand: [1300, 1180], verbs: { look: ['o:enface.regard', { note: 'enface' }] }, items: { bocal: [{ talk: 'echo_belvedere' }], _: ['o:plafond.objet'] } },
      { id: 'terre', rect: [70, 750, 520, 520], stand: [800, 1250], verbs: { look: ['o:terre.regard2'] }, items: { _: ['o:plafond.objet'] } },
      { id: 'cornet', rect: [2030, 440, 470, 720], stand: [1980, 1200], verbs: { look: ['o:cornet.regard'], use: ['o:cornet.jour'] }, items: { cle: nuit, _: ['o:cornet.objet'] } },
      exit('retour', [1115, 895, 235, 110], [1220, 1190], 'place', 'o:sortie.place'),
      {
        id: 'placide3', rect: [1590, 910, 340, 440], stand: [1440, 1380], when: '!inspecteur',
        verbs: { look: ['o:placide3.regard'], talk: [si('has:ardoise', [{ sfx: 'craie' }, vary('placide3', ['l:placide3.ecrit'], ['l:placide3.ecrit2']), { talk: 'placide3' }], ['o:placide3.bonsoir', 'l:placide3.tarif'])] },
        items: { bocal: [{ talk: 'echo_belvedere' }], ardoise: ['l:placide3.ecrit', { talk: 'placide3' }], _: ['l:placide.objet'] },
      },
    ],
  },

  belvedere_nuit: {
    art: 'belvedere', music: 'belvedere', night: '', walk: [760, 1140, 2280, 1400], depth: [0.6, 0.74], enter: { place: [1180, 1260] }, actors: {},
    props: [{ image: 'air', when: '!air', top: true }], labels: [{ key: 'panneau.place', at: [1240, 950], size: 36, width: 164 }],
    hotspots: [
      { id: 'enface_nuit', rect: [160, 60, 2300, 560], stand: [1300, 1180], verbs: { look: ['o:nuit.enface'] }, items: { _: ['o:plafond.objet'] } },
      {
        id: 'air', rect: [1560, 790, 640, 300], stand: [1600, 1250],
        verbs: { look: [si('air', ['o:nuit.fini'], ['o:nuit.ecouter', { note: 'air' }])], take: [si('air', ['o:nuit.fini'], ['o:nuit.prendre'])] },
        items: {
          bocal: ['o:nuit.bocal', { sfx: 'verre' }, 'n:nuit.garde', { lose: 'bocal' }, { give: 'bocal_air' }, { set: 'air' }, 'o:nuit.trous', { note: 'trous' }],
          bocal_air: ['o:nuit.fini'], _: ['o:nuit.objet'],
        },
      },
      exit('retour_nuit', [1115, 895, 235, 110], [1220, 1190], 'place', 'o:sortie.place'),
    ],
  },

  conservatoire: {
    music: 'silence', walk: [520, 1190, 1580, 1405], depth: [0.62, 0.74], enter: { place: [640, 1230] },
    actors: {
      philomene: { rig: 'philomene', at: [1960, 1385], scale: 0.68, head: 800, mirror: true, when: '!crie' },
      philomene_crie: { rig: 'philomene_crie', at: [1960, 1385], scale: 0.68, head: 800, mirror: true, when: 'crie' },
    },
    props: [{ image: 'theiere' }], labels: [],
    hotspots: [
      { id: 'fenetre', rect: [1010, 60, 560, 740], stand: [1280, 1200], verbs: { look: ['o:fenetre.regard'], use: ['p:fenetre.non'] }, items: { _: ['o:fenetre.objet'] } },
      { id: 'piano', rect: [1780, 500, 770, 420], stand: [1560, 1210], verbs: { look: ['o:piano.regard'], use: [{ sfx: 'pouf' }, 'o:piano.jouer'] }, items: { _: ['o:piano.objet'] } },
      { id: 'chat', rect: [1970, 370, 450, 145], stand: [1560, 1210], verbs: { look: ['o:chat.regard'], use: ['o:chat.caresser'] }, items: { _: ['o:chat.objet'] } },
      exit('sortie_conservatoire', [480, 690, 255, 430], [620, 1200], 'place', 'o:sortie.place'),
      {
        id: 'pile', rect: [70, 720, 370, 380], stand: [560, 1330],
        verbs: {
          look: ['o:pile.regard', 'o:pile.creux', { set: 'pile' }, { note: 'pile' }],
          take: [si('clotilde | has:ardoise_creuse', ['o:pile.assez'], [si('pile', ['o:pile.prendre', { give: 'ardoise_creuse' }], ['o:pile.pourquoi'])])],
        },
        items: { ardoise: ['o:pile.ardoise'], _: ['o:pile.objet'] },
      },
      {
        id: 'theiere', rect: [1030, 910, 360, 180], stand: [960, 1250],
        verbs: { look: ['o:theiere.regard'], take: ['p:theiere.non'] },
        items: {
          ardoise_creuse: ['o:theiere.vapeur', { sfx: 'bouilloire' }, 'n:theiere.lettres', { lose: 'ardoise_creuse' }, { set: 'clotilde' }, 'o:theiere.clotilde', { note: 'clotilde' }],
          ardoise: ['o:theiere.ardoise'], bocal: ['o:theiere.bocal'], bocal_air: ['o:theiere.bocal'], _: ['o:theiere.objet'],
        },
      },
      {
        id: 'philomene', rect: [1690, 650, 480, 730], stand: [1430, 1390],
        verbs: { look: ['o:philomene.regard'], talk: [{ sfx: 'craie' }, vary('philomene', ['p:philomene.salut'], ['p:philomene.salut2'], ['p:philomene.salut3']), { talk: 'philomene' }] },
        items: {
          bocal: ['p:philomene.bocal'], bocal_air: [si('clotilde', dedans, ['p:philomene.bocal'])], recu: ['p:philomene.recu'], ardoise: ['p:philomene.ardoise'],
          ardoise_creuse: ['p:philomene.creuse'], etiquettes: ['p:philomene.etiquettes'], _: ['p:philomene.objet'],
        },
      },
    ],
  },
};

export const items: Record<string, ItemSpec> = {
  bocal: {
    look: ['o:bocal.regard', { sfx: 'echo' }, 'e:bocal.fermer'],
    use: [
      si('in:belvedere', [{ talk: 'echo_belvedere' }], [
        si('in:place & !jour', ['m:mirette.bocal', { talk: 'echo_mirette' }], [
          si('in:place & compteur & !gueri', [{ talk: 'echo_place' }], [si('in:tintamarre', [{ talk: 'echo_tintamarre' }], [si('in:clotilde', [{ talk: 'echo_clotilde' }], [{ talk: 'echo_ici' }])])]),
        ]),
      ]),
    ],
  },
  bocal_air: { look: ['o:bocal_air.regard'], use: [si('in:solo', airRendu, ['o:bocal_air.garder'])] },
  sandwich: { look: ['o:sandwich.regard', { note: 'mou' }], use: ['o:sandwich.defaire', { sfx: 'papier' }, { lose: 'sandwich' }, { give: 'pain' }, 'o:sandwich.pain'] },
  pain: { look: ['o:pain.regard'], use: ['o:pain.manger'] },
  etiquettes: { look: ['o:etiquettes.regard'], use: ['o:etiquettes.usage'] },
  recu: { look: ['o:recu.regard', { set: 'recu_lu' }, { note: 'recu' }], use: ['o:recu.signer'] },
  ardoise: { look: ['o:ardoise.regard'], use: [{ sfx: 'craie' }, 'o:ardoise.usage'] },
  ardoise_creuse: { look: ['o:creuse.regard', { note: 'creux' }], use: ['o:creuse.frotter'] },
  cle: { look: ['o:cle.regard'], use: nuit },
};

export const combos: Record<string, Step[]> = {
  'etiquettes+pain': [si('in:quai', ['o:combo.semelles', { sfx: 'papier' }, 'n:combo.ficelle', { lose: 'pain' }, { set: 'semelles' }, { sfx: 'pouf' }, 'l:combo.placide', 'l:combo.monte', { note: 'montee' }], ['o:combo.pain_deja'])],
  'etiquettes+sandwich': ['o:combo.sandwich'],
  'bocal+etiquettes': ['o:combo.bocal_etiquette'],
  'ardoise+bocal': ['o:combo.ardoise_bocal'],
  'ardoise+ardoise_creuse': ['o:combo.ardoises'],
  'bocal+_': ['o:combo.bocal'], 'bocal_air+_': ['o:combo.bocal'], 'sandwich+_': ['o:combo.pain'], 'pain+_': ['o:combo.pain'], 'etiquettes+_': ['o:combo.etiquettes'], 'recu+_': ['o:combo.papier'],
  'ardoise+_': ['o:combo.ardoise'], 'ardoise_creuse+_': ['o:combo.ardoise'], 'cle+_': ['o:combo.cle'],
};

export const dialogues: Record<string, Dialogue> = {
  echo_ici: { with: 'sacoche', grid: 'echo', choices: essais('echo_ici') },
  echo_mirette: {
    with: 'mirette', grid: 'echo',
    choices: phrase('echo_mirette', 'jour', ...[0, 1].map((): Step[] => [
      'm:jour.repond', 'o:jour.repete', 'm:jour.jamais', { set: 'jour' }, { give: 'ardoise' }, 'm:jour.ardoise', { note: 'ardoise' }, { talk: null },
    ]) as [Step[], Step[]], '!jour'),
  },
  echo_belvedere: {
    with: 'placide', grid: 'echo',
    choices: [
      ...phrase('echo_belvedere', 'pas', ['l:inspecteur.spectre', 'o:inspecteur.spectre2'], [
        'l:inspecteur.enface', { sfx: 'hoquet' }, 'l:inspecteur.entrez', 'o:inspecteur.contraire', 'l:inspecteur.fin', 'o:inspecteur.probleme', { set: 'inspecteur' }, { note: 'inspecteur' }, { talk: null },
      ], 'attente & !inspecteur'),
      ...essais('echo_belvedere'),
      { id: 'suis', lie: 'inspecteur', when: 'attente & !inspecteur', steps: bluff('o:inspecteur.faux') },
    ],
  },
  echo_place: {
    with: 'placide', grid: 'echo',
    choices: [
      ...phrase('echo_place', 'vous', ['l:hoquet.moi', 'o:hoquet.general'], [
        'n:hoquet.place', 'l:hoquet.parti', 'o:hoquet.effet', 'l:hoquet.calme', 'l:hoquet.cle', { set: 'gueri' }, { give: 'cle' }, { note: 'hoquet' }, { talk: null },
      ], '!gueri'),
      ...essais('echo_place'),
    ],
  },
  mirette: {
    with: 'mirette',
    choices: [
      { id: 'metier', steps: ['o:mirette.q_metier', 'm:mirette.r_metier'] },
      { id: 'vide', when: 'boites & !jour', steps: ['o:mirette.q_vide', 'm:mirette.r_vide'] },
      { id: 'ardoise', when: '!jour', steps: ['o:mirette.q_ardoise', 'm:mirette.r_ardoise', { note: 'echange' }] },
      { id: 'avions', steps: ['o:mirette.q_avions', 'm:mirette.r_avions'] },
      { id: 'contreut', when: 'proprio', steps: ['o:mirette.q_contreut', 'm:mirette.r_contreut'] },
      { id: 'nuit', when: 'volets', steps: ['o:mirette.q_nuit', 'm:mirette.r_nuit'] },
      { id: 'hic', when: 'gueri', steps: ['o:mirette.q_hic', 'm:mirette.r_hic'] },
    ],
  },
  placide3: {
    with: 'placide',
    choices: [
      { id: 'faire', steps: ['o:placide3.q_faire', 'l:placide3.r_faire', 'l:placide3.r_faire2', { set: 'attente' }, { note: 'attente' }] },
      { id: 'discours', when: 'attente', steps: ['o:placide3.q_discours', 'l:placide3.r_discours', { sfx: 'hoquet' }, 'l:placide3.r_discours2'] },
      { id: 'cordon', steps: ['o:placide3.q_cordon', 'l:placide3.r_cordon'] },
      { id: 'comment', when: 'attente', steps: ['o:placide3.q_comment', 'l:placide3.r_comment', { note: 'annonce' }] },
    ],
  },
  placide2: {
    with: 'placide',
    choices: [
      { id: 'inspection', steps: ['o:placide2.q_inspection', 'l:placide2.r_inspection'] },
      { id: 'hoquet', when: 'compteur & !gueri', steps: ['o:placide2.q_hoquet', { sfx: 'hoquet' }, 'l:placide2.r_hoquet', { note: 'promesse' }] },
      { id: 'contreut', when: 'proprio', steps: ['o:placide2.q_contreut', 'l:placide2.r_contreut'] },
      { id: 'nuit', when: 'volets & !gueri', steps: ['o:placide2.q_nuit', 'l:placide2.r_nuit'] },
      { id: 'boite', when: 'gueri', steps: ['o:placide2.q_boite', 'l:placide2.r_boite'] },
    ],
  },
  mot: {
    with: 'philomene',
    choices: [
      { id: 'attendu', lie: 'attendu', steps: [{ mood: 'mensonge' }, 'o:mot.faux', { mood: 'poli' }, 'n:mot.rien', { lie: 'attendu' }] },
      { id: 'perdu', steps: ['o:mot.perdu', { sfx: 'craie' }, 'n:mot.perdu2'] },
      { id: 'bureau', steps: ['o:mot.bureau', { sfx: 'craie' }, 'n:mot.bureau2'] },
      {
        id: 'instant',
        steps: [
          'o:mot.instant', 'n:mot.silence', { set: 'attendu' }, { sfx: 'porte' }, { go: 'conservatoire' }, 'n:salon.entree', { sfx: 'craie' }, 'p:salon.attendre', 'o:salon.merci', 'p:salon.perdu', 'o:salon.echo', 'p:salon.enface',
          'o:salon.quelquun', { sfx: 'craie' }, 'n:salon.casse', { note: 'salon' },
        ],
      },
    ],
  },
  philomene: {
    with: 'philomene',
    choices: [
      { id: 'clotilde', when: 'clotilde', steps: ['o:philomene.q_clotilde', { sfx: 'craie' }, 'n:philomene.casse', si('has:bocal_air', dedans, ['p:philomene.preuve', { note: 'preuve' }])] },
      { id: 'seule', steps: ['o:philomene.q_seule', 'p:philomene.r_seule', { note: 'unique' }] },
      { id: 'volets', when: 'volets', steps: ['o:philomene.q_volets', 'p:philomene.r_volets'] },
      { id: 'piano', steps: ['o:philomene.q_piano', 'p:philomene.r_piano'] },
      { id: 'pile', when: 'pile', steps: ['o:philomene.q_pile', 'p:philomene.r_pile'] },
    ],
  },
  dedans: {
    with: 'philomene',
    choices: [
      { id: 'cornichons', lie: 'cornichons', steps: bluff('o:ut.cornichons', 'p:ut.question') },
      { id: 'echo', steps: ['o:ut.echo', 'p:ut.dequi'] },
      { id: 'vous', steps: ['o:ut.vous', ...vol] },
    ],
  },
};
