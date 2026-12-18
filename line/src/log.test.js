import { describe, it, expect } from 'vitest';
import { createLog, stamp, SKIM_MS } from './log.js';

const STORIES = [
    { label: 'Shae', words: 0 },
    { label: 'Amazon', words: 60 },
    { label: 'Deloitte', words: 70 },
    { label: 'ITE', words: 80 },
    { label: 'phone', words: 70, mark: true }
];

function clocked(env = null) {
    let t = 0;
    const log = createLog({ now: () => t, clock: () => new Date(2026, 11, 18, 9, 41, 7), stories: STORIES, env });
    return { log, at: (ms) => { t = ms; }, texts: () => log.lines().map((line) => line.text) };
}

describe('the log', () => {
    it('starts with the arrival and the screen', () => {
        const { texts } = clocked({ width: 390, height: 844, touch: true, dark: false, language: 'en-AU' });
        expect(texts()).toEqual(['arrived: Friday, 09:41:07', 'screen: 390 x 844, touch, light mode', 'language: en-AU']);
    });

    it('times each story against its words: read, skimmed, or stayed on', () => {
        const { log, at, texts } = clocked();
        at(3200); log.scrolled();
        at(4000); log.story(1);
        at(24000); log.story(2); // 60 words in 20 s
        at(24000 + SKIM_MS - 100); log.story(3); // skimmed
        at(200000); log.story(4); // 80 words in ~3 minutes
        expect(texts().slice(1)).toEqual([
            'first scroll after 3.2 s',
            'read: Amazon (about 180 words a minute)',
            'skimmed: Deloitte (2.4 s)',
            'stayed on: ITE (174 s)',
            'reached: phone'
        ]);
    });

    it('notes going back, and doesn\'t count time away as reading', () => {
        const { log, at, texts } = clocked();
        at(1000); log.story(1);
        at(5000); log.hidden();
        at(65000); log.visible();
        at(69000); log.story(2);
        at(70000); log.story(1);
        expect(texts().slice(1)).toEqual([
            'left the page',
            'came back after 60.0 s',
            'read: Amazon (about 450 words a minute)', // 8 s of reading, not 68
            'back to: Amazon'
        ]);
    });

    it('logs swipes once per story, copies trimmed, and a lent pulse', () => {
        const { log, at, texts } = clocked();
        at(500); log.swiped(2); log.swiped(2); log.swiped(0);
        log.copied('   I took LineageOS\n and extended it to collect my own data at the kernel, then sketched   ');
        log.copied('   ');
        log.pulse(72);
        expect(texts().slice(1)).toEqual([
            'swiped through: Deloitte photos',
            'copied: “I took LineageOS and extended it to collect my…”',
            'lent me a pulse: 72 beats a minute'
        ]);
    });

    it('stamps lines as a kernel log does, and tells listeners as it writes', () => {
        expect(stamp(41882)).toBe('[   41.882]');
        expect(stamp(0)).toBe('[    0.000]');
        const { log, at } = clocked();
        const heard = [];
        log.subscribe((line) => heard.push(line));
        at(1500); log.pulse(60);
        expect(heard).toEqual([{ t: 1500, text: 'lent me a pulse: 60 beats a minute' }]);
    });
});
