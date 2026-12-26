/**
 * Acte 3 : presque. Se faire entendre d'en haut, caler la porte dans l'autre sens, faire entrer la directrice,
 * lui présenter trois témoins, puis obtenir une signature sans « presque ».
 */
import type { Choice, Dialogue, ItemSpec, SceneSpec, StartSpec, Step } from '@odilon/engine/core';
import { enseignes, rues, scenes as avant, traces } from './acte1.ts';
import { moines } from './acte2.ts';
import { bluff, entrer, etiquetteBoite, exit, planete, si, vary } from './outils.ts';

export const depart: StartSpec = {
  scene: 'rature3', items: ['lorgnette'], flags: ['a3', 'oeil', 'place', 'mont', 'lac', 'cachee'], lies: ['geant', 'oublies'],
  script: ['n:midi.gomme', 'p:midi.plafond', 't:midi.reste', 'o:midi.monte', { note: 'midi' }],
};

/** Quand Rature chante et que le cornet est en place : il ne reste qu'à demander à la directrice d'écouter. */
const temoin = (quoi: string, qui: string): Choice => {
  const juste = { girafes: 'germaine', coins: 'registre', soleil: 'tableau' }[quoi] === qui;
  const autres = ['girafes', 'coins', 'soleil'].filter((x) => x !== quoi).map((x) => `t_${x}`).join(' & ');
  return {
    id: `${quoi}_${qui}`, pick: [quoi, qui],
    steps: juste ? [si(`t_${quoi}`, ['m:temoin.deja'], [
      { set: `t_${quoi}` }, ...({ girafes: ['m:temoin.girafes', 'g:temoin.girafes2'], coins: ['m:temoin.coins', 'c:temoin.coins2'], soleil: ['m:temoin.soleil', 'h:temoin.soleil2'] } as Record<string, Step[]>)[quoi]!,
      si(autres, [{ talk: null }, { sfx: 'sabot' }, { set: 'averse' }, 'n:temoin.pleut', 'm:temoin.pleut2', 'o:temoin.arrose', { note: 'averse' }]),
    ])] : [`m:temoin.${quoi}_${qui}`],
  };
};
const recu = (objet: string, prop: string): Choice => ({
  id: `${objet}_${prop}`, pick: [objet, prop],
  steps: objet === 'createur' && prop === 'planete' ? [{ talk: null }, { sfx: 'tampon' }, 'p:recu.bon', 'n:recu.marge', { set: 'recu_ok' }, { note: 'recu' }, ...fin] : [`p:recu.${objet}_${prop}`],
});

/** L'épilogue : on ne joue plus, on regarde. */
const fin: Step[] = [
  { go: 'fleuve' }, 'n:epilogue.fleuve', 'p:epilogue.fete', 't:epilogue.coin', 'm:epilogue.arrose', 'n:epilogue.vrac', { sfx: 'pneumatique' }, 'q:epilogue.lumiere', 'n:epilogue.renvoi', 'n:epilogue.bus', { dark: true },
  'o:epilogue.raconte', 'n:epilogue.applaudit', 'y:epilogue.magnifique', 'o:epilogue.vrai', 'y:epilogue.personnage', 'n:epilogue.carton', { end: true },
];

export const scenes: Record<string, SceneSpec> = {
  rature3: {
    art: 'rature', music: 'jouet', walk: [260, 1200, 2400, 1400], depth: [0.76, 0.86], enter: { start: [1000, 1370], planete3: [900, 1370], observatoire3: [560, 1230], jury: [900, 1370] },
    actors: {
      theodule4: { rig: 'theodule', at: [560, 1390], scale: 0.84, head: 900, when: '!sorti' },
      paulette4: { rig: 'paulette', at: [1960, 1375], scale: 1, head: 730, shadow: 170, mirror: true, when: '!pv' }, paulette5: { rig: 'paulette_sans', at: [1960, 1375], scale: 1, head: 730, shadow: 170, mirror: true, when: 'pv' },
      parangon3: { rig: 'parangon_trouble', at: [1380, 1390], scale: 0.8, head: 900, shadow: 210, when: 'attendrie' }, parangon2: { rig: 'parangon', at: [1380, 1390], scale: 0.8, head: 900, shadow: 210, when: 'dedans & !attendrie' },
      germaine2: { rig: 'germaine', at: [2370, 1405], scale: 0.72, head: 260, shadow: 120, mirror: true, when: 'dedans' },
      rat1: { rig: 'rat1', at: [2270, 1290], scale: 1.1, head: 390, shadow: 70, mirror: true, when: '!dedans' }, rat3: { rig: 'rat3', at: [2420, 1370], scale: 1.2, head: 420, shadow: 75, mirror: true, when: '!dedans' },
    },
    props: [{ image: 'gomme_ciel', when: '!dedans' }, ...rues, { image: 'pluie', when: 'averse & !attendrie', top: true }], labels: enseignes,
    hotspots: [
      { id: 'gomme_ciel', when: '!dedans', rect: [1180, 0, 640, 330], stand: [1300, 1250], verbs: { look: ['o:gomme_ciel.regard'] }, items: { _: ['o:gomme_ciel.objet'] } },
      { id: 'grand_place', when: '!dedans', rect: [780, 1200, 780, 210], stand: [760, 1300], verbs: { look: ['o:grand_place.regard'], use: ['o:grand_place.trou'] }, items: { _: ['o:barrieres.objet'] } },
      { id: 'mont', rect: [190, 650, 460, 200], stand: [560, 1220], verbs: { look: ['o:mont.regard2'], use: [{ go: 'observatoire3' }] }, items: { _: ['o:mont.objet'] } },
      { id: 'theodule', when: '!sorti', rect: [420, 850, 280, 540], stand: [820, 1395], verbs: { look: ['o:theodule.midi'], talk: [vary('theodule4', ['t:theodule.midi2'], ['t:theodule.midi3'])] }, items: { _: ['t:theodule.objet'] } },
      {
        id: 'paulette', rect: [1790, 680, 340, 700], stand: [1660, 1330], verbs: { look: ['o:paulette.midi'], talk: [si('signe', ['p:recu.demande', { talk: 'recu' }], [si('dedans', ['p:paulette.ticket'], [{ talk: 'paulette4' }])])] },
        items: { cornet: ['p:paulette.cornet'], cale: ['p:paulette.cale'], _: ['p:paulette.objet'] },
      },
      {
        id: 'parangon', when: 'dedans & !sorti', rect: [1180, 500, 400, 890], stand: [1000, 1395], verbs: { look: ['o:parangon.petite'], talk: [si('averse', ['m:parangon.mouillee', 'o:parangon.poche'], [vary('temoins', ['m:temoin.trois'], ['m:temoin.encore']), { talk: 'temoins' }])] },
        items: {
          cale: [si('averse', [{ lose: 'cale' }, { set: 'attendrie' }, 'n:cale.tient', 'm:cale.essai', 'o:cale.garde', 'm:cale.porte', 'm:cale.regle', 't:cale.moi', { set: 'sorti' }, 'n:cale.sort', { note: 'signer' }], ['m:cale.tot'])],
          _: ['m:parangon.objet2'],
        },
      },
      { id: 'parangon_assise', when: 'sorti', rect: [1180, 500, 400, 890], stand: [1000, 1395], verbs: { look: ['o:parangon.assise'], talk: [si('signe', ['m:parangon.dessin'], ['m:parangon.attend'])] }, items: { _: ['m:parangon.objet2'] } },
      { id: 'germaine', when: 'dedans', rect: [2190, 460, 350, 940], stand: [2080, 1395], verbs: { look: ['o:germaine.regard'], talk: ['g:germaine.ville'] }, items: { _: ['g:germaine.objet'] } },
      { id: 'habitants', when: '!dedans', rect: [2160, 860, 360, 510], stand: [2150, 1385], verbs: { look: ['o:habitants.regard'], talk: [vary('habitants3', ['h:habitants.midi'], ['h:habitants.midi2'])] }, items: { _: ['h:habitants.objet'] } },
    ],
  },

  observatoire3: {
    art: 'observatoire', music: 'paille', walk: [560, 1240, 1720, 1400], depth: [0.8, 0.88], enter: { planete3: [700, 1370], rature3: [700, 1370] },
    actors: { virgule2: { rig: 'virgule', at: [1980, 1370], scale: 1.05, head: 880, shadow: 200, mirror: true }, ...moines },
    props: [0, 1, 2, 3, 4].map((n) => ({ image: `dessin_range${n}` })), labels: [{ key: 'panneau.zero', at: [1600, 512], size: 76, angle: -4, color: '#3a2f4a' }],
    hotspots: [
      { id: 'boite_voisine', rect: [1080, 380, 600, 640], stand: [1400, 1250], verbs: { look: ['o:boite_voisine.regard2'] }, items: { _: ['o:boite_voisine.objet'] } },
      { id: 'volumes', rect: [2100, 690, 440, 320], stand: [1700, 1260], verbs: { look: ['o:volumes.regard2'], take: ['f:volumes.prendre'] }, items: { _: ['f:volumes.prendre'] } },
      { id: 'files', rect: [250, 830, 300, 570], stand: [700, 1395], verbs: { look: ['o:files.regard2'], talk: [si('choeur', ['a:files.chante'], ['a:files.murmure', 'b:files.murmure2'])] }, items: { portevoix: ['o:files.portevoix'], _: ['a:files.objet'] } },
      {
        id: 'virgule', rect: [1720, 640, 400, 730], stand: [1560, 1395], verbs: { look: ['o:virgule.regard'], talk: [si('choeur', ['f:virgule.chante'], [si('sourd', ['f:virgule.fort'], ['f:virgule.midi'])])] },
        items: { portevoix: [{ lose: 'portevoix' }, { set: 'choeur' }, 'f:choeur.ensemble', 'a:choeur.nous', 'b:choeur.nous2', 'f:choeur.quoi', { sfx: 'choeur' }, 'z:choeur.changez', 'f:choeur.presque', { note: 'choeur' }], cornet: ['f:virgule.cornet'], _: ['f:virgule.objet'] },
      },
      exit('descendre', [0, 1110, 230, 330], [560, 1380], 'rature3', 'o:descendre.regard'),
    ],
  },

  planete3: planete('jury', {
    z_ville: { look: ['o:z_ville.regard3'], vers: entrer('rature3'), items: { cornet: ['o:z_ville.cornet'], cale: ['o:poser.cale'], portevoix: ['o:poser.portevoix'] } },
    z_mont: { look: ['o:z_mont.regard2'], vers: entrer('observatoire3'), items: { cornet: ['o:z_ville.cornet'], cale: ['o:poser.cale'], portevoix: ['o:poser.portevoix'] } },
    z_desert: { look: [si('signe', ['o:z_desert.regard3'], ['o:z_desert.regard2'])], vers: entrer('rature3'), items: { cornet: ['o:poser.cornet'], cale: ['o:poser.cale'], portevoix: ['o:poser.portevoix'] } },
    z_mer: { look: ['o:z_mer.regard2'], items: { cornet: ['o:poser.cornet'], cale: ['o:poser.cale'], portevoix: ['o:poser.portevoix'] } },
    z_vallee: { look: ['o:z_vallee.regard2'], items: { cornet: ['o:poser.cornet'], cale: ['o:poser.cale'], portevoix: ['o:poser.portevoix'] } },
    z_pres: { look: ['o:z_pres.regard3'], items: { cornet: ['o:poser.cornet'], cale: ['o:poser.cale'], portevoix: ['o:poser.portevoix'] } },
    z_bord: { look: ['o:z_bord.regard'], items: { cornet: ['o:poser.cornet'], cale: ['o:poser.cale'], portevoix: ['o:poser.portevoix'] } },
  }, traces),

  jury: {
    music: 'manege', walk: [260, 1220, 2350, 1400], depth: [0.78, 0.87], enter: { planete3: [640, 1370], magasin3: [330, 1360] },
    actors: {
      parangon: { rig: 'parangon', at: [1800, 1385], scale: 0.96, head: 1030, shadow: 240, mirror: true, when: '!dedans' },
      theodule_fier: { rig: 'theodule_fier', at: [1800, 1385], scale: 0.9, head: 960, mirror: true, when: 'sorti & gomme' }, theodule5: { rig: 'theodule', at: [1800, 1385], scale: 0.9, head: 960, mirror: true, when: 'sorti & !gomme' },
    },
    props: [
      { image: 'porte_ouverte', when: '!ferme' }, { image: 'porte_fermee', when: 'ferme' }, { image: 'cale_porte', when: '!ferme' }, { image: 'pupitre', z: 1360 }, { image: 'boite_pupitre', z: 1361 },
      { image: 'cornet', when: 'cornet_mis', z: 1362 }, { image: 'choeur', when: 'cornet_mis & choeur & !dedans', shake: 'cornet_mis', z: 1363 }, { image: 'monocle', when: 'entendu & !dedans', z: 1364 },
    ],
    labels: [{ key: 'panneau.devise', at: [1420, 169], size: 66, width: 730, color: '#f6ecd2' }, ...etiquetteBoite(1080, 1056, 0.86, 1361)],
    hotspots: [
      exit('sortie_reserve', [0, 1100, 210, 340], [280, 1360], 'magasin3', 'o:sortie_reserve.regard'),
      { id: 'portraits', rect: [120, 90, 830, 420], stand: [560, 1240], verbs: { look: ['o:portraits.regard'] }, items: { _: ['o:panneau.objet'] } },
      {
        id: 'brouillon', rect: [860, 640, 440, 420], stand: [760, 1385], verbs: { look: [si('signe', ['o:brouillon.signe'], ['o:brouillon.midi'])], talk: [si('cornet_mis', ['z:brouillon.cornet'], ['n:brouillon.parler'])], use: [{ go: 'planete3' }] },
        items: { cornet: [{ lose: 'cornet' }, { set: 'cornet_mis' }, 'n:cornet.pose', si('choeur', ['n:cornet.fremit'], ['o:cornet.murmure'])], _: ['o:brouillon.objet', { go: 'planete3' }] },
      },
      {
        id: 'cale', when: '!ferme', rect: [2010, 1010, 160, 180], stand: [2000, 1290], verbs: { look: ['o:cale_porte.regard'], take: [{ give: 'cale' }, { set: 'ferme' }, { sfx: 'porte' }, 'n:cale_porte.ferme', si('dedans', [], ['m:cale_porte.air']), 'o:cale_porte.p', { note: 'cale' }] },
        items: { _: ['o:cale_porte.objet'] },
      },
      { id: 'porte_jury', rect: [2140, 440, 300, 570], stand: [2200, 1260], verbs: { look: [si('ferme', ['o:porte_jury.regard2'], ['o:porte_jury.regard'])], use: [si('ferme', ['n:porte_jury.non'], ['m:porte_jury.sortir'])] }, items: { cale: ['o:porte_jury.cale'], _: ['o:sortie.objet'] } },
      {
        id: 'monocle', when: 'entendu & !dedans', rect: [1310, 960, 170, 150], stand: [1500, 1330], verbs: { look: ['o:monocle.regard'], take: ['m:monocle.prendre'] },
        items: {
          lorgnette: [si('ferme', [
            'n:monocle.lentille', { sfx: 'verre' }, 'm:monocle.verdict', { sfx: 'lorgnette' }, 'n:monocle.disparait', { set: 'dedans' }, { go: 'rature3', by: 'lorgnette' },
            'n:chute.roule', 'p:chute.ticket', 'm:chute.directrice', 'p:chute.geant', 'm:chute.girafes', 'g:chute.chevilles', { note: 'dedans' },
          ], ['o:monocle.porte'])],
          _: ['o:monocle.objet'],
        },
      },
      {
        id: 'parangon', when: '!dedans', rect: [1560, 420, 470, 960], stand: [1500, 1390], verbs: { look: ['o:parangon.regard'], talk: [vary('parangon', ['m:parangon.salut'], ['m:parangon.salut2']), { talk: 'parangon' }] },
        items: { lorgnette: ['m:parangon.lorgnette', { set: 'refuse' }], cale: ['m:parangon.cale'], cornet: ['m:parangon.cornet'], _: ['m:parangon.objet'] },
      },
      { id: 'theodule', when: 'sorti', rect: [1640, 500, 340, 870], stand: [1500, 1390], verbs: { look: ['o:theodule.signer'], talk: [si('signe', ['t:theodule.signe2'], ['t:signer.presque', { talk: 'signer' }])] }, items: { _: ['t:theodule.objet'] } },
    ],
  },

  magasin3: {
    art: 'magasin', music: 'manege', walk: [230, 1200, 2300, 1400], depth: [0.76, 0.86], enter: { jury: [330, 1340] },
    actors: { vrac: { rig: 'vrac', at: [1620, 1385], scale: 0.86, head: 830, shadow: 300, mirror: true } },
    props: [{ image: 'reglement_cale' }, { image: 'mondes_caches' }], labels: avant.magasin!.labels,
    hotspots: [
      exit('sortie_jury', [0, 1100, 210, 340], [250, 1340], 'jury', 'o:sortie_jury.regard'),
      ...['montagnes', 'oceans', 'nuages'].map((id) => avant.magasin!.hotspots.find((h) => h.id === id)!),
      { id: 'reglement_cale', rect: [1070, 830, 170, 370], stand: [960, 1290], verbs: { look: ['o:reglement_cale.article', { note: 'article' }], take: ['v:reglement_cale.non'] }, items: { _: ['v:reglement_cale.objet'] } },
      { id: 'mondes_caches', rect: [1900, 660, 560, 430], stand: [2100, 1220], verbs: { look: ['o:mondes_caches.regard2'] }, items: { _: ['v:rayon.objet'] } },
      { id: 'vrac', rect: [1400, 560, 420, 820], stand: [1230, 1385], verbs: { look: ['o:vrac.regard3'], talk: [vary('vrac3', ['v:vrac.midi'], ['v:vrac.salut2']), { talk: 'vrac3' }] }, items: { cale: ['v:vrac.cale'], portevoix: ['v:vrac.portevoix'], _: ['v:vrac.objet'] } },
    ],
  },

  fleuve: {
    music: 'deux', walk: [100, 1390, 2500, 1420], depth: [0.6, 0.66], enter: { rature3: [170, 1410] },
    actors: {
      theodule6: { rig: 'theodule_fier', at: [470, 1412], scale: 0.66, head: 720, shadow: 110 }, paulette6: { rig: 'paulette', at: [2010, 1410], scale: 0.8, head: 590, shadow: 135, mirror: true },
      parangon4: { rig: 'parangon_trouble', at: [2380, 1415], scale: 0.66, head: 740, shadow: 165, mirror: true },
    },
    props: [{ image: 'fleuve_girafe' }], labels: [], hotspots: [],
  },
};

export const items: Record<string, ItemSpec> = {
  portevoix: { look: ['o:vue.portevoix'] },
  cornet: { look: ['o:vue.cornet'] },
  cale: { look: ['o:vue.cale'] },
};
export const combos: Record<string, Step[]> = {
  'cornet+portevoix': ['o:combi.cornet_portevoix'], 'portevoix+_': ['o:combi.portevoix'], 'cornet+_': ['o:combi.cornet'], 'cale+_': ['o:combi.cale'],
};

export const dialogues: Record<string, Dialogue> = {
  paulette4: {
    with: 'paulette4', choices: [
      { id: 'attendre', steps: ['p:paulette.attendre'] },
      { id: 'page', steps: ['p:paulette.page'] },
      { id: 'sourde', when: 'sourd & !pv', steps: ['p:portevoix.quarante', { give: 'portevoix' }, { set: 'pv' }, 'p:portevoix.unir', { note: 'portevoix' }] },
    ],
  },
  vrac3: {
    with: 'vrac', choices: [
      { id: 'gommer', steps: ['v:vrac.gommer'] },
      { id: 'cornet', when: 'sourd & !cornet_eu', steps: ['v:cornet.combien', 'o:cornet.petit', 'v:cornet.deux', { give: 'cornet' }, { set: 'cornet_eu' }] },
      { id: 'porte', steps: ['v:vrac.porte', { note: 'porte' }] },
    ],
  },
  parangon: {
    with: 'parangon', choices: [
      { id: 'arreter', steps: ['m:parangon.vide', 'o:parangon.quel', 'm:parangon.entends', { set: 'sourd' }, { note: 'sourd' }] },
      { id: 'entrer', steps: ['m:parangon.entrer', { set: 'refuse' }, { note: 'refuse' }] },
      { id: 'monocle', steps: ['m:parangon.monocle'] },
      { id: 'ecouter', when: 'cornet_mis & choeur & !entendu', steps: ['n:ecouter.fremit', { sfx: 'choeur' }, 'z:choeur.changez', 'm:ecouter.rien', 'n:ecouter.pose', { set: 'entendu' }, { note: 'monocle' }] },
    ],
  },
  temoins: { with: 'parangon2', grid: 'paires', choices: ['girafes', 'coins', 'soleil'].flatMap((q) => ['germaine', 'registre', 'tableau'].map((w) => temoin(q, w))) },
  signer: {
    with: 'theodule5', choices: [
      {
        id: 'termine', lie: 'termine',
        steps: [...bluff('o:signer.bafouille', { lie: 'termine' }), 't:signer.pas_encore'],
      },
      { id: 'fleuve', steps: ['o:signer.nom', 't:signer.nom2', { set: 'nom_dit' }] },
      { id: 'plume', quiet: true, steps: ['t:signer.plume'] },
      {
        id: 'gomme', quiet: true, when: 'nom_dit', steps: [
          { talk: null }, 'n:signer.gomme', 't:signer.sans', { set: 'gomme' }, { go: 'planete3' }, { sfx: 'plume' }, { set: 'signe' }, 'n:signer.signe', { lie: 'termine' }, 'o:signer.termine', 'm:signer.coins', 't:signer.expres', 'm:signer.conforme',
          { go: 'rature3', by: 'lorgnette' }, 'p:recu.demande', { talk: 'recu' },
        ],
      },
    ],
  },
  recu: { with: 'paulette5', grid: 'paires', choices: ['planete', 'createur', 'gomme'].flatMap((o) => ['createur', 'planete', 'bus'].map((p) => recu(o, p))) },
};
