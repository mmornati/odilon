import '@fontsource-variable/shantell-sans/full.css';
import '@fontsource/galindo/400.css';
import '@fontsource/caveat/600.css';
import '@fontsource/atkinson-hyperlegible/latin-400.css';
import '@fontsource/atkinson-hyperlegible/latin-700.css';
import '@odilon/engine/style.css';
import { Game, I18n, type Locales, type Texts } from '@odilon/engine';
import { assets, episode, locales } from '@odilon/ep01';

const ui = import.meta.glob<Texts>('../../../packages/engine/locales/*.json', { import: 'default', eager: true });
const all: Locales = Object.fromEntries(Object.entries(locales).map(([lang, texts]) => [lang, { ...ui[`../../../packages/engine/locales/${lang}.json`], ...texts }]));
const i18n = new I18n(all, 'fr', navigator.languages);
void new Game(document.getElementById('jeu')!, episode, assets, i18n).start();
