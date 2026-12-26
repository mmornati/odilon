/** Acte 2 : un village de coupables. Quatre aveux dans l'ordre que l'on veut, puis une répétition du bal. */
import type { Dialogue, ItemSpec, LieSpec, SceneSpec, StartSpec, Step } from '@odilon/engine/core';
import { keep, scenes as village } from './village.ts';

const TOUS = 'aveu_h & aveu_b & aveu_m & aveu_p';
/** Après chaque aveu : au quatrième, le Bureau perd patience. */
const signe = (flag: string, note: string): Step[] => [
  { sfx: 'papier' }, { set: flag }, { note },
  { if: TOUS, then: [{ sfx: 'pneumatique' }, 'q:quatre.un', 'q:quatre.note', 'o:quatre.accord', { lose: 'aveux' }, { note: 'reunir' }] },
];

export const depart: StartSpec = {
  scene: 'auberge2', from: 'lit',
  items: ['sandwich', 'etiquettes', 'coupe_oeuf_accorde', 'miettes', 'montre_arretee'],
  script: ['o:reveil.inventaire', 'o:reveil.mures', { sfx: 'pneumatique' }, 'q:reveil.formulaire', 'q:reveil.note', { give: 'aveux' }, 'l:reveil.pas', 'l:reveil.quatre', 'o:reveil.quatre2', { note: 'aveu' }],
};

/** Le bal : les quatre coupables au même endroit, pour la première fois. */
const bal: Step[] = [
  { lose: 'etiquettes' }, 'p:invite.porte', { dark: true }, { sfx: 'pas' }, 'n:invite.nuit', { go: 'place3' }, { dark: false }, { sfx: 'harpe' },
  'l:bal.joue', 'm:bal.discours', 'o:bal.annonce', 'h:bal.moi_h', 'p:bal.moi_p', 'b:bal.moi_b', 'm:bal.moi_m', 'o:bal.ligne', { note: 'ordre' }, { talk: 'ordre' },
];

export const scenes: Record<string, SceneSpec> = {
  auberge2: {
    ...village.auberge!, art: 'auberge', night: undefined,
    enter: { lit: [1290, 1370], place2: [2230, 1260] },
    props: [{ image: 'corde_harpe' }],
    hotspots: [
      ...keep('auberge', 'cheminee', 'encoches', 'fenetre'),
      {
        id: 'harpe2', rect: [1120, 625, 370, 570], stand: [1500, 1270],
        verbs: { look: ['o:harpe2.regard'], use: [{ sfx: 'harpe' }, 'l:harpe2.jouer'] },
        items: { coupe_oeuf_accorde: ['o:harpe.deja'], _: ['o:harpe.objet'] },
      },
      { id: 'sortie2', rect: [2070, 440, 360, 660], stand: [2230, 1260], verbs: { look: ['o:sortie.regard'], use: [{ go: 'place2' }] }, items: { _: ['o:sortie.objet'] } },
      {
        id: 'celestine2', rect: [640, 420, 380, 930], stand: [1290, 1370],
        verbs: { look: ['o:celestine.regard'], talk: ['l:celestine2.salut', { talk: 'celestine2' }] },
        items: {
          coupe_oeuf_accorde: [{
            if: 'musique', then: ['l:celestine2.encore'],
            else: [{ sfx: 'la' }, 'o:celestine2.la', 'l:celestine2.la2', { sfx: 'harpe' }, 'l:celestine2.joue', 'g:celestine2.grimbert', { set: 'musique' }, { note: 'musique' }],
          }],
          aveux: ['l:celestine2.aveux'], sandwich: ['l:celestine.sandwich'], demi_sandwich: ['l:celestine.sandwich'], etiquettes: ['l:celestine.etiquettes'],
          _: ['l:celestine.objet'],
        },
      },
      {
        id: 'grimbert2', rect: [1590, 470, 470, 930], stand: [1370, 1395],
        verbs: { look: ['o:grimbert.regard'], talk: ['g:grimbert2.salut', { talk: 'grimbert2' }] },
        items: { aveux: ['g:grimbert2.aveux'], montre_arretee: ['g:grimbert.montre'], etiquettes: ['g:grimbert.etiquettes'], coupe_oeuf_accorde: ['g:grimbert.coupe'], miettes: ['g:grimbert.miettes'], _: ['g:grimbert.objet'] },
      },
    ],
  },

  place2: {
    ...village.place!, art: 'place', night: undefined,
    enter: { auberge2: [2280, 1160], fournil: [500, 1290], poste: [1640, 1220], mairie: [1440, 1220], beffroi2: [1208, 1160] },
    actors: { barnabe: { rig: 'barnabe', at: [1960, 1245], scale: 0.56, head: 640 } },
    props: [{ image: 'drap', when: '!decouverte' }, { image: 'statue_nue', when: 'decouverte' }, { image: 'statue_lunettes', when: 'decouverte & !lunettes_prises' }, { image: 'fleches' }],
    labels: [...village.place!.labels, { key: 'panneau.mairie', at: [1532, 650], size: 44, width: 180, angle: 2 }, { key: 'panneau.poste', at: [1532, 762], size: 44, width: 180, angle: -2 }],
    hotspots: [
      ...keep('place', 'horloge'),
      { id: 'boulangerie2', rect: [0, 660, 520, 450], stand: [500, 1290], verbs: { look: ['o:boulangerie2.regard'], use: [{ go: 'fournil' }] }, items: { _: ['o:boulangerie.objet'] } },
      { id: 'fleche_mairie', rect: [1390, 596, 260, 104], stand: [1440, 1220], verbs: { look: ['o:fleches.mairie'], use: [{ go: 'mairie' }] }, items: { _: ['o:fleches.objet'] } },
      { id: 'fleche_poste', rect: [1410, 708, 270, 110], stand: [1640, 1220], verbs: { look: ['o:fleches.poste'], use: [{ go: 'poste' }] }, items: { _: ['o:fleches.objet'] } },
      { id: 'porte_beffroi2', rect: [1090, 690, 236, 440], stand: [1208, 1160], verbs: { look: ['o:pbeffroi.ouverte'], use: [{ go: 'beffroi2' }] }, items: { _: ['o:pbeffroi.objet'] } },
      { id: 'porte_auberge2', rect: [2170, 750, 230, 370], stand: [2280, 1160], verbs: { look: ['o:pauberge.regard'], use: [{ go: 'auberge2' }] }, items: { _: ['o:pauberge.objet'] } },
      {
        id: 'statue2', rect: [670, 630, 260, 500], stand: [980, 1220], when: '!decouverte',
        verbs: { look: ['o:statue2.regard', { note: 'brille' }], use: ['o:statue2.drap'] },
        items: { ciseaux: ['o:statue2.discours', { sfx: 'papier' }, { lose: 'ciseaux' }, { set: 'decouverte' }, 'o:statue2.voila', 'o:statue2.nez', { note: 'nez' }], etiquettes: ['o:statue.etiquette'], _: ['o:statue.objet'] },
      },
      {
        id: 'statue_nue', rect: [670, 560, 260, 570], stand: [980, 1220], when: 'decouverte',
        verbs: {
          look: [{ if: 'lunettes_prises', then: ['o:statue2.sans'], else: ['o:statue2.nez'] }],
          take: [{ if: 'lunettes_prises', then: ['o:statue2.rien'], else: ['o:statue2.prendre', { set: 'lunettes_prises' }, { give: 'lunettes' }] }],
        },
        items: { lunettes: ['o:statue2.rendre'], _: ['o:statue2.objet'] },
      },
      {
        id: 'barnabe2', rect: [1810, 640, 340, 610], stand: [1650, 1310],
        verbs: { look: ['o:barnabe2.regard'], talk: [{ if: 'aveu_b', then: ['b:barnabe2.salut2'], else: ['b:barnabe2.salut'] }, { talk: 'barnabe2' }] },
        items: {
          carte: ['o:barnabe2.carte', 'b:barnabe2.lit', 'b:barnabe2.grande', { lose: 'carte' }, 'b:barnabe2.ouvert', 'b:barnabe2.garde', 'b:barnabe2.petite', 'o:barnabe2.mer', 'b:barnabe2.nuit', ...signe('aveu_b', 'aveu_b')],
          aveux: [{ if: 'aveu_b', then: ['b:barnabe2.signe'], else: ['b:barnabe2.aveux'] }],
          etiquettes: ['b:barnabe.etiquettes'], sandwich: ['b:barnabe.sandwich'], montre_arretee: ['b:barnabe.montre_ok'], miettes: ['b:barnabe2.miettes'], bout_corde: ['b:barnabe2.corde'],
          _: ['b:barnabe.objet'],
        },
      },
    ],
  },

  beffroi2: {
    ...village.beffroi!, art: 'beffroi', enter: { place2: [720, 1290] },
    hotspots: [
      ...keep('beffroi', 'devise', 'vue'),
      { id: 'cloche2', rect: [1090, 236, 390, 620], stand: [1010, 1230], verbs: { look: ['o:cloche2.regard'], use: ['o:cloche.toquer'] }, items: { coupe_oeuf_accorde: ['o:cloche.coupe'], _: ['o:cloche2.objet'] } },
      {
        id: 'corde2', rect: [1482, 236, 90, 560], stand: [1660, 1200],
        verbs: {
          look: ['o:corde2.regard', { note: 'dents' }],
          take: [{ if: 'has:bout_corde | has:preuve | aveu_h', then: ['o:corde2.assez'], else: ['o:corde2.prendre', { give: 'bout_corde' }, 'o:corde2.comparer', { note: 'dents' }] }],
        },
        items: { demi_sandwich: ['o:corde2.sandwich'], etiquettes: ['o:corde.etiquette'], _: ['o:corde.objet'] },
      },
      { id: 'escalier2', rect: [220, 1030, 400, 280], stand: [720, 1290], verbs: { look: ['o:escalier.regard'], use: [{ go: 'place2' }] }, items: { _: ['o:escalier.objet'] } },
    ],
  },

  fournil: {
    music: 'fournil', walk: [300, 1230, 2420, 1410], depth: [0.8, 0.92], enter: { place2: [400, 1290] },
    actors: { honorine: { rig: 'honorine', at: [1840, 1350], scale: 0.94, head: 1085 } },
    props: [{ image: 'miche_fournil' }],
    labels: [{ key: 'panneau.pour_mercredi', at: [1491, 894], size: 30, width: 112, angle: -2, hand: true }],
    hotspots: [
      { id: 'sortie_fournil', rect: [100, 490, 330, 610], stand: [330, 1250], verbs: { use: [{ go: 'place2' }] }, items: { _: ['o:sortie.objet'] } },
      { id: 'farine', rect: [436, 870, 300, 300], stand: [640, 1270], verbs: { look: ['o:farine.regard'], take: ['o:farine.prendre'] }, items: { _: ['o:farine.objet'] } },
      { id: 'gateau', rect: [1040, 260, 290, 300], stand: [1180, 1300], verbs: { look: ['o:gateau.regard', 'h:gateau.marie'], take: ['h:gateau.prendre'] }, items: { miettes: ['o:gateau.miettes'], _: ['o:gateau.objet'] } },
      {
        id: 'miche', rect: [970, 660, 590, 250], stand: [1180, 1300],
        verbs: { look: ['o:miche.regard', 'h:miche.mercredi', { note: 'miche' }], use: [{ sfx: 'dong' }, 'o:miche.toquer', 'h:miche.creuse', { note: 'miche' }], take: ['o:miche.prendre'] },
        items: { miettes: ['o:miche.miettes'], etiquettes: ['o:miche.etiquette'], ciseaux: ['h:miche.ciseaux'], _: ['h:miche.objet'] },
      },
      { id: 'four', rect: [2060, 560, 440, 420], stand: [2200, 1290], verbs: { look: ['o:four.regard'] }, items: { aveux: ['o:four.papier'], _: ['o:cheminee.objet'] } },
      {
        id: 'honorine2', rect: [1610, 300, 400, 1040], stand: [1440, 1390],
        verbs: { look: ['o:honorine2.regard'], talk: [{ if: 'aveu_h', then: ['h:honorine2.salut2'], else: ['h:honorine2.salut'] }, { talk: 'honorine2' }] },
        items: {
          sandwich: ['h:honorine2.coupe', 'o:honorine2.coupe2', { sfx: 'coupe' }, { lose: 'sandwich' }, { give: 'demi_sandwich' }, 'h:honorine2.net', 'o:honorine2.deux'],
          bout_corde: ['h:honorine2.corde'],
          demi_sandwich: ['h:honorine2.demi'],
          preuve: ['o:honorine2.preuve', 'h:honorine2.dents', 'h:honorine2.coupee', { lose: 'preuve' }, 'h:honorine2.envie', 'h:honorine2.porte', 'h:honorine2.farine', ...signe('aveu_h', 'aveu_h')],
          aveux: [{ if: 'aveu_h', then: ['h:honorine2.signe'], else: ['h:honorine2.aveux'] }],
          miettes: ['h:honorine2.miettes'], coupe_oeuf_accorde: [{ sfx: 'harpe' }, 'h:honorine.harpe'], etiquettes: ['h:honorine.etiquettes'], ciseaux: ['h:honorine2.ciseaux'],
          _: ['h:honorine.objet'],
        },
      },
    ],
  },

  poste: {
    music: 'poste', walk: [480, 1230, 2420, 1410], depth: [0.8, 0.92], enter: { place2: [2250, 1270] },
    actors: { philibert: { rig: 'philibert', at: [1700, 1350], scale: 0.9, head: 1040 } },
    props: [],
    labels: [
      { key: 'panneau.restante', at: [1170, 120], size: 46, width: 500, angle: -0.5 },
      { key: 'panneau.levee', at: [330, 838], size: 28, width: 148, angle: -1 },
      { key: 'panneau.mer', at: [1961, 584], size: 34, width: 250, hand: true, angle: -1 },
    ],
    hotspots: [
      { id: 'sortie_poste', rect: [2120, 490, 330, 610], stand: [2250, 1260], verbs: { use: [{ go: 'place2' }] }, items: { _: ['o:sortie.objet'] } },
      { id: 'boite', rect: [180, 480, 310, 640], stand: [600, 1280], verbs: { look: ['o:boite.regard'], use: ['o:boite.main'] }, items: { etiquettes: ['o:boite.etiquette'], _: ['o:boite.objet'] } },
      { id: 'tuyau', rect: [110, 0, 190, 420], stand: [600, 1280], verbs: { look: ['o:tuyau.regard'] }, items: { _: ['o:tuyau.objet'] } },
      { id: 'affiche', rect: [1840, 250, 270, 390], stand: [2050, 1270], verbs: { look: ['o:affiche.regard'] }, items: { _: ['o:affiche.objet'] } },
      {
        id: 'casiers', rect: [730, 170, 780, 610], stand: [1150, 1250],
        verbs: { look: [{ if: 'egaree', then: ['o:casiers.ranges'], else: ['o:casiers.regard', 'o:casiers.carte', { set: 'carte_vue' }, { note: 'carte' }] }], take: [{ if: 'egaree', then: ['o:casiers.ranges'], else: ['p:casiers.prendre'] }] },
        items: {
          etiquettes: [{ if: 'egaree', then: ['o:casiers.ranges'], else: ['o:casiers.etiqueter', { sfx: 'papier' }, 'o:casiers.parfait', { set: 'egaree' }, { set: 'carte_vue' }, 'p:casiers.ou', 'p:casiers.perdue', { note: 'egaree' }] }],
          _: ['p:casiers.objet'],
        },
      },
      {
        id: 'philibert2', rect: [1520, 330, 320, 1010], stand: [2130, 1380],
        verbs: { look: ['o:philibert2.regard'], talk: [{ if: 'aveu_p', then: ['p:philibert2.salut2'], else: ['p:philibert2.salut'] }, { talk: 'philibert2' }] },
        items: {
          etiquettes: [{ if: 'annonce', then: ['o:invite.ecrire', { sfx: 'papier' }, 'p:invite.neuf', ...bal], else: ['p:philibert.deuxieme'] }],
          lettre: ['p:philibert2.fermee'],
          lettre_ouverte: ['p:philibert2.arrivee', 'p:philibert2.revient', { lose: 'lettre_ouverte' }, 'p:philibert2.decroche', 'p:philibert2.lendemain', 'o:philibert2.quelle', 'p:philibert2.sacoche', ...signe('aveu_p', 'aveu_p')],
          aveux: [{ if: 'aveu_p', then: ['p:philibert2.signe'], else: ['p:philibert2.aveux'] }],
          carte: ['p:philibert2.carte'], miettes: ['p:philibert.miettes'], sandwich: ['p:philibert.sandwich'],
          _: ['p:philibert.objet'],
        },
      },
    ],
  },

  mairie: {
    music: 'mairie', walk: [300, 1230, 2420, 1410], depth: [0.8, 0.92], enter: { place2: [400, 1290] },
    actors: { maire: { rig: 'maire', at: [2150, 1360], scale: 0.92, head: 960 } },
    props: [],
    labels: [{ key: 'panneau.mardi_horloge', at: [1741, 392], size: 56, width: 170, color: '#a8322f' }],
    hotspots: [
      { id: 'sortie_mairie', rect: [100, 490, 330, 610], stand: [330, 1250], verbs: { use: [{ go: 'place2' }] }, items: { _: ['o:sortie.objet'] } },
      { id: 'portrait', rect: [1174, 116, 350, 476], stand: [1350, 1290], verbs: { look: ['o:portrait.regard', { note: 'portrait' }] }, items: { lunettes: ['o:portrait.lunettes'], _: ['o:portrait.objet'] } },
      { id: 'calendrier', rect: [1632, 222, 216, 260], stand: [1600, 1270], verbs: { look: ['o:calendrier.regard'], take: ['o:calendrier.arracher'] }, items: { _: ['o:calendrier.objet'] } },
      { id: 'bureau', rect: [730, 600, 860, 610], stand: [1180, 1290], verbs: { look: ['o:bureau.regard'], use: ['m:bureau.ranger'] }, items: { etiquettes: ['o:bureau.etiquette'], _: ['o:bureau.objet'] } },
      { id: 'classeurs', rect: [1980, 100, 520, 330], stand: [1720, 1300], verbs: { look: ['o:classeurs.regard'] }, items: { _: ['o:bureau.objet'] } },
      {
        id: 'courrier', rect: [1640, 900, 290, 280], stand: [1560, 1270], when: '!lettre_prise',
        verbs: {
          look: ['o:courrier.regard', { set: 'droit_vu' }, { note: 'droit' }],
          take: [{ if: 'droit', then: ['o:courrier.prendre', { set: 'lettre_prise' }, { give: 'lettre' }], else: ['o:courrier.qui', 'm:courrier.jamais', { set: 'droit_vu' }, { note: 'droit' }] }],
        },
        items: { etiquettes: ['o:courrier.etiquette'], _: ['o:courrier.objet'] },
      },
      {
        id: 'maire2', rect: [1940, 440, 430, 920], stand: [1650, 1390],
        verbs: { look: ['o:maire2.regard'], talk: [{ if: 'aveu_m', then: ['m:maire2.salut2'], else: ['m:maire2.salut'] }, { talk: 'maire2' }] },
        items: {
          etiquettes: [{ if: 'droit', then: ['m:maire2.deja'], else: [{ if: 'droit_vu', then: ['o:maire2.ecrire', { if: 'aveu_m', then: ['m:maire2.lit_signe'], else: ['m:maire2.signe_sans'] }, { sfx: 'papier' }, { set: 'droit' }, 'o:maire2.officiel', { note: 'officiel' }], else: ['m:maire2.vierge'] }] }],
          lunettes: ['o:maire2.perdues', 'm:maire2.met', { lose: 'lunettes' }, 'm:maire2.vous', 'm:maire2.lit', 'm:maire2.avoue', 'm:maire2.tchac', 'o:maire2.ailleurs', 'm:maire2.nuit', ...signe('aveu_m', 'aveu_m')],
          aveux: [{ if: 'aveu_m', then: ['m:maire2.signe'], else: ['m:maire2.aveux'] }],
          lettre: ['m:maire2.lettre'], miettes: ['m:maire.miettes'], bout_corde: ['m:maire2.corde'], montre_arretee: ['m:maire.montre'], sandwich: ['m:maire.sandwich'], coupe_oeuf_accorde: [{ sfx: 'harpe' }, 'm:maire2.harpe'],
          _: ['m:maire.objet'],
        },
      },
    ],
  },

  place3: {
    ...village.place!, art: 'place', night: '!jamais', dusk: 0.62, music: 'bal',
    enter: { poste: [900, 1395] },
    actors: {
      honorine: { rig: 'honorine', at: [610, 1235], scale: 0.6, head: 700 },
      maire: { rig: 'maire', at: [1530, 1250], scale: 0.58, head: 600 },
      philibert: { rig: 'philibert', at: [1735, 1215], scale: 0.57, head: 660 },
      barnabe: { rig: 'barnabe', at: [1945, 1250], scale: 0.56, head: 640 },
      celestine: { rig: 'celestine', at: [2265, 1240], scale: 0.57, head: 590 },
      grimbert: { rig: 'grimbert', at: [2465, 1330], scale: 0.62, head: 620, when: 'grimbert_la' },
    },
    props: [{ image: 'statue_nue' }, { image: 'harpe_place' }, { image: 'table_miche' }, { image: 'miche_ouverte', when: 'ouverte' }, { image: 'lampions', top: true }],
    hotspots: [
      ...keep('place', 'horloge'),
      { id: 'lampions', rect: [1410, 300, 400, 200], stand: [1500, 1390], verbs: { look: ['o:lampions.regard'] }, items: { _: ['o:lampions.objet'] } },
      {
        id: 'miche2', rect: [930, 930, 400, 210], stand: [900, 1395], when: '!ouverte',
        verbs: { look: ['o:miche2.regard'], use: [{ sfx: 'dong' }, 'o:miche2.toquer'] },
        items: {
          couteau: ['o:miche2.couper', { sfx: 'coupe' }, { set: 'ouverte' }, { lose: 'couteau' }, { sfx: 'dong' }, 'o:miche2.voila', { give: 'battant' }, 'h:miche2.cuit', { mood: 'gene' }, { set: 'grimbert_la' }, 'g:question.bonsoir', 'g:question.battant', { note: 'question' }, { talk: 'question' }],
          _: ['h:miche2.objet'],
        },
      },
      { id: 'honorine3', rect: [470, 560, 260, 680], stand: [860, 1390], verbs: { look: ['o:honorine3.regard'], talk: [{ if: 'ordre', then: ['h:honorine3.apres'], else: ['h:honorine3.avant', { talk: 'ordre' }] }] }, items: { _: ['h:honorine3.objet'] } },
      { id: 'maire3', rect: [1400, 640, 230, 620], stand: [1330, 1395], verbs: { look: ['o:maire3.regard'], talk: [{ if: 'ordre', then: ['m:maire3.apres'], else: ['m:maire3.avant', { talk: 'ordre' }] }] }, items: { _: ['m:maire.objet'] } },
      { id: 'philibert3', rect: [1630, 580, 200, 640], stand: [1480, 1395], verbs: { look: ['o:philibert3.regard'], talk: [{ if: 'ordre', then: ['p:philibert3.apres'], else: ['p:philibert3.avant', { talk: 'ordre' }] }] }, items: { _: ['p:philibert3.objet'] } },
      { id: 'barnabe3', rect: [1830, 640, 210, 610], stand: [1680, 1395], verbs: { look: ['o:barnabe3.regard'], talk: [{ if: 'ordre', then: ['b:barnabe3.apres'], else: ['b:barnabe3.avant', { talk: 'ordre' }] }] }, items: { _: ['b:barnabe.objet'] } },
      { id: 'celestine3', rect: [2050, 680, 300, 560], stand: [1960, 1395], verbs: { look: ['o:celestine3.regard'], talk: ['l:celestine3.parle'] }, items: { _: ['l:celestine3.objet'] } },
      { id: 'grimbert3', rect: [2360, 740, 200, 590], stand: [2080, 1395], when: 'grimbert_la', verbs: { look: ['o:grimbert3.regard'], talk: ['g:question.encore', { talk: 'question' }] }, items: { battant: ['o:question.montrer', 'g:question.voir', { talk: 'question' }], _: ['g:question.pasca'] } },
    ],
  },
};

export const items: Record<string, ItemSpec> = {
  aveux: { look: ['q:reveil.formulaire', 'o:aveux.regard'], use: ['o:aveux.signer'] },
  bout_corde: { look: ['o:bout_corde.regard'] },
  demi_sandwich: { look: ['o:demi_sandwich.regard'], use: ['o:demi_sandwich.manger'] },
  preuve: { look: ['o:preuve.regard'] },
  carte: { look: ['o:carte.regard', 'o:carte.verso'] },
  ciseaux: { look: ['o:ciseaux.regard'] },
  lunettes: { look: ['o:lunettes.regard'], use: ['o:lunettes.essayer'] },
  lettre: { look: ['o:lettre.regard'], use: [{ sfx: 'papier' }, 'o:lettre.ouvrir', { lose: 'lettre' }, { give: 'lettre_ouverte' }, 'o:lettre.lire', 'o:lettre.signature', { note: 'lettre' }] },
  lettre_ouverte: { look: ['o:lettre.lire', 'o:lettre.signature'] },
  couteau: { look: ['o:couteau.regard'] },
};

export const combos: Record<string, Step[]> = {
  'bout_corde+demi_sandwich': ['o:combo2.compare', { lose: 'bout_corde' }, { lose: 'demi_sandwich' }, { give: 'preuve' }, 'o:combo2.memes', { note: 'preuve' }],
  'bout_corde+sandwich': ['o:combo2.corde_sandwich'],
  'bout_corde+miettes': ['o:combo2.corde_miettes'],
  'carte+etiquettes': ['o:combo2.carte_etiquettes'],
  'aveux+etiquettes': ['o:combo2.aveux_etiquettes'],
  'etiquettes+lettre': ['o:combo2.lettre_etiquettes'],
  'ciseaux+etiquettes': ['o:combo2.ciseaux'],
  'aveux+_': ['o:combo.papier'], 'bout_corde+_': ['o:combo2.corde'], 'demi_sandwich+_': ['o:combo2.demi'], 'preuve+_': ['o:combo2.preuve'], 'carte+_': ['o:combo2.carte'],
  'ciseaux+_': ['o:combo2.ciseaux_rien'], 'lunettes+_': ['o:combo2.lunettes'], 'lettre+_': ['o:combo.papier'], 'lettre_ouverte+_': ['o:combo.papier'], 'couteau+_': ['o:combo2.couteau'],
};

export const lies: Record<string, LieSpec> = {
  perdue: { truth: 'egaree' },
  droit: { truth: 'droit' },
  repetition: { truth: 'musique' },
  // Il y a des phrases qu'Odilon ne pourra jamais dire.
  non: { truth: 'jamais' },
};

export const dialogues: Record<string, Dialogue> = {
  celestine2: {
    with: 'celestine2',
    choices: [
      { id: 'nuit', steps: ['o:celestine2.q_nuit', 'l:celestine2.r_nuit'] },
      { id: 'jouer', when: '!musique', steps: ['o:celestine2.q_jouer', 'l:celestine2.r_jouer', 'l:celestine2.r_note', { note: 'premiere' }] },
      { id: 'coupables', steps: ['o:celestine2.q_coupables', 'l:celestine2.r_coupables'] },
    ],
  },
  grimbert2: {
    with: 'grimbert2',
    choices: [
      { id: 'nuit', steps: ['o:grimbert2.q_nuit', 'g:grimbert2.r_nuit'] },
      { id: 'payer', steps: ['o:grimbert2.q_payer', 'g:grimbert2.r_payer'] },
    ],
  },
  barnabe2: {
    with: 'barnabe2',
    choices: [
      { id: 'dedans', steps: ['o:barnabe2.q_dedans', 'b:barnabe2.r_dedans'] },
      { id: 'cles', when: '!aveu_b', steps: ['o:barnabe2.q_cles', 'b:barnabe2.r_cles'] },
      { id: 'mer', when: '!aveu_b', steps: ['o:barnabe2.q_mer', 'b:barnabe2.r_mer', 'b:barnabe2.r_mer2', { note: 'mer' }] },
    ],
  },
  honorine2: {
    with: 'honorine2',
    choices: [
      { id: 'nuit', when: '!aveu_h', steps: ['o:honorine2.q_nuit', 'h:honorine2.r_nuit', 'o:honorine2.q_nuit2'] },
      { id: 'couteau', when: '!aveu_h', steps: ['o:honorine2.q_couteau', 'h:honorine2.r_couteau', 'h:honorine2.r_couteau2', { note: 'trancher' }] },
      { id: 'marie', steps: ['o:honorine2.q_marie', 'h:honorine2.r_marie'] },
    ],
  },
  philibert2: {
    with: 'philibert2',
    choices: [
      { id: 'carte', when: 'carte_vue & !egaree', steps: ['o:philibert2.q_carte', 'p:philibert2.r_carte', 'p:philibert2.r_carte2', { note: 'perdre' }] },
      {
        id: 'perdue', lie: 'perdue', when: 'carte_vue & !has:carte & !aveu_b & !carte_prise',
        steps: [{
          if: 'egaree', then: ['o:philibert2.perdue', 'p:philibert2.metier', { lie: 'perdue' }, { set: 'carte_prise' }, 'o:philibert2.trouvee', { give: 'carte' }],
          else: [{ mood: 'mensonge' }, 'o:philibert2.perdue_non', { mood: 'poli' }, 'p:philibert2.la', { lie: 'perdue' }, { note: 'perdre' }],
        }],
      },
      { id: 'peur', when: '!aveu_p', steps: ['o:philibert2.q_peur', 'p:philibert2.r_peur', { note: 'mairie' }] },
      {
        id: 'repetition', lie: 'repetition', when: `${TOUS} & !annonce`,
        steps: [{
          if: 'musique', then: ['o:invite.vrai', 'p:invite.ecrit', { lie: 'repetition' }, { set: 'annonce' }, { note: 'inviter' }],
          else: [{ mood: 'mensonge' }, 'o:invite.faux', { mood: 'poli' }, 'p:invite.musique', { lie: 'repetition' }],
        }],
      },
      { id: 'reunir', when: `${TOUS} & !annonce`, steps: ['o:invite.q_reunir', 'p:invite.r_reunir', 'p:invite.r_reunir2', { note: 'bal_idee' }] },
    ],
  },
  maire2: {
    with: 'maire2',
    choices: [
      { id: 'lire', when: '!aveu_m', steps: ['o:maire2.q_lire', 'm:maire2.r_lire', 'm:maire2.r_lire2', { note: 'lunettes' }] },
      { id: 'signer', when: '!droit & !aveu_m', steps: ['o:maire2.q_signer', 'm:maire2.r_signer', { note: 'signer' }] },
      { id: 'statue', when: '!repet', steps: ['o:maire2.q_statue', 'm:maire2.r_statue', 'o:maire2.q_statue2', 'm:maire2.r_statue2', { set: 'repet' }, { note: 'repeter' }] },
      { id: 'repeter', when: 'repet & !has:ciseaux & !decouverte', steps: ['o:maire2.q_repeter', 'm:maire2.r_repeter', { give: 'ciseaux' }, 'm:maire2.r_ruban'] },
      {
        id: 'droit', lie: 'droit', when: 'droit_vu & !lettre_prise',
        steps: [{ if: 'droit', then: ['o:maire2.droit', 'm:maire2.servez', { lie: 'droit' }], else: [{ mood: 'mensonge' }, 'o:maire2.droit_non', { mood: 'poli' }, 'm:maire2.papier', { lie: 'droit' }, { note: 'signer' }] }],
      },
      { id: 'contrat', when: 'aveu_m', steps: ['o:maire2.q_contrat', 'm:maire2.r_contrat', { note: 'contrat' }] },
    ],
  },
  // La nuit de la cloche, remise dans l'ordre : porte, lumière, corde, battant.
  ordre: {
    with: 'honorine',
    choices: [
      { id: 'barnabe', when: '!o1', steps: ['o:ordre.barnabe', 'b:ordre.ouvert', { set: 'o1' }] },
      { id: 'maire', when: '!o2', steps: ['o:ordre.maire', { if: 'o1', then: ['m:ordre.lumiere', { set: 'o2' }], else: ['m:ordre.porte'] }] },
      { id: 'honorine', when: '!o3', steps: ['o:ordre.honorine', { if: 'o1', then: [{ if: 'o2', then: ['h:ordre.tchac', { set: 'o3' }], else: ['m:ordre.entendu'] }], else: ['h:ordre.porte'] }] },
      {
        id: 'philibert', steps: ['o:ordre.philibert', {
          if: 'o3',
          then: ['p:ordre.noir', { set: 'ordre' }, 'n:ordre.silence', 'h:ordre.seule', 'p:ordre.seul', 'b:ordre.quatre', 'm:ordre.commission', 'o:ordre.hier', 'b:ordre.auberge', 'm:ordre.couloir', 'p:ordre.politesse', 'h:ordre.pain', 'h:ordre.couteau', { give: 'couteau' }, { note: 'pain_battant' }, { talk: null }],
          else: ['p:ordre.corde'],
        }],
      },
    ],
  },
  question: {
    with: 'grimbert',
    choices: [
      { id: 'non', lie: 'non', steps: [{ mood: 'mensonge' }, 'o:question.non', { mood: 'poli' }, 'g:question.repose'] },
      { id: 'quel', steps: ['o:question.quel', 'g:question.celui'] },
      { id: 'pourquoi', steps: ['o:question.pourquoi', 'g:question.parce'] },
      { id: 'oui', steps: ['o:question.oui', 'n:question.silence', 'g:question.demain', 'g:question.debout', 'h:question.monsieur', 'o:question.desole', { mood: 'gene' }, { sfx: 'pneumatique' }, 'q:question.tube', 'q:question.note', { act: 'acte3' }] },
    ],
  },
};
