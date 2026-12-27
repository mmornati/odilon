// Avant tout le reste : une partie commencée à l'ancienne adresse doit être rangée avant que le jeu la cherche.
import './passage.ts';
import '@fontsource-variable/shantell-sans/full.css';
import '@fontsource/galindo/400.css';
import '@fontsource/caveat/600.css';
import '@fontsource/atkinson-hyperlegible/latin-400.css';
import '@fontsource/atkinson-hyperlegible/latin-700.css';
import '@odilon/engine/style.css';
import { type Episode, type EpisodeAssets, Game, I18n, type Library, type Locales, type Texts } from '@odilon/engine';
import { startMeasure } from './measure.ts';

// D'abord la mesure : une page qui n'arrive pas à charger son épisode compte aussi.
const measure = startMeasure();

/** Les épisodes, dans l'ordre. Seul celui que l'on joue est chargé. */
const catalogue: (Library['episodes'][number] & { load(): Promise<{ assets: EpisodeAssets; episode: Episode; locales: Locales }> })[] = [
  { id: 'ep01', name: { fr: '1. Le Mardi sans fin', en: '1. The Endless Tuesday' }, load: () => import('@odilon/ep01') },
  { id: 'ep02', name: { fr: '2. La mer est fermée', en: '2. The Sea Is Closed' }, load: () => import('@odilon/ep02') },
  { id: 'ep03', name: { fr: '3. L’écho de personne', en: '3. Nobody’s Echo' }, load: () => import('@odilon/ep03') },
  { id: 'ep04', name: { fr: '4. La valise du wagon 6', en: '4. The Suitcase from Carriage 6' }, load: () => import('@odilon/ep04') },
  { id: 'ep05', name: { fr: '5. La planète oubliée', en: '5. The Forgotten Planet' }, load: () => import('@odilon/ep05') },
  { id: 'ep06', name: { fr: '6. Le Grand Prix du bobard', en: '6. The Grand Prix of Fibs' }, load: () => import('@odilon/ep06') },
  { id: 'ep07', name: { fr: '7. Odilon en trois exemplaires', en: '7. Odilon in Triplicate' }, load: () => import('@odilon/ep07') },
  { id: 'ep08', name: { fr: '8. La boîte n° 0', en: '8. Box No. 0' }, load: () => import('@odilon/ep08') },
];

const KEY = 'odilon.episode';
const asked = new URLSearchParams(location.search).get('episode');
const last = (() => { try { return localStorage.getItem(KEY); } catch { return null; } })();
const chosen = catalogue.find((e) => e.id === asked) ?? catalogue.find((e) => e.id === last) ?? catalogue[0]!;
try { localStorage.setItem(KEY, chosen.id); } catch { /* On joue alors sans mémoire. */ }

measure.about({ episode: chosen.id, mode: 'solo' });
const { assets, episode, locales } = await chosen.load().catch((e: unknown) => { measure.track('game_failed'); throw e; });
const ui = import.meta.glob<Texts>('../../../packages/engine/locales/*.json', { import: 'default', eager: true });
const all: Locales = Object.fromEntries(Object.entries(locales).map(([lang, texts]) => [lang, { ...ui[`../../../packages/engine/locales/${lang}.json`], ...texts }]));
const i18n = new I18n(all, 'fr', navigator.languages);
const library: Library = { episodes: catalogue, open: (id) => { location.search = `?episode=${id}`; } };
void new Game(document.getElementById('jeu')!, episode, assets, i18n, library, measure).start();
