/**
 * THE LOG — what this page has seen of the visit, printed on the phone card.
 *
 * Shae's LineageOS build logged their own use of the phone at the kernel. This
 * is the visitor's version, kept by the page from the moment they arrive:
 * when, on what kind of screen, how fast they read each story (from its word
 * count and the time they stayed), what they skimmed, when they went back,
 * swiped through photos, left the page and came back, copied something, turned
 * the phone, and the pulse they lent the EEG card. At the phone card it prints
 * out, line by line, then keeps writing live, down to the line they are reading.
 *
 * Only what a page can honestly see, and kept in this page's memory only:
 * nothing is stored or sent, and it's gone when the tab closes (the strip says
 * so). Set in the system's monospace, not Shae Hand: it's the machine talking.
 *
 *   const log = createLog({ now, clock, stories, env });   // stories: [{ label, words }] by index
 *   log.story(i)  log.scrolled()  log.hidden()  log.visible()  log.swiped(i)
 *   log.turned(sideways)  log.copied(text)  log.pulse(bpm)
 *   log.lines()  log.subscribe(fn)  log.elapsed()
 *   createLogStrip(log, { reduced })  →  { element }
 */

import { LINE_COPY } from './copy.js';
import { el } from './dom.js';

const COPY = LINE_COPY.log;
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
/** Read for less than this, it was skimmed (ms). */
export const SKIM_MS = 2500;
const pad = (n) => String(n).padStart(2, '0');
const seconds = (ms) => (ms / 1000).toFixed(1);

/** "[   41.882]": seconds since arrival, as a kernel log stamps them. */
export const stamp = (ms) => `[${(ms / 1000).toFixed(3).padStart(9, ' ')}]`;

/**
 * @param {{ now?: () => number, clock?: () => Date, stories: Array<{ label: string, words: number }>,
 *   env?: { width: number, height: number, touch: boolean, dark: boolean, language: string } }} options
 *   stories by index, as main.js counts them: 0 is the opening and an index past the end the final
 *   screen (neither is a story read).
 */
export function createLog({ now = () => Date.now(), clock = () => new Date(), stories, env = null }) {
    const start = now();
    const lines = [];
    const listeners = new Set();
    let current = 0;
    let enteredAt = 0;
    let pausedHere = 0; // time away from the page while on the current story
    let hiddenAt = null;
    let scrolledYet = false;
    const swipedIn = new Set();
    const reached = new Set();

    const elapsed = () => now() - start;
    const write = (text, at = elapsed()) => {
        const line = { t: at, text };
        lines.push(line);
        for (const fn of listeners) fn(line);
    };
    const isStory = (index) => index > 0 && index < stories.length;

    const arrived = clock();
    write(COPY.arrived(DAYS[arrived.getDay()], `${pad(arrived.getHours())}:${pad(arrived.getMinutes())}:${pad(arrived.getSeconds())}`), 0);
    if (env) {
        write(COPY.screen(env.width, env.height, env.touch, env.dark), 0);
        if (env.language) write(COPY.language(env.language), 0);
    }

    return {
        elapsed,
        lines: () => lines.slice(),
        subscribe(fn) {
            listeners.add(fn);
            return () => listeners.delete(fn);
        },
        scrolled() {
            if (scrolledYet) return;
            scrolledYet = true;
            write(COPY.firstScroll(seconds(elapsed())));
        },
        /** The story being read changed. */
        story(index) {
            if (!Number.isInteger(index) || index === current) return;
            const at = elapsed();
            const previous = current;
            if (isStory(previous) && index > previous) {
                const stayed = at - enteredAt - pausedHere;
                const { label, words } = stories[previous];
                const wpm = words > 0 ? words / (stayed / 60000) : Infinity;
                if (stayed < SKIM_MS || wpm > 700) write(COPY.skimmed(label, seconds(stayed)), at);
                else if (wpm < 60) write(COPY.lingered(label, Math.round(stayed / 1000)), at);
                else write(COPY.read(label, Math.round(wpm / 10) * 10), at);
            }
            if (index < previous && isStory(index)) write(COPY.back(stories[index].label), at);
            current = index;
            enteredAt = at;
            pausedHere = 0;
            if (isStory(index) && stories[index].mark && !reached.has(index)) {
                reached.add(index);
                write(COPY.reached(stories[index].label), at);
            }
        },
        hidden() {
            if (hiddenAt !== null) return;
            hiddenAt = elapsed();
            write(COPY.left, hiddenAt);
        },
        visible() {
            if (hiddenAt === null) return;
            const away = elapsed() - hiddenAt;
            pausedHere += away;
            hiddenAt = null;
            write(COPY.returned(seconds(away)));
        },
        /** A row of photos in story `index` was swiped (logged once per story). */
        swiped(index) {
            if (!isStory(index) || swipedIn.has(index)) return;
            swipedIn.add(index);
            write(COPY.swiped(stories[index].label));
        },
        turned(sideways) { write(COPY.turned(sideways)); },
        copied(text) {
            const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
            if (!clean) return;
            write(COPY.copied(clean.length > 48 ? `${clean.slice(0, 47).trimEnd()}…` : clean));
        },
        pulse(bpm) { if (Number.isFinite(bpm)) write(COPY.pulse(bpm)); }
    };
}

/** Lines shown at most; older ones are summed up in one line at the top. */
const SHOWN = 40;
const PRINT_MS = 70;

/** The strip on the phone card: prints the log so far when it's first seen, then keeps writing. */
export function createLogStrip(log, { reduced = false } = {}) {
    const list = el('ol', { class: 'line-log-lines' });
    const earlier = el('li', { class: 'line-log-earlier', hidden: true });
    const live = el('li', { class: 'line-log-live' });
    const element = el('figure', { class: 'line-log', role: 'group', 'aria-label': COPY.label },
        el('div', { class: 'line-log-paper' },
            list,
            el('p', { class: 'line-log-foot' }, COPY.kept),
            el('p', { class: 'line-log-foot is-mine' }, COPY.mine)));
    list.append(earlier, live);
    live.hidden = true;

    let printed = 0;
    let started = false;
    let visible = false;
    let ticker = 0;
    let queue = [];
    let printing = 0;

    const lineEl = (line) => el('li', {}, el('span', { class: 'line-log-time' }, stamp(line.t)), ' ', line.text);

    function trim() {
        const rows = list.querySelectorAll('li:not(.line-log-earlier):not(.line-log-live)');
        const extra = rows.length - SHOWN;
        if (extra <= 0) return;
        for (let i = 0; i < extra; i += 1) rows[i].remove();
        const hidden = printed - SHOWN;
        earlier.hidden = false;
        earlier.textContent = COPY.earlier(hidden);
    }

    function printNext() {
        printing = 0;
        const line = queue.shift();
        if (!line) return;
        live.before(lineEl(line));
        printed += 1;
        trim();
        if (queue.length) printing = setTimeout(printNext, reduced ? 0 : PRINT_MS);
        else showLive();
    }

    function enqueue(line) {
        queue.push(line);
        if (!printing) printing = setTimeout(printNext, reduced ? 0 : PRINT_MS);
    }

    function showLive() {
        live.hidden = false;
        tick();
    }

    /** The last line: the visitor, now, reading it. A few times a second, only while it's on screen. */
    function tick() {
        live.replaceChildren(el('span', { class: 'line-log-time' }, stamp(log.elapsed())), ' ', COPY.now);
        clearTimeout(ticker);
        if (visible) ticker = setTimeout(tick, 250);
    }

    function start() {
        if (started) return;
        started = true;
        for (const line of log.lines()) enqueue(line);
        log.subscribe(enqueue);
    }

    if (typeof IntersectionObserver === 'function') {
        new IntersectionObserver((entries) => {
            for (const entry of entries) {
                visible = entry.isIntersecting;
                if (visible) start();
                if (visible && !live.hidden) tick();
                if (!visible) clearTimeout(ticker);
            }
        }, { threshold: 0.15 }).observe(element);
    } else {
        visible = true;
        start();
    }

    return { element };
}
