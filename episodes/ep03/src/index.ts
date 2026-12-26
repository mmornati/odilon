import type { EpisodeAssets, Locales, RigData, Texts } from '@odilon/engine';
import props from '../assets/props.json';
import { episode } from './episode.ts';

const files = import.meta.glob<string>('../assets/**/*.{avif,webp}', { query: '?url', import: 'default', eager: true });
const rigs = import.meta.glob<RigData>('../assets/rigs/*.json', { import: 'default', eager: true });
const texts = import.meta.glob<Texts>('../locales/*.json', { import: 'default', eager: true });
const short = <T>(map: Record<string, T>, cut: RegExp) => Object.fromEntries(Object.entries(map).map(([k, v]) => [k.replace(cut, '').replace(/\.json$/, ''), v]));

export { episode };
export const locales: Locales = short(texts, /^.*\//);
export const assets: EpisodeAssets = { urls: short(files, /^\.\.\/assets\//), rigs: short(rigs, /^.*\//), props: props as unknown as Record<string, [number, number]> };
