/** Acte 3 : laisser venir mercredi. Trois preuves, un âge, une corde, un coup de cloche. */
import type { Dialogue, ItemSpec, SceneSpec, StartSpec, Step } from '@odilon/engine/core';
import { keep, scenes as village } from './village.ts';
import { scenes as acte2 } from './acte2.ts';

const PREUVES = 'clause & has:total & has:buvard_marque & has:bougies';
const MORCEAUX = 'has:echarpe & has:ruban & has:ficelle & has:tablier';
/** Quand les preuves sont réunies, il ne manque plus que des témoins. */
const pret: Step = { if: `${PREUVES} & !temoins`, then: ['o:temoins.1', 'o:temoins.2', { set: 'temoins' }, { note: 'temoins' }] };
/** Le battant pendu et la corde nouée : le ciel pâlit. */
const aube: Step = { if: 'pose & noue', then: [{ set: 'aube' }, 'n:aube.ciel', 'g:aube.sonnez', 'o:aube.promis', { note: 'promis' }] };
const nouer: Step[] = [{
  if: 'noue', then: ['o:corde3.solide'],
  else: [{
    if: MORCEAUX,
    then: ['o:corde3.nouer', { sfx: 'papier' }, { lose: 'echarpe' }, { lose: 'ruban' }, { lose: 'ficelle' }, { lose: 'tablier' }, { set: 'noue' }, 'o:corde3.quatre', aube],
    else: ['o:corde3.court', { note: 'morceaux' }],
  }],
}];
const fin: Step[] = [
  'g:finale.compte', 'g:finale.dois', 'm:finale.demain', 'g:finale.dormir', 'l:finale.avance', 'n:finale.rire',
  'o:finale.recu', 'q:finale.tube', 'p:finale.lettre', 'h:finale.date', 'h:finale.lit', 'h:finale.brioche', 'm:finale.statue',
  'e:finale.raison', 'o:finale.samedi', { dark: true }, { sfx: 'tictac' }, 'n:finale.montre', { go: 'arret3' }, { dark: false },
  'b:epilogue.bus', 'o:epilogue.jour', 'b:epilogue.gilet', 'b:epilogue.halte', { mood: 'poli' }, 'c:epilogue.chevre', { sfx: 'pneumatique' },
  'q:epilogue.dossier', 'q:epilogue.boite', 'o:epilogue.zero', 'q:epilogue.note', 'o:epilogue.fin', { end: true },
];

export const depart: StartSpec = {
  scene: 'place4', from: 'bal', flags: ['soir'], items: ['battant', 'montre_arretee'],
  script: ['g:veille.assis', 'b:veille.faire', 'o:veille.contrat', { sfx: 'pneumatique' }, 'q:veille.etiquettes', 'q:veille.note', { give: 'etiquettes' }, { note: 'veille' }],
};

export const scenes: Record<string, SceneSpec> = {
  place4: {
    ...village.place!, art: 'place', night: 'soir', dusk: 0.66, music: 'nuit',
    enter: { bal: [1240, 1330], auberge3: [2280, 1180], fournil3: [500, 1290], poste3: [1640, 1220], mairie3: [1440, 1220], beffroi3: [1208, 1160] },
    actors: {
      ernestine: { rig: 'ernestine', at: [300, 1330], scale: 0.6, head: 610, when: 'ernestine' },
      chevre: { rig: 'chevre', at: [560, 1370], scale: 0.6, head: 270, when: 'ernestine', dress: [{ piece: 'papier', hide: true }] },
      honorine: { rig: 'honorine', at: [1030, 1250], scale: 0.58, head: 680, when: 'aveux', dress: [{ piece: 'tablier', hide: true, when: 'tablier' }] },
      maire: { rig: 'maire', at: [1450, 1255], scale: 0.57, head: 590, when: 'aveux', dress: [{ piece: 'echarpe', hide: true, when: 'echarpe' }] },
      philibert: { rig: 'philibert', at: [1670, 1215], scale: 0.56, head: 650, when: 'aveux' },
      grimbert: { rig: 'grimbert', at: [1990, 1300], scale: 0.62, head: 620 },
      barnabe: { rig: 'barnabe', at: [2470, 1310], scale: 0.56, head: 640 },
    },
    props: [{ image: 'statue_nue' }, { image: 'ruban_pied', when: '!ruban' }, { image: 'fleches', when: '!aveux' }, { image: 'lampions', top: true }],
    labels: [...village.place!.labels, { key: 'panneau.mairie', at: [1532, 650], size: 44, width: 180, angle: 2, when: '!aveux' }, { key: 'panneau.poste', at: [1532, 762], size: 44, width: 180, angle: -2, when: '!aveux' }],
    hotspots: [
      ...keep('place', 'horloge'),
      { id: 'fournil_nuit', rect: [0, 440, 520, 330], stand: [500, 1290], when: '!aveux', verbs: { look: ['o:nuit3.lumiere'], use: [{ go: 'fournil3' }] }, items: { _: ['o:boulangerie.objet'] } },
      { id: 'mairie_nuit', rect: [1390, 596, 260, 104], stand: [1440, 1220], when: '!aveux', verbs: { look: ['o:nuit3.mairie'], use: [{ go: 'mairie3' }] }, items: { _: ['o:fleches.objet'] } },
      { id: 'poste_nuit', rect: [1410, 708, 270, 110], stand: [1640, 1220], when: '!aveux', verbs: { look: ['o:nuit3.poste'], use: [{ go: 'poste3' }] }, items: { _: ['o:fleches.objet'] } },
      { id: 'auberge_nuit', rect: [2170, 750, 220, 370], stand: [2280, 1180], when: '!aveux', verbs: { look: ['o:pauberge.regard'], use: [{ go: 'auberge3' }] }, items: { _: ['o:pauberge.objet'] } },
      {
        id: 'beffroi_nuit', rect: [1140, 690, 186, 440], stand: [1208, 1160],
        verbs: { look: ['o:nuit3.beffroi'], use: [{ if: 'aveux', then: [{ go: 'beffroi3' }], else: ['o:nuit3.pasencore', { note: 'veille' }] }] },
        items: { battant: [{ if: 'aveux', then: ['o:nuit3.monter'], else: ['o:nuit3.pasencore', { note: 'veille' }] }], _: ['o:pbeffroi.objet'] },
      },
      {
        id: 'statue3', rect: [670, 560, 260, 570], stand: [980, 1330],
        verbs: {
          look: ['o:statue3.regard'],
          take: [{ if: 'ruban', then: ['o:statue3.plus'], else: [{ if: 'aveux', then: ['o:statue3.ruban', { set: 'ruban' }, { give: 'ruban' }], else: ['o:statue3.laisser'] }] }],
        },
        items: { _: ['o:statue2.objet'] },
      },
      {
        id: 'contrat', rect: [1810, 960, 130, 350], stand: [1700, 1370],
        verbs: { look: ['o:contrat.regard', 'g:contrat.public', { set: 'contrat_vu' }, { note: 'contrat3' }], take: ['g:contrat.prendre'] },
        items: {
          lunettes: [{ if: 'clause', then: ['o:contrat.deja'], else: ['o:contrat.lunettes', 'o:contrat.lire', 'g:contrat.exact', 'o:contrat.toute', { set: 'clause' }, { note: 'clause' }, pret] }],
          etiquettes: ['g:contrat.etiquette'], _: ['g:contrat.objet'],
        },
      },
      {
        id: 'grimbert4', rect: [1940, 700, 220, 600], stand: [1700, 1370],
        verbs: { look: ['o:grimbert4.regard'], talk: ['g:grimbert4.salut', { talk: 'grimbert4' }] },
        items: { battant: ['g:grimbert4.battant'], montre_arretee: ['g:grimbert.montre'], total: ['o:grimbert4.troptot'], buvard_marque: ['o:grimbert4.troptot'], bougies: ['o:grimbert4.troptot'], etiquettes: ['g:grimbert.etiquettes'], _: ['g:grimbert.objet'] },
      },
      {
        id: 'barnabe4', rect: [2350, 690, 210, 620], stand: [2250, 1380],
        verbs: { look: ['o:barnabe4.regard'], talk: ['b:barnabe4.salut', { talk: 'barnabe4' }] },
        items: { battant: ['b:barnabe4.battant'], etiquettes: ['b:barnabe.etiquettes'], montre_arretee: ['b:barnabe.montre_ok'], _: ['b:barnabe.objet'] },
      },
      {
        id: 'ernestine4', rect: [190, 780, 240, 550], stand: [760, 1390], when: 'ernestine',
        verbs: { look: ['o:ernestine4.regard'], talk: ['e:ernestine4.parle'] },
        items: { centaines: ['o:ernestine4.compter', 'e:ernestine4.chevres', 'e:ernestine4.somme', 'c:ernestine4.chevre', { lose: 'centaines' }, { give: 'total' }, 'o:ernestine4.total', { note: 'total' }, pret], battant: ['e:ernestine.battant', 'o:ernestine.battant2'], _: ['e:ernestine.objet'] },
      },
      { id: 'chevre4', rect: [440, 1120, 230, 250], stand: [760, 1390], when: 'ernestine', verbs: { look: ['o:chevre4.regard'], talk: ['c:chevre4.parle'] }, items: { total: ['o:chevre4.papier'], _: ['o:chevre4.objet'] } },
      {
        id: 'honorine4', rect: [940, 600, 190, 650], stand: [820, 1370], when: 'aveux',
        verbs: { look: ['o:honorine4.regard'], talk: [{ if: 'tablier', then: ['h:honorine4.fait'], else: ['o:honorine4.demande', 'h:honorine4.tablier', { set: 'tablier' }, { give: 'tablier' }] }] },
        items: { _: ['h:honorine4.objet'] },
      },
      {
        id: 'maire4', rect: [1330, 640, 250, 620], stand: [1200, 1370], when: 'aveux',
        verbs: { look: ['o:maire4.regard'], talk: [{ if: 'echarpe', then: ['m:maire4.fait'], else: ['o:maire4.demande', 'm:maire4.echarpe', { set: 'echarpe' }, { give: 'echarpe' }] }] },
        items: { lunettes: ['m:maire4.lunettes'], _: ['m:maire4.objet'] },
      },
      {
        id: 'philibert4', rect: [1585, 580, 200, 640], stand: [1500, 1385], when: 'aveux',
        verbs: { look: ['o:philibert4.regard'], talk: [{ if: 'ficelle', then: ['p:philibert4.fait'], else: ['o:philibert4.demande', 'p:philibert4.ficelle', { set: 'ficelle' }, { give: 'ficelle' }] }] },
        items: { _: ['p:philibert4.objet'] },
      },
    ],
  },

  auberge3: {
    ...village.auberge!, art: 'auberge', night: 'soir', music: 'nuit',
    enter: { place4: [2230, 1260] },
    actors: { celestine: village.auberge!.actors.celestine! },
    props: [{ image: 'corde_harpe' }, { image: 'fenetre_nuit' }],
    hotspots: [
      ...keep('auberge', 'cheminee', 'fenetre'),
      { id: 'sortie_auberge3', rect: [2070, 440, 360, 660], stand: [2230, 1260], verbs: { look: ['o:sortie.regard'], use: [{ go: 'place4' }] }, items: { _: ['o:sortie.objet'] } },
      { id: 'harpe3', rect: [1120, 625, 370, 570], stand: [1500, 1270], verbs: { look: ['o:harpe3.regard'] }, items: { _: ['o:harpe.objet'] } },
      {
        id: 'encoches3', rect: [890, 180, 360, 440], stand: [1500, 1270],
        verbs: { look: ['o:encoches3.regard', { note: 'encoches3' }], use: [{ if: 'compte', then: ['o:encoches3.deja'], else: ['o:encoches3.compter', { note: 'encoches3' }] }] },
        items: {
          etiquettes: ['o:encoches3.cent', { dark: true }, { sfx: 'tictac' }, 'n:encoches3.nuit', { dark: false }, 'o:encoches3.total', { set: 'compte' }, { lose: 'etiquettes' }, { give: 'centaines' }, 'o:encoches3.addition', { note: 'addition' }],
          _: ['o:encoches.objet'],
        },
      },
      {
        id: 'celestine3b', rect: [640, 420, 380, 930], stand: [1290, 1370],
        verbs: { look: ['o:celestine4.regard'], talk: ['l:celestine4.salut', { talk: 'celestine4' }] },
        items: { centaines: ['l:celestine4.centaines'], total: ['l:celestine4.total'], etiquettes: ['l:celestine4.etiquettes'], battant: ['l:celestine.battant'], _: ['l:celestine.objet'] },
      },
    ],
  },

  poste3: {
    ...acte2.poste!, art: 'poste', night: 'soir', dusk: 0.8, music: 'nuit', enter: { place4: [2250, 1270] },
    hotspots: [
      { id: 'sortie_poste3', rect: [2120, 490, 330, 610], stand: [2250, 1260], verbs: { use: [{ go: 'place4' }] }, items: { _: ['o:sortie.objet'] } },
      ...keep(acte2.poste!, 'boite', 'tuyau', 'affiche'),
      { id: 'casiers3', rect: [730, 170, 780, 520], stand: [1150, 1250], verbs: { look: ['o:casiers3.regard'] }, items: { _: ['p:casiers.objet'] } },
      {
        id: 'tampon', rect: [690, 700, 190, 130], stand: [800, 1250],
        verbs: {
          look: ['o:tampon.regard', { note: 'tampon' }],
          take: [{ if: 'buvard', then: ['o:tampon.pris'], else: ['o:tampon.prendre', 'p:tampon.buvard', { set: 'buvard' }, { give: 'buvard' }, { note: 'buvard' }] }],
        },
        items: { _: ['o:tampon.objet'] },
      },
      {
        id: 'philibert5', rect: [1520, 330, 320, 1010], stand: [2130, 1380],
        verbs: { look: ['o:philibert5.regard'], talk: ['p:philibert5.salut', { talk: 'philibert5' }] },
        items: { buvard: ['p:philibert5.vide'], buvard_marque: ['p:philibert5.marque'], etiquettes: ['p:philibert.deuxieme'], battant: ['p:philibert5.battant'], _: ['p:philibert.objet'] },
      },
    ],
  },

  fournil3: {
    ...acte2.fournil!, art: 'fournil', night: 'soir', dusk: 0.8, music: 'nuit', enter: { place4: [400, 1290] },
    props: [], labels: [],
    hotspots: [
      { id: 'sortie_fournil3', rect: [100, 490, 330, 610], stand: [330, 1250], verbs: { use: [{ go: 'place4' }] }, items: { _: ['o:sortie.objet'] } },
      { id: 'four3', rect: [2060, 560, 440, 420], stand: [2200, 1290], verbs: { look: ['o:four3.regard'] }, items: { _: ['o:cheminee.objet'] } },
      { id: 'gateau3', rect: [1040, 260, 290, 300], stand: [1180, 1300], verbs: { look: ['o:gateau3.regard'], take: ['h:gateau.prendre'] }, items: { _: ['o:gateau.objet'] } },
      {
        id: 'farine3', rect: [436, 870, 300, 300], stand: [640, 1270],
        verbs: {
          look: ['o:farine3.regard', { note: 'sac' }],
          take: [{ if: 'has:farine | has:buvard_marque', then: ['o:farine3.assez'], else: ['o:farine3.prendre', { give: 'farine' }] }],
          use: [{ if: 'has:bougies', then: ['o:farine3.vide'], else: ['o:farine3.fouiller', 'h:farine3.levure', { set: 'fouille' }, { note: 'sac' }] }],
        },
        items: { _: ['o:farine.objet'] },
      },
      {
        id: 'honorine5', rect: [1610, 300, 400, 1040], stand: [1440, 1390],
        verbs: { look: ['o:honorine5.regard'], talk: ['h:honorine5.salut', { talk: 'honorine5' }] },
        items: { bougies: ['h:honorine5.bougies'], farine: ['h:honorine5.farine'], battant: ['h:honorine5.battant'], etiquettes: ['h:honorine.etiquettes'], _: ['h:honorine.objet'] },
      },
    ],
  },

  mairie3: {
    ...acte2.mairie!, art: 'mairie', night: 'soir', dusk: 0.8, music: 'nuit', enter: { place4: [400, 1290] },
    hotspots: [
      { id: 'sortie_mairie3', rect: [100, 490, 330, 610], stand: [330, 1250], verbs: { use: [{ go: 'place4' }] }, items: { _: ['o:sortie.objet'] } },
      ...keep(acte2.mairie!, 'portrait', 'calendrier', 'classeurs'),
      { id: 'bureau3', rect: [730, 600, 860, 610], stand: [1180, 1290], verbs: { look: ['o:bureau3.regard'] }, items: { _: ['o:bureau.objet'] } },
      {
        id: 'maire5', rect: [1940, 440, 430, 920], stand: [1650, 1390],
        verbs: { look: ['o:maire5.regard'], talk: ['m:maire5.salut', { talk: 'maire5' }] },
        items: { lunettes: ['m:maire5.gardez'], battant: ['m:maire5.battant'], etiquettes: ['m:maire5.etiquette'], montre_arretee: ['m:maire5.montre'], _: ['m:maire.objet'] },
      },
    ],
  },

  beffroi3: {
    ...village.beffroi!, art: 'beffroi', night: '!aube', dusk: 0.8, music: 'nuit', enter: { place4: [720, 1290] },
    props: [{ image: 'battant_pose', when: 'pose' }, { image: 'corde_reparee', when: 'noue' }],
    hotspots: [
      ...keep('beffroi', 'devise'),
      {
        id: 'vue3', rect: [180, 170, 560, 740], stand: [740, 1200],
        verbs: {
          look: [{ if: 'aube', then: ['o:vue3.aube'], else: ['o:vue3.nuit'] }],
          use: [{
            if: 'aube',
            then: [
              'o:vue3.appel', 'n:vue3.montent', 'h:vue3.nous', 'p:vue3.ensemble', 'b:vue3.vingt', 'm:vue3.regarde', { dark: true }, { sfx: 'cloche' }, 'n:vue3.sonne', { sfx: 'cloche' },
              { set: 'mercredi' }, { go: 'place5' }, { dark: false }, 'n:mercredi.horloge', 'g:mercredi.dette', 'l:mercredi.note', 'g:mercredi.une', 'l:mercredi.preuve', { note: 'facture' },
            ],
            else: ['o:vue3.tot'],
          }],
        },
        items: { _: ['o:vue.objet'] },
      },
      {
        id: 'cloche3', rect: [1090, 236, 390, 670], stand: [1010, 1230],
        verbs: { look: [{ if: 'pose', then: ['o:cloche3.complete'], else: ['o:cloche3.vide'] }], use: [{ if: 'pose', then: ['o:cloche3.doucement'], else: ['o:cloche.toquer'] }] },
        items: { battant: ['o:cloche3.poser', { sfx: 'clic' }, { lose: 'battant' }, { set: 'pose' }, 'o:cloche3.retour', aube], _: ['o:cloche3.objet'] },
      },
      {
        id: 'corde3', rect: [1482, 236, 90, 560], stand: [1660, 1200],
        verbs: { look: [{ if: 'noue', then: ['o:corde3.solide'], else: ['o:corde3.regard', { note: 'morceaux' }] }], use: [{ if: 'aube', then: ['o:corde3.promis', { note: 'promis' }], else: ['o:corde3.pastirer'] }] },
        items: { echarpe: nouer, ruban: nouer, ficelle: nouer, tablier: nouer, _: ['o:corde.objet'] },
      },
      { id: 'escalier3', rect: [220, 1030, 400, 280], stand: [720, 1290], verbs: { look: ['o:escalier.regard'], use: [{ if: 'aube', then: ['o:escalier3.rester'], else: [{ go: 'place4' }] }] }, items: { _: ['o:escalier.objet'] } },
    ],
  },

  place5: {
    ...village.place!, art: 'place', night: undefined, music: 'bal',
    enter: { beffroi3: [1230, 1370] },
    actors: {
      ernestine: { rig: 'ernestine', at: [250, 1330], scale: 0.6, head: 610 },
      chevre: { rig: 'chevre', at: [480, 1375], scale: 0.6, head: 270, dress: [{ piece: 'papier', hide: true }] },
      honorine: { rig: 'honorine', at: [660, 1240], scale: 0.6, head: 700, dress: [{ piece: 'tablier', hide: true, when: 'tablier' }] },
      philibert: { rig: 'philibert', at: [930, 1215], scale: 0.57, head: 660 },
      maire: { rig: 'maire', at: [1500, 1240], scale: 0.58, head: 600, dress: [{ piece: 'echarpe', hide: true, when: 'echarpe' }] },
      grimbert: { rig: 'grimbert', at: [1850, 1320], scale: 0.64, head: 640 },
      celestine: { rig: 'celestine', at: [2180, 1270], scale: 0.6, head: 620 },
      barnabe: { rig: 'barnabe', at: [2450, 1310], scale: 0.56, head: 640 },
    },
    props: [{ image: 'statue_nue' }, { image: 'lampions' }],
    labels: [village.place!.labels[0]!, { key: 'panneau.mercredi_horloge', at: [1208, 522], size: 38, width: 150, angle: -2, color: '#2f6350', wear: 0.1 }, village.place!.labels[2]!],
    hotspots: [
      { id: 'horloge5', rect: [1070, 380, 276, 280], stand: [1230, 1330], verbs: { look: ['o:horloge5.regard'] }, items: { _: ['o:horloge.objet'] } },
      { id: 'village5', rect: [130, 580, 960, 700], stand: [1180, 1370], verbs: { look: ['o:village5.regard'], talk: ['h:village5.parle'] }, items: { _: ['h:village5.objet'] } },
      { id: 'maire6', rect: [1370, 640, 260, 600], stand: [1230, 1370], verbs: { look: ['o:maire6.regard'], talk: ['m:maire6.parle'] }, items: { _: ['m:maire6.objet'] } },
      {
        id: 'grimbert5', rect: [1650, 680, 350, 640], stand: [1480, 1390],
        verbs: { look: ['o:grimbert5.regard'], talk: ['g:grimbert5.parle'] },
        items: Object.fromEntries([['_', ['g:grimbert5.objet']], ...(['total', 'buvard_marque', 'bougies'] as const).map((p) => [p, [
          `o:preuves.${p}`, `g:preuves.${p}_non`, `${{ total: 'l', buvard_marque: 'p', bougies: 'h' }[p]}:preuves.${p}_oui`, { lose: p },
          { if: '!has:total & !has:buvard_marque & !has:bougies', then: fin, else: ['g:preuves.reste'] },
        ]])]) as { _: Step[] },
      },
      { id: 'celestine5', rect: [2040, 650, 290, 620], stand: [2020, 1390], verbs: { look: ['o:celestine5.regard'], talk: ['l:celestine5.parle'] }, items: { _: ['l:celestine5.objet'] } },
      { id: 'barnabe5', rect: [2340, 690, 210, 620], stand: [2240, 1395], verbs: { look: ['o:barnabe5.regard'], talk: ['b:barnabe5.parle'] }, items: { _: ['b:barnabe5.objet'] } },
    ],
  },

  arret3: {
    music: 'arret', art: 'arret', walk: [1250, 1250, 2340, 1400], depth: [0.74, 0.86], enter: { place5: [1880, 1330] },
    actors: {
      barnabe: { rig: 'barnabe', at: [1400, 1310], scale: 0.76, head: 850 },
      chevre: { rig: 'chevre', at: [1300, 446], scale: 0.8, head: 340, dress: [{ piece: 'papier', hide: true }] },
    },
    props: [{ image: 'bus' }],
    labels: [
      { key: 'panneau.vers_mer', at: [550, 642], size: 44, width: 440 },
      { key: 'panneau.bus', at: [1802, 396], size: 52, width: 128, arc: -5, wear: 0.35 },
      { key: 'panneau.aujourdhui', at: [1802, 442], size: 25, width: 108, arc: 7, color: '#2f6350' },
      { key: 'lieu.sursis', at: [1799, 585], size: 30, width: 186, angle: -2, wear: 0.3 },
    ],
    hotspots: [],
  },
};

export const items: Record<string, ItemSpec> = {
  centaines: { look: ['o:centaines.regard'] },
  total: { look: ['o:total.regard'] },
  farine: { look: ['o:farine3.sachet'] },
  buvard: { look: ['o:buvard.regard'] },
  buvard_marque: { look: ['o:buvard.marque'] },
  bougies: { look: ['o:bougies.regard'], use: ['o:bougies.souffler'] },
  echarpe: { look: ['o:morceaux.echarpe'] },
  ruban: { look: ['o:morceaux.ruban'] },
  ficelle: { look: ['o:morceaux.ficelle'] },
  tablier: { look: ['o:morceaux.tablier'] },
};

const ensemble: Step[] = ['o:combo3.ensemble', { note: 'morceaux' }];
export const combos: Record<string, Step[]> = {
  'buvard+farine': ['o:combo3.saupoudrer', { lose: 'farine' }, { lose: 'buvard' }, { give: 'buvard_marque' }, 'o:combo3.cercles', { note: 'cercles' }, pret],
  'echarpe+ruban': ensemble, 'echarpe+ficelle': ensemble, 'echarpe+tablier': ensemble, 'ficelle+ruban': ensemble, 'ficelle+tablier': ensemble, 'ruban+tablier': ensemble,
  'centaines+_': ['o:combo3.centaines'], 'total+_': ['o:combo3.total'], 'farine+_': ['o:combo3.farine'], 'buvard+_': ['o:combo3.buvard'], 'buvard_marque+_': ['o:combo3.preuve'], 'bougies+_': ['o:combo3.bougies'],
  'echarpe+_': ['o:combo3.morceau'], 'ruban+_': ['o:combo3.morceau'], 'ficelle+_': ['o:combo3.morceau'], 'tablier+_': ['o:combo3.morceau'],
};

export const dialogues: Record<string, Dialogue> = {
  grimbert4: {
    with: 'grimbert',
    choices: [
      { id: 'nuits', steps: ['o:grimbert4.q_nuits', 'g:grimbert4.r_nuits', { note: 'une_nuit' }] },
      { id: 'argent', steps: ['o:grimbert4.q_argent', 'g:grimbert4.r_argent'] },
      { id: 'dormir', steps: ['o:grimbert4.q_dormir', 'g:grimbert4.r_dormir'] },
    ],
  },
  barnabe4: {
    with: 'barnabe',
    choices: [
      { id: 'ernestine', when: 'compte & !ernestine', steps: ['o:barnabe4.q_ernestine', 'b:barnabe4.r_ernestine', 'o:barnabe4.q_ouvrir', 'b:barnabe4.r_ouvrir', { sfx: 'porte' }, { set: 'ernestine' }, 'e:barnabe4.entre', 'c:barnabe4.chevre', 'e:barnabe4.sortie'] },
      { id: 'age', steps: ['o:barnabe4.q_age', { if: 'aveux', then: ['b:barnabe4.r_age2'], else: ['b:barnabe4.r_age'] }] },
      { id: 'sac', steps: ['o:barnabe4.q_sac', 'b:barnabe4.r_sac'] },
    ],
  },
  celestine4: {
    with: 'celestine',
    choices: [
      { id: 'encoches', steps: ['o:celestine4.q_encoches', 'l:celestine4.r_encoches', 'l:celestine4.r_dors', { note: 'encoches3' }] },
      { id: 'note', steps: ['o:celestine4.q_note', 'l:celestine4.r_note', { note: 'une_nuit' }] },
      { id: 'compter', when: 'has:centaines', steps: ['o:celestine4.q_compter', 'l:celestine4.r_compter', { note: 'addition' }] },
    ],
  },
  philibert5: {
    with: 'philibert',
    choices: [
      { id: 'tampon', steps: ['o:philibert5.q_tampon', 'p:philibert5.r_tampon', { note: 'tampon' }] },
      { id: 'lettre', steps: ['o:philibert5.q_lettre', 'p:philibert5.r_lettre'] },
      { id: 'encre', when: 'has:buvard', steps: ['o:philibert5.q_encre', 'p:philibert5.r_encre', { note: 'buvard' }] },
    ],
  },
  maire5: {
    with: 'maire',
    choices: [
      {
        id: 'lunettes', when: 'contrat_vu & !clause & !has:lunettes', steps: ['o:maire5.q_lunettes', 'm:maire5.r_lunettes', { if: 'has:etiquettes', then: ['o:maire5.promesse', 'm:maire5.donne', { give: 'lunettes' }], else: ['o:maire5.parole', 'm:maire5.donne', { give: 'lunettes' }] }],
      },
      { id: 'contrat', steps: ['o:maire5.q_contrat', 'm:maire5.r_contrat', { note: 'contrat3' }] },
      { id: 'peur', steps: ['o:maire5.q_peur', 'm:maire5.r_peur'] },
    ],
  },
  honorine5: {
    with: 'honorine',
    choices: [
      { id: 'sac', when: 'fouille & !has:bougies', steps: ['o:honorine5.q_sac', 'h:honorine5.r_sac', { talk: 'bougies' }] },
      { id: 'demain', steps: ['o:honorine5.q_demain', 'h:honorine5.r_demain'] },
      { id: 'temoin', when: 'temoins', steps: ['o:honorine5.q_temoin', 'h:honorine5.r_temoin', { talk: 'age3' }] },
    ],
  },
  bougies: {
    with: 'honorine',
    choices: [
      { id: 'levure', lie: 'non', steps: [{ mood: 'mensonge' }, 'o:bougies.faux', { mood: 'poli' }, 'h:bougies.faux_r'] },
      { id: 'quarante', steps: ['o:bougies.quarante', 'h:bougies.quarante_r'] },
      { id: 'fete', steps: ['o:bougies.fete', 'h:bougies.fete_r', 'h:bougies.fete_r2', { give: 'bougies' }, { note: 'bougies' }, { talk: null }, pret] },
    ],
  },
  age3: {
    with: 'honorine',
    choices: [
      { id: 'trenteneuf', lie: 'age', steps: [{ mood: 'mensonge' }, 'o:age.faux', { mood: 'poli' }, 'h:age3.oeufs', { lie: 'age' }] },
      { id: 'pasage', steps: ['o:age.bien', 'h:age3.pasage'] },
      {
        id: 'premiere', steps: [
          'o:age3.premiere', 'h:age3.silence', 'h:age3.dit', { set: 'aveux' }, 'h:age3.leger', { go: 'place4' }, 'n:age3.crie', 'p:age3.philibert', 'b:age3.barnabe', 'm:age3.maire', 'g:age3.grimbert',
          'o:age3.corde', { note: 'morceaux' },
        ],
      },
    ],
  },
};
