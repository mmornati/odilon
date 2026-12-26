/**
 * Acte 1 : la plage sans mer. Trois fils en parallèle : la bonde et le phare de Rose, la baignoire de Solange, le brevet de Gaétan.
 * Tout se rejoint au bord du trou, où Rose pose la question à laquelle Odilon ne sait pas mentir.
 */
import type { Dialogue, Hotspot, ItemSpec, SceneSpec, StartSpec, Step } from '@odilon/engine/core';

export const vary = (id: string, ...lines: Step[][]): Step => ({ turn: id, of: lines });
export const si = (cond: string, then: Step[], other?: Step[]): Step => ({ if: cond, then, ...(other ? { else: other } : {}) });
/** Garde les cibles nommées d'un lieu, pour un acte suivant. */
export const keep = (scene: SceneSpec, ...ids: string[]): Hotspot[] => ids.map((id) => scene.hotspots.find((h) => h.id === id)!);

/** Rien ne passe tant que le drapeau est orange. */
const passe = (steps: Step[]): Step[] => [si('vert', steps, [{ sfx: 'sifflet' }, 'g:drapeau.stop', 'o:drapeau.sable'])];
const profond: Step[] = [{ sfx: 'sifflet' }, 'g:trou.brevet', 'g:trou.metres', { set: 'brevet_su' }, { note: 'brevet' }];

const course: Step[] = [
  'o:course.pret', 'g:course.pedale', 'g:course.eau', { go: 'course' }, { sfx: 'plouf' }, 'n:course.vaisselle', 'g:course.compte', 'o:course.nage', { sfx: 'plouf' },
  'g:course.vingtcinq', 'o:course.maitre', { sfx: 'sifflet' }, 'g:course.brevet', { set: 'nage' }, { give: 'brevet' }, { set: 'brevet' }, { go: 'plage' }, 'b:course.barnabe', { note: 'nage' },
];
const chute: Step[] = [
  'o:chute.oui', 'r:chute.non', { sfx: 'faux' }, 'n:chute.tire', { lose: 'bonde_lue' }, { sfx: 'saut' }, 'n:chute.cheville', { mood: 'gene' }, 'o:chute.attache', { mood: 'poli' },
  { dark: true }, { sfx: 'plouf' }, 'n:chute.disparait', { sfx: 'pneumatique' }, 'n:chute.tube', { dark: false }, { act: 'acte2' },
];

export const depart: StartSpec = {
  scene: 'plage', items: ['bonde', 'etiquettes', 'recu'],
  script: ['b:intro.trouvee', 'o:intro.mer', 'b:intro.mouillee', { sfx: 'sifflet' }, 'g:intro.reculez', 'o:intro.sable', 'g:intro.methode', { sfx: 'pneumatique' }, 'q:intro.mission', 'q:intro.pied', { note: 'mission' }],
};

export const scenes: Record<string, SceneSpec> = {
  plage: {
    music: 'plage', walk: [260, 1180, 2420, 1405], depth: [0.6, 0.8],
    enter: { start: [860, 1330], friterie: [980, 1195], hall: [280, 1195], phare: [2380, 1200], trou: [1640, 1195], course: [1880, 1390] },
    actors: {
      barnabe: { rig: 'barnabe', at: [500, 1350], scale: 0.66, head: 590 },
      gaetan: { rig: 'gaetan', at: [2010, 1330], scale: 0.7, head: 770 },
    },
    props: [
      { image: 'drapeau_orange', when: '!vert' }, { image: 'drapeau_vert', when: 'vert' }, { image: 'chateau', when: '!seau' }, { image: 'chateau_seul', when: 'seau' },
      { image: 'coquillage', when: '!coquillage' }, { image: 'baignoire_plage', when: 'baignoire & !eau' }, { image: 'baignoire_mer', when: 'eau' }, { image: 'pedalo' }, { image: 'attelage', when: 'attele' },
    ],
    labels: [
      { key: 'panneau.hotel', at: [275, 457], size: 40, width: 420, angle: -1, wear: 0.25 },
      { key: 'panneau.friterie', at: [854, 700], size: 34, width: 150, angle: -1.5 },
      { key: 'panneau.baignade', at: [1502, 1098], size: 34, width: 262, angle: -2 },
    ],
    hotspots: [
      { id: 'hotel', rect: [30, 230, 560, 750], stand: [280, 1195], verbs: { look: ['o:hotel.regard'], use: [{ go: 'hall' }] }, items: { _: ['o:hotel.objet'] } },
      { id: 'friterie', rect: [690, 665, 320, 330], stand: [980, 1195], verbs: { look: ['o:friterie.regard'], use: [{ go: 'friterie' }] }, items: { _: ['o:friterie.objet'] } },
      { id: 'bateaux', rect: [1200, 660, 200, 160], stand: [1250, 1190], verbs: { look: [vary('bateaux', ['o:bateaux.regard'], ['o:bateaux.encore'])] }, items: { etiquettes: ['o:bateaux.etiquette'], _: ['o:bateaux.objet'] } },
      {
        id: 'trou', rect: [1440, 810, 270, 170], stand: [1640, 1195],
        verbs: { look: ['o:trou.regard'], use: passe([si('brevet', [{ go: 'trou' }], profond)]) },
        items: { bonde: passe([si('brevet', ['o:trou.approcher', { go: 'trou' }], profond)]), bonde_lue: passe([si('brevet', ['o:trou.approcher', { go: 'trou' }], profond)]), _: ['o:trou.loin'] },
      },
      {
        id: 'phare', rect: [2290, 160, 200, 840], stand: [2380, 1195],
        verbs: {
          look: ['o:phare.regard'],
          use: passe([si('ouvert', [{ go: 'phare' }], [{ anim: 'frappe', actor: 'odilon' }, { sfx: 'dong' }, 'r:phare.personne', 'o:phare.frappe', { set: 'phare_vu' }, { note: 'phare' }])]),
        },
        items: {
          corne: passe([
            'o:phare.corne', { sfx: 'corne' }, 'r:phare.ravitaillement', { sfx: 'porte' }, { set: 'ouvert' }, { lose: 'corne' }, { go: 'phare' }, 'r:rose.quiest', 'o:rose.bureau', 'r:rose.baignoire',
            'n:rose.nuit', { note: 'rose' },
          ]),
          coquillage: passe(['o:phare.coquillage']), entonnoir: passe(['o:phare.entonnoir']),
          _: ['o:phare.objet'],
        },
      },
      { id: 'drapeau', rect: [1712, 650, 270, 160], stand: [1800, 1300], verbs: { look: [si('vert', ['o:drapeau.vert'], ['o:drapeau.orange'])] }, items: { _: ['o:drapeau.objet'] } },
      { id: 'panneau', rect: [1350, 1020, 300, 260], stand: [1500, 1330], verbs: { look: ['o:panneau.regard', { note: 'drapeaux' }] }, items: { etiquettes: ['o:panneau.etiquette'], _: ['o:panneau.objet'] } },
      {
        id: 'chateau', rect: [1010, 1250, 240, 150], stand: [900, 1390],
        verbs: {
          look: [si('seau', ['o:chateau.sans'], ['o:chateau.regard'])],
          take: [si('seau', ['o:chateau.sans'], [si('baignoire', ['o:chateau.seau', { set: 'seau' }, { give: 'seau' }], ['o:chateau.laisser', 'g:chateau.creme'])])],
        },
        items: { etiquettes: ['o:chateau.etiquette'], _: ['o:chateau.objet'] },
      },
      {
        id: 'coquillage', rect: [1620, 1270, 210, 130], stand: [1880, 1390], when: '!coquillage',
        verbs: { look: ['o:coquillage.regard'], take: passe(['o:coquillage.prendre', { set: 'coquillage' }, { give: 'coquillage' }]) },
        items: { entonnoir: ['o:coquillage.ramasser'], _: ['o:coquillage.objet'] },
      },
      {
        id: 'baignoire', rect: [640, 1080, 380, 130], stand: [840, 1270], when: 'baignoire',
        verbs: { look: [si('cri', ['o:bain.mer'], [si('sel', ['o:bain.salee'], [si('eau', ['o:bain.eau'], ['o:bain.vide'])])])], use: ['o:bain.entrer'] },
        items: {
          seau: ['o:bain.seau_vide'],
          seau_plein: ['o:bain.verser', { sfx: 'plouf' }, { dark: true }, 'n:bain.voyages', { dark: false }, { lose: 'seau_plein' }, { set: 'eau' }, 'o:bain.pleine'],
          sel: [si('eau', ['o:bain.saler', { lose: 'sel' }, { set: 'sel' }, 'o:bain.gouter', { note: 'sale' }], ['o:bain.sel_avant'])],
          bonde: ['o:bain.bonde'], bonde_lue: ['o:bain.bonde'], vinaigre: ['o:bain.vinaigre'],
          _: ['o:bain.objet'],
        },
      },
      {
        id: 'pedalo', rect: [1020, 930, 330, 240], stand: [1190, 1230],
        verbs: {
          look: [si('attele', ['o:pedalo.attele'], ['o:pedalo.regard'])],
          use: [si('attele', ['o:pedalo.attele'], [si('cri', ['o:pedalo.atteler', { sfx: 'clic' }, { set: 'attele' }, 'o:pedalo.pret', { note: 'attele' }], [si('baignoire', ['o:pedalo.attendre'], ['o:pedalo.pieds'])])])],
        },
        items: { etiquettes: ['o:pedalo.etiquette'], _: ['o:pedalo.objet'] },
      },
      {
        id: 'barnabe', rect: [330, 780, 300, 560], stand: [860, 1390],
        verbs: { look: ['o:barnabe.regard'], talk: [vary('barnabe', ['b:barnabe.salut'], ['b:barnabe.salut2'], ['b:barnabe.salut3']), { talk: 'barnabe' }] },
        items: {
          bonde: ['b:barnabe.bonde'], bonde_lue: ['b:barnabe.bonde'], coquillage: ['b:barnabe.coquillage', 'o:barnabe.coquillage2'], corne: [{ sfx: 'corne' }, 'b:barnabe.corne'],
          sel: ['b:barnabe.sel'], page: ['b:barnabe.page'], brevet: ['b:barnabe.brevet'], carte: ['b:barnabe.carte'], seau: ['b:barnabe.seau'], seau_plein: ['b:barnabe.seau'], _: ['b:barnabe.objet'],
        },
      },
      {
        id: 'gaetan', rect: [1870, 620, 270, 700], stand: [1690, 1390],
        verbs: {
          look: ['o:gaetan.regard'],
          talk: [si('vert', ['g:gaetan.salut', { talk: 'gaetan' }], ['g:gaetan.orange', { talk: 'drapeau' }])],
        },
        items: {
          bonde: ['g:gaetan.bonde'], bonde_lue: ['g:gaetan.bonde'], sel: ['g:gaetan.sel'], seau_plein: ['g:gaetan.eau'], seau: ['g:gaetan.seau'], brevet: ['g:gaetan.brevet'], corne: [{ sfx: 'corne' }, 'g:gaetan.corne'],
          vinaigre: ['g:gaetan.vinaigre'], page: ['g:gaetan.page'], _: ['g:gaetan.objet'],
        },
      },
    ],
  },

  friterie: {
    music: 'plage', walk: [300, 1340, 2260, 1405], depth: [0.82, 0.86], enter: { plage: [2200, 1380] }, actors: {},
    props: [{ image: 'vinaigre', when: '!vinaigre' }, { image: 'entonnoirs', when: '!entonnoir' }, { image: 'sel', when: '!gros_sel' }, { image: 'mouette_frites' }],
    labels: [{ key: 'panneau.ardoise', at: [2143, 596], size: 46, width: 350, angle: -1, hand: true, color: '#f6ecd2' }],
    hotspots: [
      { id: 'sortie_friterie', rect: [2400, 620, 160, 620], stand: [2240, 1380], verbs: { look: ['o:sortie.plage'], use: [{ go: 'plage' }] }, items: { _: ['o:sortie.objet'] } },
      { id: 'friteuse', rect: [300, 540, 320, 370], stand: [620, 1370], verbs: { look: ['o:friteuse.regard'], take: ['o:friteuse.prendre'] }, items: { _: ['o:friteuse.objet'] } },
      { id: 'ardoise', rect: [1925, 415, 440, 355], stand: [1900, 1370], verbs: { look: ['o:ardoise.regard'] }, items: { etiquettes: ['o:ardoise.etiquette'], _: ['o:ardoise.objet'] } },
      { id: 'vinaigre', rect: [790, 620, 140, 290], stand: [1060, 1370], when: '!vinaigre', verbs: { look: ['o:vinaigre.regard'], take: ['o:vinaigre.prendre', { set: 'vinaigre' }, { give: 'vinaigre' }] }, items: { bonde: ['o:vinaigre.prendre_dabord'], _: ['o:vinaigre.objet'] } },
      { id: 'entonnoir', rect: [1090, 690, 200, 220], stand: [900, 1370], when: '!entonnoir', verbs: { look: ['o:entonnoir.regard'], take: ['o:entonnoir.prendre', { set: 'entonnoir' }, { give: 'entonnoir' }] }, items: { _: ['o:entonnoir.objet'] } },
      { id: 'gros_sel', rect: [1400, 720, 200, 190], stand: [1230, 1370], when: '!gros_sel', verbs: { look: ['o:sel.regard'], take: ['o:sel.prendre', { set: 'gros_sel' }, { give: 'sel' }] }, items: { _: ['o:sel.objet'] } },
      { id: 'mouette', rect: [1640, 690, 280, 220], stand: [1420, 1370], verbs: { look: ['o:mouette.regard'], talk: ['o:mouette.parler', 'n:mouette.silence'], take: ['o:mouette.prendre'] }, items: { etiquettes: ['o:mouette.etiquette'], _: ['o:mouette.objet'] } },
    ],
  },

  hall: {
    music: 'hotel', walk: [320, 1190, 2300, 1400], depth: [0.7, 0.86], enter: { plage: [360, 1230] },
    actors: { solange: { rig: 'solange', at: [1390, 1175], scale: 0.66, head: 680 } },
    props: [{ image: 'sonnette' }, { image: 'baignoire_hall', when: '!baignoire' }, { image: 'carte_fenetre', when: 'baignoire' }],
    labels: [{ key: 'panneau.chambre', at: [2030, 160], size: 40, width: 166, angle: -2 }],
    hotspots: [
      { id: 'sortie_hall', rect: [100, 460, 330, 650], stand: [360, 1230], verbs: { look: ['o:sortie.plage'], use: [{ go: 'plage' }] }, items: { _: ['o:sortie.objet'] } },
      { id: 'cles', rect: [560, 185, 655, 460], stand: [880, 1230], verbs: { look: ['o:cles.regard'], take: ['s:cles.prendre'] }, items: { _: ['o:cles.objet'] } },
      { id: 'sonnette', rect: [520, 650, 140, 100], stand: [600, 1230], verbs: { look: ['o:sonnette.regard'], use: [{ sfx: 'ding' }, vary('sonnette', ['s:sonnette.un'], ['s:sonnette.deux'], ['s:sonnette.trois'])] }, items: { _: ['o:sonnette.objet'] } },
      { id: 'registre', rect: [740, 670, 290, 80], stand: [880, 1230], verbs: { look: ['o:registre.regard', 's:registre.regard2'] }, items: { etiquettes: ['o:registre.etiquette'], _: ['o:registre.objet'] } },
      {
        id: 'fenetre', rect: [1700, 280, 490, 430], stand: [1760, 1210],
        verbs: { look: [si('baignoire', ['o:fenetre.collee'], ['o:fenetre.regard'])] },
        items: {
          carte: ['o:fenetre.coller', { sfx: 'papier' }, { lose: 'carte' }, 'n:fenetre.vue', 's:fenetre.larmes', 's:fenetre.prete', { set: 'baignoire' }, { note: 'baignoire' }],
          etiquettes: [si('baignoire', ['o:fenetre.collee'], ['o:fenetre.etiquette', 's:fenetre.etiquette2'])],
          _: ['o:fenetre.objet'],
        },
      },
      {
        id: 'robinet', rect: [2205, 595, 130, 110], stand: [2230, 1210],
        verbs: { look: ['o:robinet.regard'], use: ['o:robinet.ouvrir'] },
        items: { seau: ['o:robinet.remplir', { sfx: 'plouf' }, { lose: 'seau' }, { give: 'seau_plein' }, 's:robinet.eau'], seau_plein: ['o:robinet.plein'], bonde: ['o:robinet.bonde'], bonde_lue: ['o:robinet.bonde'], _: ['o:robinet.objet'] },
      },
      {
        id: 'bain_hotel', rect: [1850, 880, 560, 205], stand: [1850, 1240], when: '!baignoire',
        verbs: { look: ['o:bain_hotel.regard'], take: [si('vue_su', ['s:bain_hotel.vue'], ['s:bain_hotel.non'])] },
        items: { bonde: ['o:bain_hotel.bonde'], bonde_lue: ['o:bain_hotel.bonde'], _: ['o:bain_hotel.objet'] },
      },
      {
        id: 'solange', rect: [1270, 430, 260, 740], stand: [1110, 1300],
        verbs: { look: ['o:solange.regard'], talk: [vary('solange', ['s:solange.salut'], ['s:solange.salut2']), { talk: 'solange' }] },
        items: {
          carte: ['s:solange.carte', 'o:solange.carte2'], bonde: ['s:solange.bonde'], bonde_lue: ['s:solange.bonde'], recu: ['s:solange.recu'], coquillage: ['s:solange.coquillage'], sel: ['s:solange.sel'],
          etiquettes: ['s:solange.etiquettes'], brevet: ['s:solange.brevet'], _: ['s:solange.objet'],
        },
      },
    ],
  },

  phare: {
    music: 'phare', night: '', walk: [780, 1180, 2320, 1405], depth: [0.72, 0.86], enter: { plage: [2280, 1200] },
    actors: { rose: { rig: 'rose', at: [1560, 1260], scale: 0.84, head: 590 } }, props: [], labels: [],
    hotspots: [
      { id: 'sortie_phare', rect: [2220, 500, 310, 620], stand: [2280, 1200], verbs: { look: ['o:sortie.plage'], use: [{ go: 'plage' }] }, items: { _: ['o:sortie.objet'] } },
      { id: 'lampe', rect: [280, 230, 380, 520], stand: [800, 1230], verbs: { look: ['o:lampe.regard', { set: 'lampe' }, { note: 'lampe' }], use: ['r:lampe.toucher'] }, items: { vinaigre: ['r:lampe.vinaigre'], _: ['o:lampe.objet'] } },
      { id: 'fenetre_phare', rect: [880, 100, 760, 560], stand: [1180, 1200], verbs: { look: ['o:baie.regard'] }, items: { _: ['o:baie.objet'] } },
      { id: 'anneau', rect: [650, 860, 140, 260], stand: [900, 1230], verbs: { look: ['o:anneau.regard', { note: 'anneau' }], use: ['o:anneau.tirer', 'r:anneau.meteo'] }, items: { bonde: ['o:anneau.bonde'], bonde_lue: ['o:anneau.bonde'], _: ['o:anneau.objet'] } },
      { id: 'tableau', rect: [1820, 200, 330, 280], stand: [1990, 1200], verbs: { look: ['o:tableau.regard', 'r:tableau.cadre'] }, items: { etiquettes: ['o:tableau.etiquette', 'r:tableau.non'], _: ['o:tableau.objet'] } },
      { id: 'journal', rect: [1780, 760, 370, 110], stand: [1990, 1200], verbs: { look: ['o:journal.regard', 'o:journal.repondu', { set: 'journal' }, { note: 'journal' }], take: ['r:journal.prendre'] }, items: { _: ['r:journal.objet'] } },
      {
        id: 'rose', rect: [1400, 640, 340, 610], stand: [1180, 1330],
        verbs: { look: ['o:rose.regard'], talk: [vary('rose', ['r:rose.salut'], ['r:rose.salut2'], ['r:rose.salut3']), { talk: 'rose' }] },
        items: {
          bonde: ['r:rose.baignoire', 'o:rose.berniques', { note: 'berniques' }],
          bonde_lue: [si('grave', ['r:rose.assez'], ['o:rose.grave', 'r:rose.beaucoup', 'o:rose.portbernique', 'r:rose.couvre', { set: 'grave' }, { note: 'grave' }])],
          recu: ['r:rose.recu'], brevet: ['r:rose.brevet'], page: ['r:rose.page'], sel: ['r:rose.sel'], _: ['r:rose.objet'],
        },
      },
    ],
  },

  trou: {
    music: 'phare', walk: [300, 1230, 1250, 1400], depth: [0.76, 0.86], enter: { plage: [420, 1330] },
    actors: { rose: { rig: 'rose', at: [820, 1330], scale: 0.84, when: 'rose_la', head: 590 } }, props: [{ image: 'chaine_trou' }], labels: [],
    hotspots: [
      { id: 'sortie_trou', rect: [190, 360, 520, 420], stand: [320, 1260], when: '!rose_la', verbs: { look: ['o:sortie.plage'], use: [{ go: 'plage' }] }, items: { _: ['o:sortie.objet'] } },
      { id: 'chaine', rect: [730, 1060, 280, 200], stand: [640, 1300], when: '!rose_la', verbs: { look: ['o:chaine.regard'], use: ['o:chaine.tirer'] }, items: { bonde: ['o:gouffre.lire'], bonde_lue: ['o:chaine.bonde'], _: ['o:chaine.objet'] } },
      {
        id: 'gouffre', rect: [1000, 850, 1200, 330], stand: [1060, 1290], when: '!rose_la',
        verbs: { look: ['o:gouffre.regard', { note: 'souffle' }], use: ['o:gouffre.crier', 'n:gouffre.echo'] },
        items: {
          bonde: ['o:gouffre.lire'],
          bonde_lue: [si('has:page', ['o:gouffre.poser', { set: 'rose_la' }, 'r:chute.arretez', 'r:chute.question', { talk: 'reboucher' }], ['o:gouffre.repondu', { note: 'attendre' }])],
          recu: ['o:gouffre.recu'], etiquettes: ['o:gouffre.etiquette'], _: ['o:gouffre.objet'],
        },
      },
      { id: 'rose2', rect: [670, 720, 320, 610], stand: [1160, 1370], when: 'rose_la', verbs: { talk: ['r:chute.question', { talk: 'reboucher' }] }, items: { _: ['r:chute.question', { talk: 'reboucher' }] } },
    ],
  },

  // Le grand bain : même plage, baignoire et pédalo passent devant les personnages.
  course: {
    art: 'plage', music: 'bal', walk: [900, 1290, 1000, 1300], depth: [0.62, 0.62], enter: { plage: [950, 1290] },
    actors: {
      gaetan: { rig: 'gaetan', at: [1800, 1310], scale: 0.62, head: 690, shadow: 0, dress: [{ piece: 'jambe-1', hide: true }, { piece: 'jambe-2', hide: true }, { piece: 'bouee', hide: true }] },
      barnabe: { rig: 'barnabe', at: [420, 1230], scale: 0.5, head: 460 },
    },
    props: [{ image: 'drapeau_vert' }, { image: 'course', top: true }], labels: [], hotspots: [],
  },
};

export const items: Record<string, ItemSpec> = {
  bonde: { look: ['o:bonde.regard', 'o:bonde.berniques', { note: 'berniques' }], use: ['o:bonde.gratter'] },
  bonde_lue: { look: ['o:bonde.lue'] },
  etiquettes: { look: ['o:etiquettes.regard'], use: [si('tombe & !deballe', [
    'o:emballe.colle', { sfx: 'papier' }, 'n:emballe.porte', { go: 'accueil' }, 'n:emballe.pose', { sfx: 'bulles' }, { set: 'deballe' }, { give: 'papier_bulle' }, 'o:emballe.garde', { note: 'accueil' },
  ], ['o:etiquettes.usage'])] },
  recu: { look: ['o:recu.regard'], use: ['o:recu.signer'] },
  vinaigre: { look: ['o:vinaigre.sac'], use: ['o:vinaigre.gouter'] },
  entonnoir: { look: ['o:entonnoir.sac'], use: ['o:entonnoir.porter'] },
  coquillage: { look: ['o:coquillage.sac'], use: ['o:coquillage.ecouter'] },
  corne: { look: ['o:corne.regard'], use: [{ sfx: 'corne' }, 'o:corne.souffler'] },
  carte: { look: ['o:carte.regard'] },
  seau: { look: ['o:seau.regard'] },
  seau_plein: { look: ['o:seau.plein'], use: ['o:seau.boire'] },
  sel: { look: ['o:sel.sac'], use: ['o:sel.gouter'] },
  page: { look: ['o:page.regard', 'o:page.repondu'] },
  brevet: { look: ['o:brevet.regard'] },
};

export const combos: Record<string, Step[]> = {
  'bonde+vinaigre': ['o:combo.vinaigre', { lose: 'vinaigre' }, { lose: 'bonde' }, { give: 'bonde_lue' }, 'n:combo.berniques', 'o:bonde.lue', { note: 'inscription' }],
  'coquillage+entonnoir': ['o:combo.corne', { lose: 'coquillage' }, { lose: 'entonnoir' }, { give: 'corne' }, { sfx: 'corne' }, 'o:combo.corne2'],
  'coquillage+vinaigre': ['o:combo.coquillage_vinaigre'],
  'bonde+entonnoir': ['o:combo.bonde_entonnoir'], 'bonde_lue+entonnoir': ['o:combo.bonde_entonnoir'],
  'seau+sel': ['o:combo.seau_sel'], 'seau_plein+sel': ['o:combo.seau_sel'],
  'sel+vinaigre': ['o:combo.sel_vinaigre'],
  'bonde+_': ['o:combo.bonde'], 'bonde_lue+_': ['o:combo.bonde'], 'etiquettes+_': ['o:combo.etiquettes'], 'recu+_': ['o:combo.papier'], 'vinaigre+_': ['o:combo.liquide'], 'entonnoir+_': ['o:combo.entonnoir'],
  'coquillage+_': ['o:combo.coquillage'], 'corne+_': ['o:combo.coquillage'], 'carte+_': ['o:combo.papier'], 'seau+_': ['o:combo.seau'], 'seau_plein+_': ['o:combo.liquide'], 'sel+_': ['o:combo.sel'],
  'page+_': ['o:combo.papier'], 'brevet+_': ['o:combo.papier'],
};

export const dialogues: Record<string, Dialogue> = {
  drapeau: {
    with: 'gaetan',
    choices: [
      { id: 'haute', lie: 'haute', steps: [{ mood: 'mensonge' }, 'o:drapeau.haute', { mood: 'poli' }, 'g:drapeau.discrete'] },
      { id: 'quelle', steps: ['o:drapeau.quelle', { sfx: 'sifflet' }, 'g:drapeau.provocation'] },
      { id: 'calme', steps: ['o:drapeau.calme', 'g:drapeau.connaisseur', { set: 'vert' }, { note: 'vert' }, { talk: null }] },
    ],
  },
  gaetan: {
    with: 'gaetan',
    choices: [
      {
        id: 'nage', lie: 'nage', when: 'brevet_su & !brevet',
        steps: [{ mood: 'mensonge' }, 'o:gaetan.nage_faux', { mood: 'poli' }, 'g:gaetan.nage_non', { lie: 'nage' }],
      },
      { id: 'course', when: 'attele & brevet_su & !brevet', steps: course },
      { id: 'trou', when: '!brevet_su', steps: ['o:gaetan.q_trou', ...profond] },
      { id: 'reglement', when: 'brevet_su & !brevet', steps: ['o:gaetan.q_reglement', 'g:gaetan.r_reglement', { note: 'reglement' }] },
      { id: 'mer', when: 'brevet_su & !brevet', steps: ['o:gaetan.q_mer', 'g:gaetan.r_mer', { note: 'recette' }] },
      { id: 'metier', steps: ['o:gaetan.q_metier', 'g:gaetan.r_metier'] },
      { id: 'nager', steps: ['o:gaetan.q_nager', { sfx: 'sifflet' }, 'g:gaetan.r_nager'] },
    ],
  },
  barnabe: {
    with: 'barnabe',
    choices: [
      { id: 'mer', steps: ['o:barnabe.q_mer', 'b:barnabe.r_mer', 'b:barnabe.r_mer2'] },
      { id: 'sursis', steps: ['o:barnabe.q_sursis', 'b:barnabe.r_sursis'] },
      { id: 'phare', when: 'phare_vu & !ouvert', steps: ['o:barnabe.q_phare', 'b:barnabe.r_phare', 'b:barnabe.r_phare2', { note: 'ravitaillement' }] },
      { id: 'carte', when: 'vue_su & !carte', steps: ['o:barnabe.q_carte', 'b:barnabe.r_carte', { set: 'carte' }, { give: 'carte' }] },
      {
        id: 'orteil', when: 'sel & !cri',
        steps: ['o:barnabe.q_orteil', 'b:barnabe.r_orteil', { sfx: 'plouf' }, { anim: 'sursaut', actor: 'barnabe' }, 'b:barnabe.cri', { set: 'cri' }, 'g:barnabe.gaetan', 'b:barnabe.petite', { note: 'mer' }],
      },
      { id: 'bouee', steps: ['o:barnabe.q_bouee', 'b:barnabe.r_bouee'] },
    ],
  },
  solange: {
    with: 'solange',
    choices: [
      { id: 'chambre', steps: ['o:solange.q_chambre', 's:solange.r_chambre'] },
      { id: 'clients', steps: ['o:solange.q_clients', 's:solange.r_clients', 'o:solange.pourboire', 's:solange.r_pourboire'] },
      { id: 'baignoire', when: 'brevet_su & !baignoire', steps: ['o:solange.q_baignoire', 's:solange.r_baignoire', 's:solange.r_vue', { set: 'vue_su' }, { note: 'vue' }] },
      { id: 'laquelle', when: 'vue_su & !baignoire', steps: ['o:solange.q_laquelle', 's:solange.r_laquelle'] },
      { id: 'phare', steps: ['o:solange.q_rose', 's:solange.r_rose'] },
    ],
  },
  rose: {
    with: 'rose',
    choices: [
      {
        id: 'vingtetune', when: 'grave & journal & lampe & !page',
        steps: ['o:rose.q_21h', 'r:rose.meteo', 'o:rose.lampe', 'r:rose.arrache', { sfx: 'papier' }, 'n:rose.corbeille', 'o:rose.perdu', { set: 'page' }, { give: 'page' }, 'r:rose.sortez', { note: 'page' }, { talk: null }],
      },
      { id: 'mer', steps: ['o:rose.q_mer', 'r:rose.r_mer'] },
      { id: 'attendre', steps: ['o:rose.q_attendre', 'r:rose.r_attendre'] },
      { id: 'famille', steps: ['o:rose.q_famille', 'r:rose.r_famille'] },
    ],
  },
  reboucher: {
    with: 'rose',
    choices: [
      { id: 'non', lie: 'reboucher', steps: [{ mood: 'mensonge' }, 'o:chute.nnn', { mood: 'poli' }, 'r:chute.repete'] },
      { id: 'pourquoi', steps: ['o:chute.pourquoi', 'r:chute.repete'] },
      { id: 'oui', steps: chute },
    ],
  },
};
