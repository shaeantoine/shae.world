import { describe, it, expect } from 'vitest';
import { createPulseDetector, isCovered } from './pulse.js';
import { rng } from './rng.js';

/**
 * A synthetic fingertip: a red frame that dims a little on each beat (a sharp systolic dip and a
 * slower recovery, as a real pulse wave has), with drift, grain and an uneven frame rate.
 */
function fingertip({ bpm, seconds = 20, fps = 30, depth = 0.004, drift = 0.03, grain = 0.0012, seed = 'tip', flash = false }) {
    const random = rng(seed);
    const frames = [];
    const period = 60 / bpm;
    for (let t = 0; t < seconds; t += (1 / fps) * (0.8 + random() * 0.5)) {
        const phase = (t % period) / period;
        const wave = phase < 0.15 ? phase / 0.15 : Math.exp(-(phase - 0.15) * 4); // up fast, down slow
        const level = (flash ? 0.62 : 0.45) + drift * Math.sin(t * 0.7) - depth * wave + (random() - 0.5) * grain;
        frames.push([t, flash ? { r: 0.99, g: level, b: level * 0.3, spread: 0.03 } : { r: level, g: level * 0.3, b: level * 0.2, spread: 0.04 }]);
    }
    return frames;
}

function run(frames) {
    const detector = createPulseDetector();
    let out = null;
    for (const [t, frame] of frames) out = detector.push(t, frame);
    return out;
}

describe('a pulse from a fingertip', () => {
    it('knows a fingertip from a room', () => {
        expect(isCovered({ r: 0.5, g: 0.15, b: 0.1, spread: 0.04 })).toBe(true);
        expect(isCovered({ r: 0.5, g: 0.45, b: 0.4, spread: 0.04 }), 'grey: not skin').toBe(false);
        expect(isCovered({ r: 0.5, g: 0.15, b: 0.1, spread: 0.3 }), 'red but uneven: a red room, not a fingertip').toBe(false);
        expect(isCovered({ r: 0.03, g: 0.01, b: 0.01, spread: 0.01 }), 'black: lens cap, or no light at all').toBe(false);
    });

    for (const bpm of [52, 72, 96, 140]) {
        it(`finds ${bpm} beats a minute`, () => {
            const out = run(fingertip({ bpm, seed: `bpm ${bpm}` }));
            expect(out.covered).toBe(true);
            expect(out.bpm).not.toBeNull();
            expect(Math.abs(out.bpm - bpm), `found ${out.bpm}`).toBeLessThanOrEqual(3);
        });
    }

    it('reads the green when a flash saturates the red', () => {
        const out = run(fingertip({ bpm: 66, flash: true, seed: 'flash' }));
        expect(Math.abs(out.bpm - 66), `found ${out.bpm}`).toBeLessThanOrEqual(3);
    });

    it('copes with a slow phone camera (20 fps, dropping frames)', () => {
        const out = run(fingertip({ bpm: 80, fps: 20, seed: 'slow' }));
        expect(Math.abs(out.bpm - 80), `found ${out.bpm}`).toBeLessThanOrEqual(3);
    });

    it('hears a weak pulse through heavy grain and a wandering fingertip', () => {
        const out = run(fingertip({ bpm: 64, depth: 0.0025, grain: 0.004, drift: 0.06, seconds: 24, seed: 'weak' }));
        expect(out.bpm, 'found nothing').not.toBeNull();
        expect(Math.abs(out.bpm - 64), `found ${out.bpm}`).toBeLessThanOrEqual(3);
    });

    it('says nothing until it is sure, and forgets when the fingertip lifts', () => {
        const frames = fingertip({ bpm: 72, seconds: 3 });
        expect(run(frames).bpm, 'three seconds is too soon').toBeNull();
        const lifted = [...fingertip({ bpm: 72 }), [20.1, { r: 0.4, g: 0.4, b: 0.4, spread: 0.2 }]];
        expect(run(lifted)).toMatchObject({ covered: false, bpm: null });
    });

    it('finds no heart in noise', () => {
        const random = rng('noise');
        const frames = Array.from({ length: 600 }, (_, i) => [i / 30, { r: 0.45 + (random() - 0.5) * 0.004, g: 0.13, b: 0.09, spread: 0.04 }]);
        expect(run(frames).bpm).toBeNull();
    });
});
