// Joue la partie entière dans un vrai navigateur, avec les clics du joueur, en suivant la solution trouvée par le testeur.
// Avant : npm run build. Options : --episode=ep02 à ep07 (ep01 sinon), --acte=acte2 (cet acte seulement), --mobile, --canvas (sans WebGL), --shots=dossier, --browser=firefox|webkit, --langue=en (français sinon)
import { mkdirSync } from 'node:fs';
import * as playwright from 'playwright';
import { preview } from 'vite';
import { VERBS, choices, hotspots } from '../../packages/engine/src/core.ts';
import { explore } from '../../packages/engine/src/solver.ts';

const has = (f) => process.argv.includes(f);
const opt = (f) => process.argv.find((a) => a.startsWith(f + '='))?.slice(f.length + 1);
const id = opt('--episode') ?? 'ep01';
const { episode } = await import(`../../episodes/${id}/src/episode.ts`);
const shots = opt('--shots');
if (shots) mkdirSync(shots, { recursive: true });
const server = await preview({ root: new URL('.', import.meta.url).pathname, preview: { port: 0, host: '127.0.0.1' }, logLevel: 'error' });
const url = `http://127.0.0.1:${server.httpServer.address().port}/`;
const kind = opt('--browser') ?? 'chromium';
const browser = await playwright[kind].launch(kind === 'chromium' ? { executablePath: process.env.CHROME_PATH, args: ['--no-sandbox', ...(has('--canvas') ? ['--disable-gpu', '--disable-3d-apis'] : [])] } : {});
const page = await browser.newPage({ locale: opt('--langue') ?? 'fr', ...(has('--mobile') ? { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: kind !== 'firefox' } : { viewport: { width: 1440, height: 810 } }) });
page.setDefaultTimeout(15_000);
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('requestfailed', (r) => errors.push(`requête : ${r.url()}`));

let n = 0;
const shot = async (name) => { if (shots) await page.screenshot({ path: `${shots}/${String(n++).padStart(2, '0')}-${name}.jpg`, type: 'jpeg', quality: 80 }); };
const saved = () => page.evaluate((key) => JSON.parse(localStorage.getItem(key)).state, `odilon.save.${id}`);
/** Passe les répliques jusqu'à ce que la main revienne au joueur. */
const settle = async () => {
  for (let i = 0; i < 400; i++) {
    const ready = await page.evaluate(() => !!document.querySelector('.od-end') || !document.querySelector('.od-busy'));
    if (ready) return;
    await page.keyboard.press('Escape');
    await page.waitForTimeout(25);
  }
  throw new Error('La main ne revient jamais au joueur.');
};
const bag = async () => { if (!(await page.locator('.od-items').count())) await page.locator('.od-bag').click(); };
const zone = async (id, retry = true) => {
  const box = await page.locator(`[data-id=${id}]`).boundingBox();
  // Une autre zone ou la barre peut recouvrir le centre : on vise un point réellement cliquable, comme un joueur.
  const p = await page.evaluate(([id, b]) => {
    for (const fy of [0.5, 0.3, 0.15, 0.7, 0.85]) for (const fx of [0.5, 0.25, 0.75, 0.1, 0.9]) {
      const x = b.x + b.width * fx, y = b.y + b.height * fy;
      if (document.elementFromPoint(x, y)?.closest(`[data-id=${id}]`)) return [x, y];
    }
    return null;
  }, [id, box]);
  // La sacoche ouverte cache le bas de l'image : comme un joueur, on la referme.
  if (!p && retry && await page.locator('.od-items').count()) { await page.locator('.od-bag').click(); return zone(id, false); }
  if (!p) throw new Error(`Zone inaccessible : ${id}`);
  await page.mouse.click(...p);
};

const act = opt('--acte');
const solution = act ? explore(episode, act).solution : episode.acts.flatMap((a, i) => explore(episode, i ? a : undefined).solution);
await page.goto(`${url}?episode=${id}${act ? `&chapitre=${act}` : ''}`);
await page.waitForSelector('[data-ready]');
await page.waitForTimeout(400);
await shot('titre');
await page.locator('.od-titlemenu .od-main').click();
await page.waitForSelector('.od-bubble:not([hidden])');
await page.waitForTimeout(700);
await shot('intro');
await settle();
const known = new Set();
for (const [i, a] of solution.entries()) {
  if (a.t === 'verb') {
    await zone(a.on);
    const spot = hotspots(episode, await saved()).find((h) => h.id === a.on);
    const verbs = VERBS.filter((v) => spot.verbs[v]);
    if (i < 3) await shot(`menu-${a.on}`);
    await page.locator('.od-pop button').nth(verbs.indexOf(a.verb)).click();
  } else if (a.t === 'say') {
    // Une phrase à composer (écho, dispute à recoller) se choisit en deux temps, puis se dit ; les autres, d'un clic.
    const { pick } = choices(episode, await saved()).find((c) => c.id === a.choice);
    if (pick) {
      await page.locator(`[data-debut="${pick[0]}"]`).click();
      await page.locator(`[data-fin="${pick[1]}"]`).click();
      if (!known.has(pick[0])) { known.add(pick[0]); await shot(`grille-${pick[0]}`); }
      await page.locator('[data-go]').click();
    } else await page.locator(`[data-choice="${a.choice}"]`).click();
  }
  else if (a.t === 'hero') await page.locator(`[data-hero=${a.hero}]`).click();
  else if (a.t === 'leave') await page.locator('.od-leave').click();
  else {
    await bag();
    const first = a.item ?? a.a;
    await page.locator(`[data-item=${first}]`).click();
    if (a.t === 'look') await page.locator('.od-pop button').first().click();
    else if (a.t === 'use') await page.locator('.od-pop button').nth(1).click();
    else {
      await page.locator('.od-pop button').last().click();
      if (a.t === 'combine') await page.locator(`[data-item=${a.b}]`).click(); else await zone(a.on);
    }
  }
  await page.waitForFunction(() => document.querySelector('.od-bubble:not([hidden])') || !document.querySelector('.od-busy') || document.querySelector('.od-end'));
  const key = a.on ?? a.hero ?? a.choice ?? a.item;
  if (!known.has(key)) { known.add(key); await page.waitForTimeout(250); await shot(key ?? a.t); }
  await settle();
  if (await page.locator('.od-talk:not([hidden])').count() && !known.has('choix')) { known.add('choix'); await shot('choix'); }
  if (i === Math.floor(solution.length / 2)) { // on ferme et on rouvre : la partie doit reprendre
    const before = await saved();
    await page.reload();
    await page.waitForSelector('[data-ready]');
    await page.locator('.od-titlemenu .od-main').click();
    await page.waitForSelector('.od-zone, .od-talk:not([hidden])');
    if (JSON.stringify(before) !== JSON.stringify(await saved())) throw new Error('La reprise a changé la partie.');
    await page.locator('.od-book').click();
    await shot('carnet');
    await page.keyboard.press('Escape');
    await settle();
  }
}
await page.waitForSelector('.od-end');
await shot('fin');
const renderer = await page.evaluate(() => document.getElementById('jeu').dataset.renderer);
await browser.close();
await server.close();
if (errors.length) { console.error(errors); process.exit(1); }
console.log(`Partie finie en ${solution.length} actions, sans erreur (${kind}, ${renderer}${has('--mobile') ? ', téléphone' : ''}).`);
process.exit(0);
