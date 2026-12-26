// Fabrique les images du jeu à partir des dessins vectoriels. À relancer seulement quand un dessin change : npm run art
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import sharp from 'sharp';

const here = dirname(fileURLToPath(import.meta.url));
// « npm run art -- ep02 rigs » ne refait que les personnages de l'épisode 2 ; sans autre argument, tout l'épisode est refait.
const args = process.argv.slice(2);
/** Dessins et personnages de chaque épisode. Le second part des mêmes outils et des mêmes personnages communs. */
const EPISODES = {
  ep01: { files: ['jeu', 'village', 'acte2', 'acte3'], rigs: ['odilon', 'barnabe', 'ernestine', 'chevre', 'maire', 'honorine', 'philibert', 'celestine', 'grimbert'] },
  ep02: { files: ['jeu', 'village', 'acte2', 'acte3', 'ep02/cast', 'ep02/decors'], rigs: ['odilon', 'barnabe', 'rose', 'gaetan', 'solange', 'loic', 'nounou', 'tampon', 'rivet', 'borne'] },
  ep03: { files: ['jeu', 'village', 'acte2', 'acte3', 'ep03/cast', 'ep03/decors'], rigs: ['odilon', 'philomene', 'philomene_crie', 'clotilde', 'placide', 'mirette', 'tintouin', 'fracasse', 'fracasse_assis', 'amorce', 'echo', 'echo_ravi'] },
  ep04: { files: ['jeu', 'village', 'acte2', 'acte3', 'ep04/avant', 'ep02/cast', 'ep04/cast', 'ep04/decors'], rigs: ['odilon', 'valise', 'valise_ouverte', 'aiguillon', 'aiguillon_panique', 'aiguillon_emu', 'aiguillon_sans', 'berthe', 'berthe_gants', 'hortense', 'hortense_peine', 'ficus', 'roupillon', 'sanzavis', 'sanzavis_nu', 'tampon4', 'pingouin', 'pingouin2', 'pingouin3'] },
  ep05: { files: ['jeu', 'village', 'acte2', 'acte3', 'ep05/cast', 'ep05/decors'], rigs: ['odilon', 'theodule', 'theodule_casquette', 'theodule_fier', 'parangon', 'parangon_trouble', 'vrac', 'paulette', 'paulette_sans', 'germaine', 'virgule', 'rat0', 'rat1', 'rat2', 'rat3'] },
  ep06: { files: ['jeu', 'village', 'acte2', 'acte3', 'ep06/cast', 'ep06/decors'], rigs: ['odilon', 'leonie', 'leonie_triste', 'leonie_emue', 'craque', 'craque_bloque', 'baron', 'gerard', 'vera', 'vera_salle', 'sincere', 'sincere_verte', 'sincere_rouge', 'cafard', 'curiste', 'guichetier'] },
  ep07: { files: ['jeu', 'village', 'acte2', 'acte3', 'ep07/cast', 'ep07/decors'], rigs: ['odilon', 'poli', 'presse', 'menteur', 'borne', 'gaspard', 'gaspard_scrupule', 'honore', 'honore_libre', 'colombe', 'colombe_sans', 'celerine', 'balthazar', 'vigile', 'voyageur1', 'voyageur2', 'voyageur3', 'voyageur4', 'voyageur5'] },
  ep08: { files: ['jeu', 'village', 'acte2', 'acte3', 'ep08/cast', 'ep08/decors'], rigs: ['odilon', 'quittance', 'quittance_emue', 'quittance_lampe', 'quittance_veille', 'quittance_sourire', 'quittance_guichet', 'index', 'constance', 'odenfant', 'odenfant_montre', 'menteur', 'menteur_guichet', 'menteur_assis', 'odilon_assis', 'odilon_guichet', 'barnabe', 'barnabe_amiral', 'rose', 'rose_mer', 'theodule', 'theodule_diplome', 'leonie', 'leonie_reine', 'roupillon', 'tampon4', 'sanzavis', 'pingouin_tuba', 'cliente'] },
};
const episode = args[0] in EPISODES ? args.shift() : 'ep01';
const { files, rigs: RIGS } = EPISODES[episode];
const out = join(here, '../episodes', episode, 'assets');
const want = (part) => !args.length || args.includes(part);
/** « npm run art -- scenes place » : seulement ce lieu. */
const only = (names) => { const pick = names.filter((n) => args.includes(n)); return pick.length ? pick : names; };
const W = 2560, H = 1440, PAD = 1200;
/** Fenêtre de découpe des personnages : plus haute que l'écran, pour ce qu'ils tiennent au-dessus de leur tête. */
const HAUT = 1440, HR = 1700;

for (const d of ['scenes/hd', 'scenes/sd', 'props', 'items', 'rigs']) mkdirSync(join(out, d), { recursive: true });
const font = (name, file, weight) =>
  `@font-face{font-family:'${name}';font-weight:${weight};src:url(data:font/ttf;base64,${readFileSync(join(here, 'fonts', file), 'base64')})}`;
const css = font('Caprasimo', 'cap.ttf', 400) + font('Atkinson Hyperlegible', 'atk.ttf', 400) + font('Atkinson Hyperlegible', 'atkb.ttf', 700);
const code = ['kit', 'cast', 'cast1', 'scenes', 'decors', ...files].map((f) => readFileSync(join(here, f + '.js'), 'utf8')).join('\n');

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: W, height: HR } });
await page.setContent(`<style>${css}*{margin:0}html{background:transparent}svg{display:block}[data-texte]{display:none}</style><div id="r"></div>`);
await page.addScriptTag({ content: code + ';window.A={JEU,ACC,OBJ,C}' });
await page.evaluate(() => Promise.all([...document.fonts].map((f) => f.load())));

const shoot = async (svg, w = W, h = H, vb = `0 0 ${w} ${h}`) => {
  await page.evaluate(([s, w, h, vb]) => { document.getElementById('r').innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}">${s}</svg>`; }, [svg, w, h, vb]);
  return page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: w, height: h } });
};
const save = (img, file) => Promise.all([
  img.clone().webp({ quality: 84, alphaQuality: 90, effort: 4 }).toFile(file + '.webp'),
  img.clone().avif({ quality: 58, effort: 3 }).toFile(file + '.avif'),
]);

// lieux, plan par plan, en deux tailles
if (want('scenes')) for (const name of only(await page.evaluate(() => Object.keys(A.JEU)))) {
  // Aucun texte dans les images : panneaux et titres sont écrits par le jeu, dans la langue choisie.
  const planes = await page.evaluate((n) => A.JEU[n](), name);
  for (const k in planes) planes[k] = planes[k].replace(/<text[\s\S]*?<\/text>/g, '');
  for (const [plane, svg] of Object.entries(planes)) {
    // Les dégradés sont définis dans le plan « fond » : on les redonne à chaque plan.
    const defs = Object.values(planes).join('').match(/<defs>[\s\S]*?<\/defs>/g)?.join('') ?? '';
    const png = await shoot(defs + svg);
    await save(sharp(png), join(out, 'scenes/hd', `${name}-${plane}`));
    await save(sharp(png).resize(1280), join(out, 'scenes/sd', `${name}-${plane}`));
  }
  console.log('lieu', name);
}
// accessoires : recadrés, avec leur position
const props = {};
if (want('props')) for (const name of await page.evaluate(() => Object.keys(A.ACC))) {
  const png = await shoot(await page.evaluate((n) => A.ACC[n](), name));
  const { data, info } = await sharp(png).trim().png().toBuffer({ resolveWithObject: true });
  props[name] = [-info.trimOffsetLeft, -info.trimOffsetTop];
  await save(sharp(data), join(out, 'props', name));
}
if (want('props')) writeFileSync(join(out, 'props.json'), JSON.stringify(props));
if (want('items')) for (const name of await page.evaluate(() => Object.keys(A.OBJ))) {
  const png = await shoot(await page.evaluate((n) => A.OBJ[n](), name), 220, 220);
  await sharp(png).webp({ quality: 90 }).toFile(join(out, 'items', name + '.webp'));
}

// personnages : arbre de pièces + une planche d'images
if (want('rigs')) for (const name of only(RIGS)) {
  const tree = await page.evaluate(([name, PAD]) => {
    const box = document.getElementById('r'), frags = [];
    const parse = (svg) => {
      box.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="2560" height="1440" viewBox="${-PAD} ${-PAD} 2560 1440">${svg}</svg>`;
      const root = box.firstChild, inv = root.getScreenCTM().inverse();
      const walk = (el, node) => {
        let run = [];
        const flush = () => { if (run.length) { node.c.push(frags.push(run.join('')) - 1); run = []; } };
        for (const k of [...el.children]) {
          if (k.dataset.piece) {
            const m = inv.multiply(k.getScreenCTM());
            flush();
            const [px, py] = k.dataset.pivot.split(' ').map(Number);
            const kid = { n: k.dataset.piece, p: [Math.round(px * m.a + m.e), Math.round(py * m.d + m.f)], c: [] };
            node.c.push(kid); walk(k, kid);
          } else if (k.querySelector('[data-piece]')) { flush(); walk(k, node); }
          else {
            const p = inv.multiply(el.getScreenCTM());
            run.push(`<g transform="matrix(${p.a} ${p.b} ${p.c} ${p.d} ${p.e} ${p.f})">${k.outerHTML}</g>`);
          }
        }
        flush(); return node;
      };
      return walk(root, { n: 'racine', p: [0, 0], c: [] });
    };
    const base = parse(A.C[name]());
    if (['odilon', 'poli', 'presse', 'menteur'].includes(name)) for (const ex of ['gene', 'mensonge']) { // expressions : variantes « piece@expression »
      const find = (t, n) => t.c.flatMap((k) => typeof k === 'number' ? [] : k.n === n ? [[t, k]] : find(k, n));
      const alt = parse(A.C[name](ex));
      for (const n of ['visage', 'yeux', 'goutte']) {
        const [[, node]] = find(alt, n).concat([[null, null]]); if (!node) continue;
        node.n = `${n}@${ex}`;
        const [[par, ref]] = find(base, n).concat(find(base, 'casquette'));
        par.c.splice(par.c.indexOf(ref) + 1, 0, node);
      }
    }
    // on ne garde que les morceaux utilisés, renumérotés
    const used = [];
    const renum = (t) => { t.c = t.c.map((k) => typeof k === 'number' ? used.push(frags[k]) - 1 : renum(k)); return t; };
    return { base: renum(base), frags: used };
  }, [name, PAD]);
  const pieces = [];
  for (const [i, svg] of tree.frags.entries()) {
    const png = await shoot(svg, W, HR, `${-PAD} ${-HAUT} ${W} ${HR}`);
    const { data, info } = await sharp(png).trim({ background: '#00000000', threshold: 1 }).png().toBuffer({ resolveWithObject: true });
    pieces.push({ i, data, w: info.width, h: info.height, x: -info.trimOffsetLeft - PAD, y: -info.trimOffsetTop - HAUT });
  }
  // rangement en étagères
  const frames = []; let x = 2, y = 2, row = 0, width = 0;
  for (const p of [...pieces].sort((a, b) => b.h - a.h)) {
    if (x + p.w + 2 > 1400) { x = 2; y += row + 3; row = 0; }
    frames[p.i] = [x, y, p.w, p.h, p.x, p.y]; p.at = [x, y]; x += p.w + 3; row = Math.max(row, p.h); width = Math.max(width, x);
  }
  const atlas = sharp({ create: { width, height: y + row + 2, channels: 4, background: '#00000000' } })
    .composite(pieces.map((p) => ({ input: p.data, left: p.at[0], top: p.at[1] })));
  await save(sharp(await atlas.png().toBuffer()), join(out, 'rigs', name));
  writeFileSync(join(out, 'rigs', name + '.json'), JSON.stringify({ frames, tree: tree.base }));
  console.log('personnage', name, pieces.length, 'images', width + 'x' + (y + row));
}
await browser.close();
