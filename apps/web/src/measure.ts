/**
 * Mesure des visites et de la progression, avec OpenObserve RUM. Même principe que BREACH.
 * Rien ne part sans adresse ni jeton, donnés au build du site publié (en local, sur un fork), pour un robot, avec Do Not Track ou Global Privacy Control, ou si le joueur
 * l'a coupée dans les réglages. Pas de cookie, pas d'enregistrement d'écran ni de clic, et une panne ne gêne jamais la partie.
 */
import type { Measure } from '@odilon/engine';
import type { RumInitConfiguration } from '@openobserve/browser-rum-slim';

type Data = Record<string, string | number | boolean>;
/** Ce que le jeu utilise du SDK. */
export interface Rum {
  init(config: RumInitConfiguration): void;
  addAction(name: string, data?: object): void;
  setGlobalContext(data: object): void;
  setTrackingConsent(consent: 'granted' | 'not-granted'): void;
}
export interface Signals { userAgent: string; webdriver?: boolean; doNotTrack?: string | null; globalPrivacyControl?: boolean; }

export const MAX = 40;
const BOT = /bot|crawl|spider|slurp|meta-(webindexer|externalagent)|facebookexternalhit|headlesschrome|lighthouse|pagespeed|preview/i;
export const forbidden = (n: Signals) => n.webdriver === true || BOT.test(n.userAgent) || n.doNotTrack === '1' || n.globalPrivacyControl === true;

type Loose = Record<string, any>;
const bare = (u: unknown) => (typeof u === 'string' ? u.replace(/[?#].*$/s, '') : u);
const frames = (s: unknown) => (typeof s === 'string' ? s.split('\n').filter((l) => /^\s*at\s/.test(l) || /@.*:\d+:\d+$/.test(l)).join('\n') : s);

/** Dernier regard avant l'envoi : adresses sans paramètres, erreurs sans leur message, et aucune autre action que celles du jeu. */
export function scrub(event: object): boolean {
  const e = event as Loose;
  if (e.view) {
    for (const k of ['url', 'referrer']) if (e.view[k]) e.view[k] = bare(e.view[k]);
    const lcp = e.view.performance?.lcp;
    if (lcp?.resource_url) lcp.resource_url = bare(lcp.resource_url);
  }
  if (e.type === 'error' && e.error) {
    if (e.error.causes?.length) return false; // Leurs messages ne peuvent pas être remplacés.
    e.error.message = '[redacted]';
    for (const k of ['stack', 'handling_stack']) if (e.error[k]) e.error[k] = frames(e.error[k]);
    if (e.error.resource?.url) e.error.resource.url = bare(e.error.resource.url);
  }
  return e.type !== 'action' || e.action?.type === 'custom';
}

export const config = (token: string, site: string, version?: string): RumInitConfiguration => ({
  clientToken: token, applicationId: 'odilon', site, organizationIdentifier: 'default', service: 'odilon', env: 'production', ...(version ? { version } : {}),
  sessionSampleRate: 100, sessionReplaySampleRate: 0, telemetrySampleRate: 0, sessionPersistence: 'local-storage', trackAnonymousUser: false, defaultPrivacyLevel: 'mask',
  // Les images et le dessin en continu noieraient le reste : game_ready donne le temps de chargement.
  trackUserInteractions: false, trackResources: false, trackLongTasks: false, compressIntakeRequests: false, beforeSend: scrub,
});

export interface Options { token?: string; site?: string; version?: string; signals: Signals; off?: boolean; load(): Promise<Rum>; keep?(on: boolean): void; }

/** Les actions envoyées avant l'arrivée du SDK attendent leur tour. */
export function createMeasure({ token, site, version, signals, off = false, load, keep }: Options): Measure & { started: Promise<void> | undefined } {
  const blocked = forbidden(signals);
  let rum: Rum | null = null;
  let loading: Promise<void> | undefined;
  let queue: [string, Data][] = [];
  let on = !off && !blocked;
  const common: Data = {};
  const sending = () => on && !!token && !!site;
  const boot = () => loading ??= load().then((api) => {
    api.init({ ...config(token!, site!, version), trackingConsent: on ? 'granted' : 'not-granted' });
    api.setGlobalContext({ ...common });
    rum = api;
    for (const [name, data] of queue) api.addAction(name, data);
    queue = [];
  }).catch(() => { queue = []; });
  if (sending()) void boot();
  return {
    blocked,
    started: loading,
    get on() { return on; },
    set on(want) {
      keep?.(want);
      on = want && !blocked;
      if (!on) queue = [];
      if (rum) rum.setTrackingConsent(on ? 'granted' : 'not-granted');
      else if (sending()) void boot();
    },
    track(name, data = {}) {
      if (!sending()) return;
      if (rum) rum.addAction(name, data);
      else if (queue.length < MAX) queue.push([name, data]);
    },
    about(data) { Object.assign(common, data); rum?.setGlobalContext({ ...common }); },
  };
}

const KEY = 'odilon.mesure';
export const startMeasure = () => createMeasure({
  token: import.meta.env.VITE_RUM_TOKEN, site: import.meta.env.VITE_RUM_HOST, version: import.meta.env.VITE_APP_VERSION, signals: navigator,
  off: (() => { try { return localStorage.getItem(KEY) === 'off'; } catch { return false; } })(),
  load: async () => (await import('@openobserve/browser-rum-slim')).openobserveRum as unknown as Rum,
  keep: (on) => { try { if (on) localStorage.removeItem(KEY); else localStorage.setItem(KEY, 'off'); } catch { /* Le choix vaut alors pour cette page. */ } },
});
