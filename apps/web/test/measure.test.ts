import { describe, expect, it, vi } from 'vitest';
import { MAX, type Rum, type Signals, config, createMeasure, forbidden, scrub } from '../src/measure.ts';

const human: Signals = { userAgent: 'Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0', webdriver: false, doNotTrack: null };
const fake = () => {
  const api = { init: vi.fn(), addAction: vi.fn(), setGlobalContext: vi.fn(), setTrackingConsent: vi.fn() } satisfies Rum;
  return { api, load: vi.fn(async () => api) };
};

describe('la mesure des visites', () => {
  it.each([['jeton', { token: '', site: 'mesure.example' }], ['adresse', { token: 'x', site: '' }]])('ne charge rien sans %s', (_, given) => {
    const { load } = fake();
    const m = createMeasure({ ...given, signals: human, load });
    m.track('step');
    m.on = true;
    expect(load).not.toHaveBeenCalled();
  });
  it.each<[string, Signals]>([
    ['un robot', { userAgent: 'Googlebot/2.1' }], ['un navigateur automatisé', { ...human, webdriver: true }],
    ['Do Not Track', { ...human, doNotTrack: '1' }], ['Global Privacy Control', { ...human, globalPrivacyControl: true }],
  ])('ne démarre pas pour %s, même si on coche la case', (_, signals) => {
    const { load } = fake();
    const m = createMeasure({ token: 'x', site: 'mesure.example', signals, load });
    m.on = true;
    expect([forbidden(signals), m.blocked, m.on]).toEqual([true, true, false]);
    expect(load).not.toHaveBeenCalled();
  });
  it('garde les actions en attendant le SDK, sans déborder', async () => {
    const { api, load } = fake();
    const m = createMeasure({ token: 'x', site: 'mesure.example', version: 'v', signals: human, load });
    m.about({ episode: 'ep01' });
    for (let i = 0; i < MAX + 5; i++) m.track('step', { i });
    await m.started;
    expect(api.init.mock.calls[0]![0]).toMatchObject({ service: 'odilon', site: 'mesure.example', version: 'v', trackingConsent: 'granted' });
    expect(api.setGlobalContext).toHaveBeenCalledWith({ episode: 'ep01' });
    expect(api.addAction).toHaveBeenCalledTimes(MAX);
    expect(api.addAction.mock.calls[0]).toEqual(['step', { i: 0 }]);
  });
  it('se coupe et se remet, et s’en souvient', async () => {
    const { api, load } = fake();
    const keep = vi.fn();
    const m = createMeasure({ token: 'x', site: 'mesure.example', signals: human, load, keep });
    await m.started;
    m.on = false;
    m.track('step');
    expect(api.addAction).not.toHaveBeenCalled();
    m.on = true;
    m.track('step');
    expect(api.addAction).toHaveBeenCalledTimes(1);
    expect(api.setTrackingConsent.mock.calls).toEqual([['not-granted'], ['granted']]);
    expect(keep.mock.calls).toEqual([[false], [true]]);
  });
  it('coupée avant l’arrivée du SDK, n’envoie rien', async () => {
    const { api, load } = fake();
    const m = createMeasure({ token: 'x', site: 'mesure.example', signals: human, load });
    m.track('step');
    m.on = false;
    await m.started;
    expect(api.init.mock.calls[0]![0]).toMatchObject({ trackingConsent: 'not-granted' });
    expect(api.addAction).not.toHaveBeenCalled();
  });
  it('ne gêne pas la partie si le SDK manque', async () => {
    const m = createMeasure({ token: 'x', site: 'mesure.example', signals: human, load: async () => { throw new Error('hors ligne'); } });
    await m.started;
    expect(() => m.track('step')).not.toThrow();
  });
  it('n’envoie ni paramètres d’adresse, ni message d’erreur, ni clic', () => {
    const e = { type: 'error', view: { url: 'https://o.example/?episode=ep02#x' }, error: { message: 'secret', stack: 'Error: secret\n    at a (https://o.example/a.js:1:2)' } };
    expect(scrub(e)).toBe(true);
    expect(e.view.url).toBe('https://o.example/');
    expect(JSON.stringify(e)).not.toContain('secret');
    expect(scrub({ type: 'error', error: { message: 'x', causes: [{}] } })).toBe(false);
    expect(scrub({ type: 'action', action: { type: 'click' } })).toBe(false);
    expect(config('x', 'mesure.example')).toMatchObject({ sessionReplaySampleRate: 0, trackUserInteractions: false, trackAnonymousUser: false, sessionPersistence: 'local-storage' });
  });
});
