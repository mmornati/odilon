/**
 * Acte 3 : dans l'autre sens. Trois preuves et un ordre pour le formulaire 3, puis un bateau étanche, une réponse à Rose, et la mer à retourner.
 * L'épilogue se joue sur la plage, avec la mer : il finit quand Rose signe le reçu.
 */
import type { Dialogue, ItemSpec, LabelSpec, SceneSpec, StartSpec, Step } from '@odilon/engine/core';
import { keep, scenes as acte1, si, vary } from './acte1.ts';
import { scenes as acte2 } from './acte2.ts';

const PREUVES = 'soupirs & has:dessins & has:certificat';
const PRET = 'etanche & accrochee & retournes';
const TENDRE = [{ piece: 'visage-alerte', hide: true }, { piece: 'visage-triste', hide: true }];
const TRISTE = [{ piece: 'visage-tendre', hide: true, when: '!libre' }, { piece: 'visage-triste', hide: true, when: 'libre' }, { piece: 'visage-alerte', hide: true }];
const LIBRE_LOIC = [{ piece: 'coussin-ventre', hide: true }, { piece: 'coussin-dos', hide: true, when: 'coussins' }, { piece: 'coussin-bras', hide: true, when: 'coussins' }, { piece: 'casque', hide: true, when: 'libre' }];

const formulaire: Step[] = [
  'o:formulaire.demande', 'u:formulaire.protege', 'o:formulaire.soupirs', 'u:formulaire.panne', { sfx: 'soupir' }, { sfx: 'clic' }, 'n:formulaire.clic', 'u:formulaire.quoi', 'o:formulaire.vous',
  { sfx: 'tictac' }, { set: 'formulaire' }, 't:formulaire.article', 'n:formulaire.boite', { sfx: 'tampon' }, 't:formulaire.accepte', { set: 'libre' }, { lose: 'dessins' }, { lose: 'certificat' }, 'u:formulaire.marche', 'l:formulaire.marche2', { note: 'libre' },
];
const remontee: Step[] = [
  'l:pont.larguez', { dark: true }, 'n:pont.porte', { go: 'pont' }, { dark: false }, 'v:pont.rivet', 'n:pont.chaine', 'r:pont.derniere', 'n:pont.meteo', { sfx: 'corne' }, 'n:pont.tire', { sfx: 'mer' }, { dark: true },
  'n:pont.monte', { go: 'mer' }, { dark: false }, { sfx: 'plouf' }, 'o:mer.baignoire', 'b:mer.petite', 'n:mer.col', { note: 'epilogue' },
];
const fin: Step[] = [
  'o:fin.recu', 'r:fin.signe', 'n:fin.lampe', { dark: true }, { sfx: 'mer' }, 'n:fin.soir', { sfx: 'pneumatique' }, 'q:fin.tampon', 'q:fin.boite', 'q:fin.pied', { set: 'bocal' }, { dark: false }, { sfx: 'plouf' }, 'n:fin.bocal', 'o:fin.bonjour', 'n:fin.jour', { end: true },
];

export const depart: StartSpec = {
  scene: 'place3', from: 'zone3', flags: ['nage', 'tombe', 'deballe', 'article0', 'articles', 'numero', 'controle', 'mere'], items: ['etiquettes', 'recu', 'page', 'brevet', 'plaque', 'bonde_lue'],
  script: ['b:retour.trouvee', 'o:retour.barnabe', 'b:retour.salee', 'o:retour.plan', 'o:retour.cotes', { sfx: 'pneumatique' }, 'q:retour.quittance', { note: 'plan' }],
};

export const scenes: Record<string, SceneSpec> = {
  place3: {
    ...acte2.parapluies!, art: 'place', enter: { zone3: [2380, 1150], accueil3: [640, 1140], rivet3: [2050, 1140] },
    actors: { barnabe: { rig: 'barnabe', at: [880, 1370], scale: 0.62, head: 560, when: '!suivre | libre' } },
    props: [{ image: 'inondation' }, { image: 'parapluies', when: '!retournes' }, { image: 'parapluies_retournes', when: 'retournes' }, { image: 'chaine_ciel', when: 'verite' }, { image: 'bonde_ciel', when: 'accrochee' }],
    labels: [
      ...acte2.parapluies!.labels.map((l): LabelSpec => (l.when ? { ...l, when: '' } : l)),
      { key: 'panneau.ferme', at: [2440, 770], size: 44, width: 170, angle: -3, color: '#a8322f', when: '!libre' },
    ],
    hotspots: [
      { id: 'accueil3', rect: [530, 640, 230, 390], stand: [640, 1140], verbs: { look: ['o:accueil.regard'], use: [{ go: 'accueil3' }] }, items: { _: ['o:porte.objet'] } },
      { id: 'boutique3', rect: [1880, 590, 340, 440], stand: [2050, 1140], verbs: { look: ['o:boutique.regard'], use: [{ go: 'rivet3' }] }, items: { _: ['o:porte.objet'] } },
      { id: 'zone3', rect: [2290, 600, 270, 430], stand: [2380, 1150], verbs: { look: [si('libre', ['o:zone3.ouverte'], ['o:zone3.fermee'])], use: [si('libre', ['o:zone3.vide'], [{ go: 'zone3' }])] }, items: { _: ['o:porte.objet'] } },
      { id: 'affiche3', rect: [1525, 600, 345, 310], stand: [1700, 1150], verbs: { look: ['o:affiche.lue'] }, items: { etiquettes: ['o:affiche.etiquette'], _: ['o:affiche.objet'] } },
      { id: 'eau3', rect: [1250, 1160, 700, 220], stand: [1500, 1150], verbs: { look: ['o:eau3.regard'], use: ['o:eau3.nager'] }, items: { bonde_lue: ['o:eau3.bonde'], _: ['o:eau3.objet'] } },
      { id: 'ciel3', rect: [1230, 20, 630, 200], stand: [1400, 1260], verbs: { look: ['o:ciel3.regard'] }, items: { bonde_lue: [si('verite', ['o:ciel3.chaine'], ['o:ciel3.loin'])], _: ['o:ciel.objet'] } },
      {
        id: 'chaine3', rect: [1040, 150, 180, 760], stand: [1240, 1160], when: 'verite',
        verbs: { look: [si('accrochee', ['o:chaine3.pret'], ['o:chaine3.regard'])], use: [si('accrochee', ['o:chaine3.pret'], ['o:chaine3.tirer'])] },
        items: { bonde_lue: ['o:chaine3.cote', { talk: 'cote' }], _: ['o:chaine.objet'] },
      },
      {
        id: 'passants3', rect: [330, 850, 170, 240], stand: [540, 1190],
        verbs: { look: [si('retournes', ['o:passants3.retournes'], ['o:passants3.regard'])], talk: [si('retournes', ['f:passants3.tenons'], [vary('passants3', ['f:passants3.un'], ['f:passants3.deux'])])] },
        items: {
          etiquettes: [si('retournes', ['o:passants3.retournes'], [si('verite', ['o:passants3.haut', { sfx: 'papier' }, 'n:passants3.tournent', { set: 'retournes' }, 'f:passants3.tenons', { note: 'retournes' }], ['o:passants3.pasencore'])])],
          _: ['o:passants.objet'],
        },
      },
      {
        id: 'barnabe3', rect: [740, 810, 280, 550], stand: [1250, 1385], when: '!suivre | libre',
        verbs: { look: ['o:barnabe3.regard'], talk: ['b:barnabe3.salut', { talk: 'barnabe3' }] },
        items: { bonde_lue: ['b:barnabe3.bonde'], plaque: ['b:barnabe3.plaque'], page: ['b:barnabe.page'], brevet: ['b:barnabe.brevet'], _: ['b:barnabe.objet'] },
      },
    ],
  },

  accueil3: {
    ...acte2.accueil!, art: 'accueil', enter: { place3: [300, 1230] },
    actors: { borne: acte2.accueil!.actors.borne!, tampon: acte2.accueil!.actors.tampon! },
    hotspots: [
      { id: 'sortie_accueil3', rect: [100, 490, 320, 600], stand: [300, 1230], verbs: { look: ['o:sortie.place'], use: [{ go: 'place3' }] }, items: { _: ['o:sortie.objet'] } },
      ...keep(acte2.accueil!, 'tableau_attente', 'rayons'),
      { id: 'attente3', rect: [660, 780, 210, 350], stand: [560, 1300], verbs: { look: ['o:attente.regard'], talk: ['f:attente3.parle'] }, items: { _: ['f:attente.objet'] } },
      { id: 'seau3', rect: [1070, 1110, 200, 140], stand: [1330, 1320], verbs: { look: ['o:seau3.regard'] }, items: { _: ['o:fuite.objet'] } },
      { id: 'tube3', rect: [1320, 300, 160, 470], stand: [1360, 1200], verbs: { look: ['o:tube.regard'], use: ['o:tube3.demande', { sfx: 'pneumatique' }, 'q:tube3.reponse'] }, items: { _: ['o:tube.objet'] } },
      { id: 'borne3', rect: [860, 680, 240, 580], stand: [1260, 1350], verbs: { look: ['o:borne.regard'], talk: ['k:borne3.parle', 'o:borne3.repond', 'k:borne3.fin'] }, items: { plaque: ['k:borne.plaque'], _: ['k:borne.objet'] } },
      {
        id: 'tampon3', rect: [1600, 620, 540, 660], stand: [1440, 1300],
        verbs: { look: ['o:tampon.regard'], talk: [si('libre', ['t:tampon3.apres'], ['t:tampon3.salut']), { talk: 'tampon3' }] },
        items: { dessins: ['t:tampon3.dessins'], certificat: ['t:tampon3.certificat'], bras: ['t:tampon3.bras'], bonde_lue: ['t:tampon3.bonde'], brevet: ['t:tampon.brevet'], recu: ['t:tampon.recu'], plaque: ['t:tampon.plaque'], page: ['t:tampon.page'], _: ['t:tampon.objet'] },
      },
    ],
  },

  rivet3: {
    ...acte2.rivet!, art: 'rivet', enter: { place3: [330, 1230] },
    actors: {
      rivet: { ...acte2.rivet!.actors.rivet!, at: [760, 1330] }, // Il laisse la place devant le bateau.
      loic: { rig: 'loic', at: [2130, 1330], scale: 0.78, head: 760, when: 'libre', dress: LIBRE_LOIC },
      nounou: { rig: 'nounou', at: [1470, 1385], scale: 0.52, head: 600, shadow: 300, when: 'libre', dress: TENDRE },
    },
    props: [{ image: 'trous_coque' }, { image: 'coussins_coque', when: 'etanche' }, { image: 'sac_loic', when: 'libre' }],
    hotspots: [
      { id: 'sortie_rivet3', rect: [80, 490, 310, 600], stand: [330, 1230], verbs: { look: ['o:sortie.place'], use: [{ go: 'place3' }] }, items: { _: ['o:sortie.objet'] } },
      ...keep(acte2.rivet!, 'etagere'),
      {
        id: 'coque3', rect: [1340, 480, 1000, 420], stand: [1150, 1300],
        verbs: { look: [si('etanche', ['o:coque3.etanche'], ['o:coque3.trous', { set: 'trous' }, { note: 'trous' }])] },
        items: { coussins: ['o:coque3.poser', 'u:coque3.debutant'], papier_bulle: ['o:coque.objet'], etiquettes: ['o:coque3.etiquette'], _: ['o:coque.objet'] },
      },
      {
        id: 'corne3', rect: [1800, 215, 260, 220], stand: [1150, 1300],
        verbs: {
          look: ['o:corne_bateau.regard'],
          use: [si('libre', [{ sfx: 'corne' }, si('corne', ['r:corne3.encore'], ['n:corne3.monte', 'r:corne3.loic', 'o:corne3.odilon']), { set: 'corne' }, si('verite', ['r:corne3.attend'], [si('fils_dit', ['r:corne3.rentre'], ['r:corne3.enveut']), { talk: 'corne3' }])], ['v:corne3.avant'])],
        },
        items: { _: ['o:corne_bateau.objet'] },
      },
      { id: 'sac3', rect: [1700, 1010, 200, 200], stand: [1900, 1395], when: 'libre', verbs: { look: ['o:sac3.regard', 'o:sac3.maison', { set: 'sac' }, { note: 'sac' }] }, items: { etiquettes: ['o:sac3.etiquette'], _: ['o:sac3.objet'] } },
      {
        id: 'rivet3', rect: [580, 690, 330, 640], stand: [1090, 1360],
        verbs: { look: ['o:rivet.regard'], talk: ['v:rivet3.salut', { talk: 'rivet3' }] },
        items: { bonde_lue: ['v:rivet3.bonde'], etiquettes: ['v:rivet.etiquettes'], plaque: ['v:rivet.rends'], page: ['v:rivet.tombe'], brevet: ['v:rivet.tombe'], recu: ['v:rivet.tombe'], dessins: ['v:rivet3.dessins'], _: ['v:rivet.objet'] },
      },
      {
        id: 'loic3', rect: [2010, 560, 240, 770], stand: [1800, 1395], when: 'libre',
        verbs: { look: ['o:loic3.regard'], talk: [si(PRET, ['l:loic3.pret'], ['l:loic3.salut']), { talk: 'loic3' }] },
        items: {
          page: [si('pardon', ['l:loic3.garde'], [si('colere', ['o:pardon.page', 'l:pardon.compte', { sfx: 'soupir' }, 'l:pardon.moins', { set: 'pardon' }, { note: 'pardon' }], ['l:loic.relire'])])],
          coussins: ['l:loic3.coussins'], bonde_lue: ['l:loic.bonde'], brevet: ['l:loic.brevet'], etiquettes: ['l:loic.etiquettes'], recu: ['l:loic.recu'], _: ['l:loic.objet'],
        },
      },
      {
        id: 'nounou5', rect: [1350, 910, 240, 470], stand: [1140, 1400], when: 'libre',
        verbs: { look: ['o:nounou5.regard'], talk: [si('etanche', ['u:nounou5.fini'], ['u:nounou5.salut'])] },
        items: { coussins: ['o:coussins.donner', 'u:coussins.pose', { sfx: 'bulles' }, { lose: 'coussins' }, { set: 'etanche' }, 'n:coussins.embrasse', 'u:coussins.eux', { note: 'etanche' }], etiquettes: ['u:nounou.etiquettes'], _: ['u:nounou.objet'] },
      },
    ],
  },

  zone3: {
    ...acte2.zone!, art: 'zone', enter: { place3: [420, 1250] },
    actors: {
      loic: { rig: 'loic', at: [1760, 1310], scale: 0.8, head: 780, dress: LIBRE_LOIC },
      nounou: { rig: 'nounou', at: [760, 1370], scale: 0.66, head: 760, shadow: 360, dress: TRISTE },
      barnabe: { rig: 'barnabe', at: [1360, 1390], scale: 0.62, head: 560, when: 'suivre' },
      tampon: { rig: 'tampon', at: [2170, 1385], scale: 0.6, head: 500, shadow: 200, when: 'formulaire' },
    },
    props: [{ image: 'armoire', when: '!dessins' }, { image: 'armoire_poussee', when: 'dessins' }],
    hotspots: [
      { id: 'sortie_zone3', rect: [120, 580, 310, 520], stand: [420, 1250], verbs: { look: ['o:sortie.place'], use: [{ go: 'place3' }] }, items: { _: ['o:sortie.objet'] } },
      ...keep(acte2.zone!, 'hublot').map((h) => ({ ...h, when: '' })),
      {
        id: 'armoire3', rect: [2130, 460, 400, 690], stand: [2060, 1230], when: '!dessins',
        verbs: { look: ['o:armoire3.regard'], use: ['o:armoire3.pousser', { sfx: 'papier' }, { set: 'dessins' }, 'n:armoire3.bateaux', 'l:armoire3.jour', { give: 'dessins' }, 'o:armoire3.compte', { note: 'bateaux' }] },
        items: { _: ['o:armoire.objet'] },
      },
      { id: 'dessins3', rect: [1890, 420, 560, 660], stand: [2060, 1230], when: 'dessins', verbs: { look: ['o:dessins3.regard'] }, items: { _: ['o:dessins3.objet'] } },
      {
        id: 'compteur', rect: [760, 950, 190, 90], stand: [1060, 1400], when: '!libre',
        verbs: { look: [si('soupirs', ['o:compteur.marche'], ['o:compteur.regard', 'u:compteur.panne', { set: 'compteur_vu' }, { note: 'compteur' }])], use: ['o:compteur.toucher'] },
        items: { etiquettes: ['o:compteur.etiquette'], _: ['o:compteur.objet'] },
      },
      {
        id: 'loic4', rect: [1640, 500, 270, 800], stand: [2090, 1390], when: '!libre',
        verbs: { look: ['o:loic4.regard'], talk: ['l:loic4.salut', { talk: 'loic4' }] },
        items: {
          bras: ['o:genou.expertise', { sfx: 'tampon' }, 'l:genou.chatouille', 'n:genou.verdict', { lose: 'bras' }, { set: 'certificat' }, { give: 'certificat' }, 'o:genou.mien', { note: 'genou' }],
          dessins: ['l:loic4.dessins'], page: ['l:loic.relire'], bonde_lue: ['l:loic.bonde'], brevet: ['l:loic.brevet'], recu: ['l:loic.recu'], etiquettes: ['l:loic.etiquettes'], _: ['l:loic.objet'],
        },
      },
      {
        id: 'barnabe4', rect: [1240, 870, 240, 520], stand: [1080, 1400], when: 'suivre & !libre',
        verbs: {
          look: ['o:barnabe4.regard'],
          talk: [si('soupirs', ['b:barnabe4.apres'], ['o:soupir.mer', 'b:soupir.loin', { sfx: 'soupir' }, 'n:soupir.pousse', { sfx: 'clic' }, 'n:soupir.avance', 'u:soupir.panne', 'o:soupir.marche', { set: 'soupirs' }, { note: 'soupirs' }])],
        },
        items: { _: ['b:barnabe.objet'] },
      },
      {
        id: 'nounou4', rect: [580, 560, 350, 380], stand: [1060, 1400], when: '!libre',
        verbs: { look: ['o:nounou4.regard'], talk: ['u:nounou4.salut', { talk: 'nounou4' }] },
        items: { dessins: ['u:nounou4.dessins'], certificat: ['u:nounou4.certificat'], bras: ['u:nounou4.bras'], bonde_lue: ['u:nounou4.bonde'], brevet: ['u:nounou.brevet'], page: ['u:nounou.page'], plaque: ['u:nounou.plaque'], etiquettes: ['u:nounou.etiquettes'], _: ['u:nounou.objet'] },
      },
    ],
  },

  pont: {
    music: 'phare', walk: [900, 1240, 1300, 1390], depth: [0.7, 0.8], enter: { rivet3: [1180, 1360] },
    actors: { loic: { rig: 'loic', at: [1760, 1350], scale: 0.8, head: 780, dress: LIBRE_LOIC }, nounou: { rig: 'nounou', at: [560, 1390], scale: 0.68, head: 780, shadow: 370, dress: TENDRE } },
    props: [{ image: 'pavillon' }], labels: [], hotspots: [],
  },

  mer: {
    music: 'bal', walk: [260, 1190, 2420, 1405], depth: [0.6, 0.8], enter: { pont: [1000, 1390] },
    actors: {
      barnabe: { rig: 'barnabe', at: [470, 1350], scale: 0.64, head: 580 },
      solange: { rig: 'solange', at: [760, 1205], scale: 0.5, head: 520 },
      rose: { rig: 'rose', at: [1290, 1380], scale: 0.76, head: 540 },
      loic: { rig: 'loic', at: [1580, 1370], scale: 0.72, head: 700, dress: [{ piece: 'coussin-ventre', hide: true }, { piece: 'coussin-dos', hide: true }, { piece: 'coussin-bras', hide: true }, { piece: 'casque', hide: true }] },
      gaetan: { rig: 'gaetan', at: [1890, 1300], scale: 0.62, head: 690 },
      nounou: { rig: 'nounou', at: [2280, 1385], scale: 0.52, head: 600, shadow: 300, dress: TENDRE },
    },
    props: [{ image: 'drapeau_vert' }, { image: 'baignoire_mer' }, { image: 'bocal', when: 'bocal' }],
    labels: acte1.plage!.labels,
    hotspots: [
      { id: 'mer6', rect: [990, 750, 720, 230], stand: [960, 1390], verbs: { look: ['o:mer6.regard'], use: ['o:mer6.nager'] }, items: { etiquettes: ['o:mer6.etiquette'], _: ['o:mer6.objet'] } },
      { id: 'barnabe6', rect: [320, 800, 290, 550], stand: [930, 1390], verbs: { look: ['o:barnabe6.regard'], talk: [vary('barnabe6', ['b:barnabe6.un'], ['b:barnabe6.deux'], ['b:barnabe6.trois'])] }, items: { _: ['b:barnabe.objet'] } },
      { id: 'solange6', rect: [690, 640, 160, 320], stand: [930, 1390], verbs: { look: ['o:solange6.regard'], talk: [vary('solange6', ['s:solange6.un'], ['s:solange6.deux'])] }, items: { _: ['s:solange.objet'] } },
      { id: 'loic6', rect: [1480, 780, 210, 590], stand: [1010, 1400], verbs: { look: ['o:loic6.regard'], talk: [vary('loic6', ['l:loic6.un'], ['l:loic6.deux'])] }, items: { _: ['l:loic.objet'] } },
      { id: 'gaetan6', rect: [1770, 640, 230, 560], stand: [1730, 1400], verbs: { look: ['o:gaetan6.regard'], talk: [vary('gaetan6', ['g:gaetan6.un'], ['g:gaetan6.deux'])] }, items: { brevet: ['g:gaetan6.brevet'], _: ['g:gaetan.objet'] } },
      { id: 'nounou6', rect: [2080, 760, 340, 620], stand: [1900, 1400], verbs: { look: ['o:nounou6.regard'], talk: [vary('nounou6', ['u:nounou6.un'], ['u:nounou6.deux'])] }, items: { _: ['u:nounou.objet'] } },
      { id: 'rose6', rect: [1190, 1000, 210, 380], stand: [1010, 1400], verbs: { look: ['o:rose6.regard'], talk: [vary('rose6', ['r:rose6.un'], ['r:rose6.deux'])] }, items: { recu: fin, etiquettes: ['r:rose6.etiquettes'], page: ['r:rose6.page'], _: ['r:rose6.objet'] } },
    ],
  },
};

export const items: Record<string, ItemSpec> = {
  dessins: { look: ['o:dessins.regard'] },
  bras: { look: ['o:bras.regard'], use: ['o:bras.serrer'] },
  certificat: { look: ['o:certificat.regard'] },
  coussins: { look: ['o:coussins.regard'], use: ['o:coussins.asseoir'] },
};

export const combos: Record<string, Step[]> = {
  'bras+dessins': ['o:combo.bras_dessins'], 'bras+recu': ['o:combo.bras_recu'],
  'dessins+_': ['o:combo.papier'], 'bras+_': ['o:combo.bras'], 'certificat+_': ['o:combo.papier'], 'coussins+_': ['o:combo.coussins'],
};

export const dialogues: Record<string, Dialogue> = {
  barnabe3: {
    with: 'barnabe',
    choices: [
      { id: 'suivre', when: 'compteur_vu & !suivre', steps: ['o:barnabe3.q_suivre', 'b:barnabe3.r_suivre', { set: 'suivre' }, { note: 'suivre' }, { talk: null }] },
      { id: 'tombe', steps: ['o:barnabe3.q_tombe', 'b:barnabe3.r_tombe'] },
      { id: 'rose', steps: ['o:barnabe3.q_rose', 'b:barnabe3.r_rose'] },
      { id: 'robots', steps: ['o:barnabe3.q_robots', 'b:barnabe3.r_robots'] },
    ],
  },
  tampon3: {
    with: 'tampon',
    choices: [
      { id: 'sortir', when: '!libre', steps: ['o:tampon3.q_sortir', 't:tampon3.r_sortir', 't:tampon3.r_preuves', { note: 'preuves' }] },
      { id: 'genou', when: 'genou_su & !bras', steps: ['o:tampon3.q_genou', 't:tampon3.r_genou', { set: 'bras' }, { give: 'bras' }, { note: 'bras' }] },
      { id: 'troiscents', steps: ['o:tampon3.q_300', 't:tampon3.r_300'] },
      { id: 'quittance', steps: ['o:tampon3.q_quittance', 't:tampon3.r_quittance'] },
    ],
  },
  loic4: {
    with: 'loic',
    choices: [
      { id: 'ordre', when: 'dessins & !ordre', steps: ['o:loic4.q_ordre', 'l:loic4.r_ordre', { sfx: 'soupir' }, 'o:loic4.ordre', 'l:loic4.ordre2', 'u:loic4.ordre3', { set: 'ordre' }, { note: 'ordre' }] },
      { id: 'genou', when: '!genou_su', steps: ['o:loic4.q_genou', 'l:loic4.r_genou', { set: 'genou_su' }, { note: 'genou_su' }] },
      { id: 'ongles', when: '!dessins', steps: ['o:loic4.q_ongles', 'l:loic4.r_ongles', { note: 'ongles' }] },
      { id: 'ferme', steps: ['o:loic4.q_ferme', 'l:loic4.r_ferme'] },
    ],
  },
  nounou4: {
    with: 'nounou',
    choices: [
      { id: 'formulaire', when: `${PREUVES} & ordre`, steps: [...formulaire, { talk: null }] },
      { id: 'preuves', when: '!soupirs | !has:dessins | !has:certificat | !ordre', steps: ['o:nounou4.q_preuves', 'u:nounou4.r_preuves'] },
      { id: 'vous', steps: ['o:nounou4.q_vous', 'u:nounou4.r_vous'] },
      { id: 'soupe', steps: ['o:nounou4.q_soupe', 'u:nounou4.r_soupe'] },
    ],
  },
  rivet3: {
    with: 'rivet',
    choices: [
      { id: 'mer', steps: ['o:rivet3.q_mer', 'v:rivet3.r_mer', { note: 'entonnoir' }] },
      { id: 'bateau', when: 'libre', steps: ['o:rivet3.q_bateau', 'v:rivet3.r_bateau'] },
      { id: 'bras', steps: ['o:rivet3.q_bras', 'v:rivet3.r_bras'] },
    ],
  },
  loic3: {
    with: 'loic',
    choices: [
      { id: 'embarquer', when: PRET, steps: ['o:loic3.q_embarquer', ...remontee] },
      { id: 'coussins', when: 'trous & !coussins', steps: ['o:loic3.q_coussins', 'l:loic3.r_coussins', { set: 'coussins' }, { give: 'coussins' }, { note: 'coussins' }] },
      { id: 'mere', when: 'corne & !colere', steps: ['o:loic3.q_mere', 'l:loic3.r_mere', 'l:loic3.r_mere2', { set: 'colere' }, { note: 'colere' }] },
      { id: 'mere2', when: 'colere & !pardon', steps: ['o:loic3.q_mere2', 'l:loic3.r_mere3', { note: 'compter' }] },
      { id: 'apres', when: 'sac', steps: ['o:loic3.q_apres', 'l:loic3.r_apres'] },
      { id: 'gravite', steps: ['o:loic3.q_libre', 'l:loic3.r_libre'] },
    ],
  },
  corne3: {
    with: 'rose',
    choices: [
      {
        id: 'fils', lie: 'fils', when: '!fils_dit',
        steps: [si('pardon', ['o:corne3.vrai', { lie: 'fils' }, 'r:corne3.moins', 'o:corne3.moins2', { set: 'fils_dit' }, 'r:corne3.rentre'], [{ mood: 'mensonge' }, 'o:corne3.faux', { mood: 'poli' }, 'r:corne3.vent', { lie: 'fils' }, { note: 'demander' }, { talk: null }])],
      },
      { id: 'meteo', when: '!fils_dit', steps: ['o:corne3.meteo', 'r:corne3.meteo2'] },
      { id: 'oui', lie: 'rentre', when: 'fils_dit', steps: [{ mood: 'mensonge' }, 'o:corne3.ououou', { mood: 'poli' }, 'r:corne3.question'] },
      { id: 'demande', when: 'fils_dit & !sac', steps: ['o:corne3.demande', 'r:corne3.demande2', { note: 'sac_su' }, { talk: null }] },
      {
        id: 'passe', when: 'fils_dit & sac',
        steps: ['o:corne3.passe', 'r:corne3.apres', 'o:corne3.sen_va', 'n:corne3.silence', 'r:corne3.chaine', { set: 'verite' }, { sfx: 'harpe' }, 'n:corne3.descend', { note: 'verite' }, { talk: null }],
      },
    ],
  },
  cote: {
    with: 'odilon',
    choices: [
      { id: 'vidange', steps: ['o:cote.vidange', 'o:cote.vidange2'] },
      { id: 'remplissage', steps: ['o:cote.remplissage', { sfx: 'clic' }, { lose: 'bonde_lue' }, { set: 'accrochee' }, 'o:cote.accrochee', { note: 'accrochee' }, { talk: null }] },
    ],
  },
};
