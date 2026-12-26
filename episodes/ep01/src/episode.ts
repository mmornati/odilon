/**
 * Épisode 1, acte 1 : l'arrêt de bus et la porte de Sursis-le-Haut. La suite est dans village.ts.
 * Les répliques s'écrivent « qui:clé » ; les phrases sont dans locales/<langue>.json.
 *   o Odilon · b Barnabé · e Ernestine · c la chèvre · m le maire · h Honorine · p Philibert
 *   l Célestine · g Grimbert · q Mme Quittance (par pneumatique) · n le récit
 */
import type { Episode, Step } from '@odilon/engine/core';

import * as village from './village.ts';
import * as acte2 from './acte2.ts';
import * as acte3 from './acte3.ts';
import { goals } from './carnet.ts';

const vary = (id: string, ...lines: Step[][]): Step => ({ turn: id, of: lines });

/** Les mûres noircissent le sabot : il ne manque alors plus que le formulaire. */
const signe: Step[] = [
  { lose: 'formulaire' }, { anim: 'signe', actor: 'chevre' }, { sfx: 'tampon' }, 'c:chevre.signe', { give: 'attestation' },
  'o:chevre.signee', 'e:ernestine.signature', { set: 'atteste' },
];

export const episode: Episode = {
  id: 'ep01',
  speakers: {
    o: { actors: ['odilon'], color: '#2c5a74' }, b: { actors: ['barnabe'], color: '#6a4a9c' }, e: { actors: ['ernestine'], color: '#9a5312' },
    c: { actors: ['chevre', 'perchee'], color: '#5b2f5e' }, m: { actors: ['maire'], color: '#8e3b46' }, h: { actors: ['honorine'], color: '#a8452f' },
    p: { actors: ['philibert'], color: '#55652c' }, l: { actors: ['celestine'], color: '#2f6350' }, g: { actors: ['grimbert'], color: '#3b3b5b' },
    q: { actors: [], color: '#a8322f', style: 'pneumatique' }, n: { actors: [], color: '#6b5a52', style: 'recit' },
  },
  start: {
    scene: 'arret',
    items: ['battant', 'montre', 'sandwich', 'etiquettes'],
    script: ['o:intro.1', 'o:intro.2', 'e:intro.3', 'o:intro.4', 'e:intro.5', 'o:intro.6', { note: 'mission' }],
  },
  chapters: { village: village.depart, acte2: acte2.depart, acte3: acte3.depart },
  acts: ['acte1', 'acte2', 'acte3'],
  goals,

  lies: {
    accordeur: { truth: 'accorde & atteste' },
    rendezvous: { truth: 'attendu' },
    apresmardi: { truth: 'arretee' },
    ...village.lies,
    ...acte2.lies,
  },

  scenes: {
    ...village.scenes,
    ...acte2.scenes,
    ...acte3.scenes,
    arret: {
      music: 'arret',
      walk: [420, 1150, 2340, 1400],
      depth: [0.68, 0.86],
      enter: { start: [820, 1210], porte: [1560, 1160] },
      actors: {
        perchee: { rig: 'chevre', at: [1229, 472], scale: 0.85, when: '!descendue', head: 380 },
        chevre: { rig: 'chevre', at: [1960, 1215], scale: 0.85, when: 'descendue', head: 380, dress: [{ piece: 'papier', hide: true }, { piece: 'patte-1', when: 'encree', tint: 0x9a5aa6 }] },
        ernestine: { rig: 'ernestine', at: [2215, 1184], scale: 0.84, head: 850 },
      },
      props: [{ image: 'horaires', when: '!horaire_pris' }, { image: 'mures' }],
      labels: [
        { key: 'panneau.bus', at: [1802, 396], size: 52, width: 128, arc: -5, wear: 0.35 },
        { key: 'panneau.unjour', at: [1802, 442], size: 27, width: 104, arc: 7, color: '#a8322f', wear: 0.2 },
        { key: 'lieu.sursis', at: [1799, 585], size: 30, width: 186, angle: -2, wear: 0.3 },
        { key: 'panneau.horaires', at: [1383, 670], size: 34, width: 138, angle: 3, color: '#a8322f', when: '!horaire_pris' },
        { key: 'panneau.horaires_detail', at: [1376, 742], size: 23, width: 168, angle: 3, hand: true, when: '!horaire_pris' },
      ],
      hotspots: [
        {
          id: 'village', rect: [1880, 270, 460, 480], stand: [1560, 1160],
          verbs: { look: ['o:village.regard'], use: ['o:village.aller', { go: 'porte' }] },
          items: { _: ['o:village.objet'] },
        },
        {
          id: 'mures', rect: [0, 765, 330, 360], stand: [440, 1170],
          verbs: {
            look: ['o:mures.regard'],
            take: [{ if: 'has:mures', then: ['o:mures.assez'], else: ['o:mures.prendre', { give: 'mures' }] }],
          },
          items: { sandwich: ['o:mures.sandwich'], _: ['o:mures.objet'] },
        },
        {
          id: 'abri', rect: [840, 540, 760, 550], stand: [1080, 1170],
          verbs: { look: ['o:abri.regard'], use: ['o:abri.asseoir'] },
          items: { etiquettes: ['o:abri.etiquette'], _: ['o:abri.objet'] },
        },
        {
          id: 'horaires', rect: [1270, 625, 220, 235], stand: [1360, 1170], when: '!horaire_pris',
          verbs: {
            look: ['o:horaires.regard', { note: 'horaires' }],
            take: ['o:horaires.prendre', { sfx: 'papier' }, { set: 'horaire_pris' }, { give: 'horaire' }],
          },
          items: { _: ['o:horaires.objet'] },
        },
        {
          id: 'poteau', rect: [1680, 295, 240, 830], stand: [1650, 1190],
          verbs: { look: ['o:poteau.regard'], use: ['o:poteau.main'] },
          items: {
            battant: [
              { anim: 'frappe', actor: 'odilon' }, { sfx: 'la' }, { note: 'poteau' },
              {
                if: 'accorde', then: ['o:poteau.encore'], else: [{
                  if: 'has:coupe_oeuf',
                  then: ['o:poteau.accorde', { lose: 'coupe_oeuf' }, { give: 'coupe_oeuf_accorde' }, { sfx: 'harpe' }, { set: 'accorde' },
                    { sfx: 'pneumatique' }, 'o:poteau.capsule', 'q:quittance.formulaire', 'q:quittance.note', { give: 'formulaire' }, { note: 'formulaire' }],
                  else: ['o:poteau.la'],
                }],
              },
            ],
            coupe_oeuf: ['o:poteau.coupeoeuf'],
            coupe_oeuf_accorde: [{ sfx: 'harpe' }, 'o:poteau.concert'],
            montre: ['o:poteau.montre'], montre_mardi: ['o:poteau.montre'], montre_arretee: ['o:poteau.montre'],
            _: ['o:poteau.objet'],
          },
        },
        {
          id: 'perchee', rect: [1000, 120, 420, 370], stand: [1130, 1180], when: '!descendue',
          verbs: { look: ['o:chevre.regard'], talk: ['o:chevre.parler', { sfx: 'beh' }, 'c:chevre.beh', 'o:chevre.traduction'], take: ['o:chevre.prendre'] },
          items: {
            horaire: [
              'o:chevre.donner', { lose: 'horaire' }, { sfx: 'papier' }, 'c:chevre.mange', { set: 'descendue' }, { sfx: 'saut' },
              'e:ernestine.merci', 'e:ernestine.cadeau', { give: 'coupe_oeuf' }, 'o:ernestine.coupeoeuf',
            ],
            sandwich: ['c:chevre.dedain', 'o:chevre.sandwich'],
            etiquettes: ['o:chevre.etiquette'],
            mures: ['o:chevre.mures_haut'],
            _: ['o:chevre.objet'],
          },
        },
        {
          id: 'chevre', rect: [1730, 860, 400, 360], stand: [1540, 1270], when: 'descendue',
          verbs: { look: [{ if: 'encree', then: ['o:chevre.regard_encre'], else: ['o:chevre.regard_bas'] }], talk: [{ sfx: 'beh' }, 'c:chevre.beh', vary('chevre', ['o:chevre.bavarde1'], ['o:chevre.bavarde2'], ['o:chevre.bavarde3'])], take: ['o:chevre.prendre_bas'] },
          items: {
            mures: [{ if: 'encree', then: ['o:chevre.deja'], else: ['o:chevre.tremper', { set: 'encree' }, 'c:chevre.trempe', { if: 'has:formulaire', then: ['o:chevre.pret'], else: ['o:chevre.encre'] }] }],
            formulaire: [{ if: 'encree', then: signe, else: ['c:chevre.convoite', 'o:chevre.formulaire'] }],
            attestation: ['c:chevre.convoite', 'o:chevre.attestation'],
            coupe_oeuf: ['o:chevre.coupeoeuf'],
            coupe_oeuf_accorde: [{ sfx: 'harpe' }, 'c:chevre.concert', 'o:chevre.critique'],
            sandwich: ['c:chevre.dedain', 'o:chevre.sandwich'],
            etiquettes: ['o:chevre.etiquette'],
            _: ['o:chevre.objet'],
          },
        },
        {
          id: 'ernestine', rect: [2060, 370, 330, 480], stand: [1600, 1290],
          verbs: { look: ['o:ernestine.regard'], talk: [{ if: 'descendue', then: ['e:ernestine.salut2'], else: ['e:ernestine.salut'] }, { talk: 'ernestine' }] },
          items: {
            formulaire: ['e:ernestine.formulaire', 'o:ernestine.formulaire2'],
            sandwich: ['e:ernestine.sandwich'],
            mures: ['e:ernestine.mures'],
            montre: ['e:ernestine.montre'], montre_mardi: ['e:ernestine.montre'], montre_arretee: ['e:ernestine.montre'],
            battant: ['e:ernestine.battant', 'o:ernestine.battant2'],
            coupe_oeuf_accorde: [{ sfx: 'harpe' }, 'e:ernestine.musique'],
            _: ['e:ernestine.objet'],
          },
        },
      ],
    },

    porte: {
      music: 'porte',
      walk: [300, 1270, 1270, 1405],
      depth: [0.8, 0.93],
      far: 0.19,
      enter: { arret: [330, 1390] },
      actors: { barnabe: { rig: 'barnabe', at: [1472, 1390], scale: 0.861, head: 790 } },
      props: [{ image: 'ouverte', when: 'ouverte' }],
      labels: [
        { key: 'lieu.sursis', at: [1901, 752], size: 46, width: 312, arc: 10, angle: -1.5, wear: 0.35 },
        { key: 'panneau.noussommes', at: [1096, 947], size: 31, width: 178, arc: 8, angle: -1 },
        { key: 'panneau.mardi', at: [1096, 1002], size: 66, width: 226, arc: 7, angle: -1, color: '#a8322f', wear: 0.45 },
      ],
      hotspots: [
        {
          id: 'chemin', rect: [230, 760, 380, 330], stand: [310, 1300],
          verbs: { look: ['o:chemin.regard'], use: [{ go: 'arret' }] },
          items: { _: ['o:chemin.objet'] },
        },
        {
          id: 'abreuvoir', rect: [215, 1085, 450, 175], stand: [660, 1300],
          verbs: { look: ['o:abreuvoir.regard'], use: ['o:abreuvoir.main'] },
          items: {
            montre: ['o:abreuvoir.jeudi'],
            montre_mardi: ['o:abreuvoir.plonge', { sfx: 'plouf' }, { lose: 'montre_mardi' }, { give: 'montre_arretee' }, { set: 'arretee' }, 'o:abreuvoir.arretee', { note: 'montre' }],
            montre_arretee: ['o:abreuvoir.encore'],
            battant: ['o:abreuvoir.battant'],
            sandwich: ['o:abreuvoir.sandwich'],
            coupe_oeuf: ['o:abreuvoir.harpe'], coupe_oeuf_accorde: ['o:abreuvoir.harpe'],
            formulaire: ['o:abreuvoir.papier'], attestation: ['o:abreuvoir.papier'], horaire: ['o:abreuvoir.papier'],
            _: ['o:abreuvoir.objet'],
          },
        },
        {
          id: 'panneau', rect: [955, 895, 285, 400], stand: [900, 1330],
          verbs: { look: ['o:panneau.regard', { note: 'mardi' }], use: ['o:panneau.retourner'] },
          items: { etiquettes: ['o:panneau.etiquette'], _: ['o:panneau.objet'] },
        },
        {
          id: 'portail', rect: [1690, 790, 440, 420], stand: [1260, 1290],
          verbs: { look: ['o:portail.regard'], use: ['b:portail.main', 'o:portail.main2'] },
          items: { battant: ['b:portail.battant', 'o:portail.battant2'], _: ['b:portail.objet'] },
        },
        {
          id: 'barnabe', rect: [1270, 700, 400, 700], stand: [1010, 1392],
          verbs: {
            look: ['o:barnabe.regard', { note: 'barbe' }],
            talk: [{
              if: 'presente', then: [vary('halte', ['b:barnabe.encore1'], ['b:barnabe.encore2'], ['b:barnabe.encore3'])],
              else: ['b:barnabe.halte', 'o:barnabe.jeudi', 'b:barnabe.deuxieme', 'o:barnabe.age', 'b:barnabe.vingt', 'o:barnabe.barbe', 'b:barnabe.matinee', { set: 'presente' }],
            }, { talk: 'barnabe' }],
          },
          items: {
            attestation: [{ if: 'lie:accordeur', then: ['b:barnabe.attestation'], else: ['b:barnabe.attestation0'] }],
            formulaire: ['b:barnabe.formulaire'],
            coupe_oeuf: ['b:barnabe.coupeoeuf'],
            coupe_oeuf_accorde: [{ sfx: 'harpe' }, 'b:barnabe.harpe'],
            montre: ['b:barnabe.montre_jeudi', { note: 'apresmardi' }],
            montre_mardi: ['b:barnabe.montre_tictac', { note: 'tictac' }],
            montre_arretee: ['b:barnabe.montre_ok'],
            battant: ['b:barnabe.battant', 'o:barnabe.battant2'],
            sandwich: ['b:barnabe.sandwich'],
            mures: ['b:barnabe.mures'],
            horaire: ['b:barnabe.horaire'],
            etiquettes: ['b:barnabe.etiquettes'],
            _: ['b:barnabe.objet'],
          },
        },
      ],
    },
  },

  items: {
    ...village.items,
    ...acte2.items,
    ...acte3.items,
    battant: { look: ['o:battant.regard'] },
    montre: { look: ['o:montre.regard'], use: ['o:montre.regler', { lose: 'montre' }, { give: 'montre_mardi' }, { sfx: 'tictac' }, 'o:montre.reglee'] },
    montre_mardi: { look: ['o:montre.mardi'], use: ['o:montre.encore'] },
    montre_arretee: { look: ['o:montre.arretee'], use: ['o:montre.repos'] },
    sandwich: { look: ['o:sandwich.regard'], use: [vary('sandwich', ['o:sandwich.manger1'], ['o:sandwich.manger2'], ['o:sandwich.manger3'])] },
    etiquettes: { look: ['o:etiquettes.regard'], use: ['o:etiquettes.usage'] },
    horaire: { look: ['o:horaire.regard'] },
    mures: { look: ['o:mures.dans_sac'], use: ['o:mures.manger'] },
    coupe_oeuf: { look: ['o:coupe.regard'], use: [{ sfx: 'faux' }, 'o:coupe.jouer'] },
    coupe_oeuf_accorde: { look: ['o:coupe.accorde'], use: [{ sfx: 'harpe' }, 'o:coupe.concert'] },
    formulaire: { look: ['q:quittance.formulaire', 'q:quittance.note'], use: ['o:formulaire.signer'] },
    attestation: { look: ['o:attestation.regard'] },
  },

  combos: {
    ...village.combos,
    ...acte2.combos,
    ...acte3.combos,
    'battant+montre': ['o:combo.battant_montre'], 'battant+montre_mardi': ['o:combo.battant_montre'], 'battant+montre_arretee': ['o:combo.battant_montre'],
    'battant+coupe_oeuf': [{ sfx: 'faux' }, 'o:combo.battant_coupe'],
    'battant+coupe_oeuf_accorde': ['o:combo.battant_accorde'],
    'battant+sandwich': ['o:combo.battant_sandwich'],
    'coupe_oeuf+sandwich': ['o:combo.coupe_sandwich'], 'coupe_oeuf_accorde+sandwich': ['o:combo.coupe_sandwich'],
    'mures+sandwich': ['o:combo.mures_sandwich'],
    'etiquettes+mures': ['o:combo.mures_etiquettes'],
    'formulaire+mures': ['o:combo.mures_formulaire'],
    'etiquettes+sandwich': ['o:combo.etiquettes_sandwich'],
    'battant+_': ['o:combo.battant'], 'montre+_': ['o:combo.montre'], 'montre_mardi+_': ['o:combo.montre'], 'montre_arretee+_': ['o:combo.montre'],
    'sandwich+_': ['o:combo.sandwich'], 'etiquettes+_': ['o:combo.etiquettes'], 'mures+_': ['o:combo.mures'], 'horaire+_': ['o:combo.papier'],
    'formulaire+_': ['o:combo.papier'], 'attestation+_': ['o:combo.papier'], 'coupe_oeuf+_': ['o:combo.coupe'], 'coupe_oeuf_accorde+_': ['o:combo.coupe'],
  },

  dialogues: {
    ...village.dialogues,
    ...acte2.dialogues,
    ...acte3.dialogues,
    ernestine: {
      with: 'ernestine',
      choices: [
        { id: 'chevre', when: '!descendue', steps: ['o:ernestine.q_chevre', 'e:ernestine.r_chevre', 'e:ernestine.r_chevre2', { note: 'chevre' }] },
        { id: 'chevre2', when: 'descendue', steps: ['o:ernestine.q_chevre2', 'e:ernestine.r_chevre3'] },
        { id: 'village', steps: ['o:ernestine.q_village', 'e:ernestine.r_village'] },
        { id: 'casque', steps: ['o:ernestine.q_casque', 'e:ernestine.r_casque'] },
        { id: 'cloche', steps: ['o:ernestine.q_cloche', 'e:ernestine.r_cloche', 'o:ernestine.q_cloche2'] },
        { id: 'harpe', when: 'harpe_connue & !accorde', steps: ['o:ernestine.q_harpe', 'e:ernestine.r_harpe', { if: 'descendue', then: ['e:ernestine.r_harpe_apres'], else: ['e:ernestine.r_harpe_avant'] }] },
        { id: 'temoin', when: 'has:formulaire', steps: ['o:ernestine.q_temoin', 'e:ernestine.r_temoin', { note: 'encre' }] },
      ],
    },
    barnabe: {
      with: 'barnabe',
      choices: [
        {
          id: 'accordeur', lie: 'accordeur', when: 'harpe_connue & !attendu',
          steps: [{
            if: 'accorde & atteste',
            then: [
              { mood: 'poli' }, 'o:barnabe.accordeur_vrai', 'b:barnabe.retard', 'b:barnabe.retard2', 'o:barnabe.excuse', { lie: 'accordeur' }, { set: 'attendu' }, { note: 'attendu' },
              'b:barnabe.question', { talk: 'montre' },
            ],
            else: [{ mood: 'mensonge' }, 'o:barnabe.accordeur_faux', { mood: 'poli' }, 'b:barnabe.accable', { lie: 'accordeur' }],
          }],
        },
        {
          id: 'rendezvous', lie: 'rendezvous',
          steps: [{
            if: 'attendu', then: ['o:barnabe.rdv_vrai', 'b:barnabe.rdv_ok', { lie: 'rendezvous' }],
            else: [{ mood: 'mensonge' }, 'o:barnabe.rdv_faux', { mood: 'poli' }, 'b:barnabe.rdv_non', { lie: 'rendezvous' }],
          }],
        },
        { id: 'objet', steps: ['o:barnabe.objetperdu', 'b:barnabe.soigneux', 'b:barnabe.soigneux2', { note: 'volee' }] },
        { id: 'attendez', when: '!attendu', steps: ['o:barnabe.attendez', 'b:barnabe.confidentiel', 'o:barnabe.heure', 'b:barnabe.mardi', { set: 'harpe_connue' }, { note: 'accordeur' }] },
        { id: 'preuve', when: 'harpe_connue & !attendu', steps: ['o:barnabe.preuve', 'b:barnabe.preuve2', { note: 'preuve' }] },
        { id: 'montre', when: 'attendu', steps: ['o:barnabe.reessai', 'b:barnabe.question', { talk: 'montre' }] },
      ],
    },
    montre: {
      with: 'barnabe',
      choices: [
        {
          id: 'apresmardi', lie: 'apresmardi',
          steps: [{
            if: 'arretee',
            then: [
              'o:montre.vrai', { lie: 'apresmardi' }, 'b:montre.ouvre', { sfx: 'porte' }, { set: 'ouverte' }, 'b:montre.entrez', 'o:montre.entre',
              { walk: [1816, 1218] }, ...village.arrivee,
            ],
            else: [{ mood: 'mensonge' }, 'o:montre.faux', { mood: 'poli' }, 'b:montre.refus', { lie: 'apresmardi' }, { note: 'apresmardi' }, { talk: null }],
          }],
        },
        {
          id: 'quel', steps: [{
            if: 'has:montre', then: ['o:montre.dit_jeudi', 'b:barnabe.montre_jeudi', { note: 'apresmardi' }, { talk: null }],
            else: [{
              if: 'has:montre_mardi', then: ['o:montre.dit_tictac', 'b:barnabe.montre_tictac', { note: 'tictac' }, { talk: null }],
              else: ['o:montre.dit_mardi', 'b:barnabe.montre_ok'],
            }],
          }],
        },
        { id: 'pourquoi', steps: ['o:montre.pourquoi', 'b:montre.parceque'] },
      ],
    },
  },
};
