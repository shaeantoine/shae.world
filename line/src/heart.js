/**
 * THE LINE, BEATING — the EEG card's demo: the visitor's own pulse, read by
 * their camera through a fingertip (pulse.js) and drawn as the site's line.
 *
 * The red chip on Shae's board, the AD8232, was made to read hearts; Shae
 * pointed it at a brain. This lets the visitor do the first half themselves:
 * tap, cover the camera with a fingertip, and the line that runs across the
 * card (edge to edge of the screen, in the line's ink and weight) starts to
 * beat with their heart, a heart monitor's sweep. Once the rhythm is sure,
 * their heart rate appears in Shae's hand. After a few steady seconds, or when
 * the fingertip lifts, the camera turns off and the trace stays, with the turn:
 * "My board read a brain the same way."
 *
 * The camera's picture never leaves the page: each frame is shrunk to a few
 * dozen pixels, averaged, and dropped. On a phone it asks for the back camera
 * (and its flash, where the browser allows a page to turn it on; elsewhere a
 * lit room is enough). It runs only while the card is on screen and the page
 * is visible. Without a camera, or permission, it says so and the card reads
 * as before.
 *
 *   createHeart({ onPulse }) → { element }   onPulse(bpm): for the log
 *
 * No reduced-motion variant: the line moves only at the visitor's own heart's
 * pace, and only once they've asked it to.
 */

import { createPulseDetector } from './pulse.js';
import { INK } from './render.js';
import { el, arrow } from './dom.js';
import { LINE_COPY } from './copy.js';
import { rng } from './rng.js';

const COPY = LINE_COPY.pulse;
const HEIGHT = 150; // the line's band, CSS px
const SWEEP = 4.5; // seconds across the screen
const GAP = 0.35; // the gap ahead of the pen (s), as on a heart monitor
const STEADY_FOR = 7; // seconds of a sure rhythm before it stops by itself
const LIFTED_FOR = 2.5; // seconds without a fingertip, once read, before it stops
const LONGEST = 60;
const SAMPLE = { w: 40, h: 30 }; // the camera's picture, shrunk to this before averaging

export function createHeart({ onPulse = () => {} } = {}) {
    const canvas = el('canvas', { class: 'line-heart-line', 'aria-hidden': 'true', style: { height: `${HEIGHT}px` } });
    const bpmEl = el('span', { class: 'line-heart-bpm' });
    const unit = el('span', { class: 'line-heart-unit' }, COPY.unit);
    const readout = el('p', { class: 'line-heart-readout', hidden: true }, bpmEl, ' ', unit);
    const status = el('p', { class: 'line-heart-status', 'aria-live': 'polite' });
    const go = el('button', { type: 'button', class: 'line-heart-go' }, el('span', {}, COPY.start), ' ', arrow({ width: 26, height: 12 }));
    const privacy = el('p', { class: 'line-heart-privacy' }, COPY.privacy);
    const video = el('video', { class: 'line-heart-video', playsinline: true, muted: true, autoplay: true, 'aria-hidden': 'true' });
    const element = el('div', { class: 'line-heart', role: 'group', 'aria-label': COPY.label, dataset: { state: 'idle' } },
        readout, canvas, status, el('p', { class: 'line-heart-actions' }, go), privacy, video);
    video.muted = true;

    const sampler = typeof document !== 'undefined' ? document.createElement('canvas') : null;
    if (sampler) { sampler.width = SAMPLE.w; sampler.height = SAMPLE.h; }
    const sg = sampler?.getContext('2d', { willReadFrequently: true });

    let stream = null;
    let detector = createPulseDetector();
    let trace = []; // [t, value] over the last sweep
    let state = 'idle'; // idle | starting | running | done | unavailable
    let startedAt = 0;
    let lastCovered = 0;
    let steadySince = null;
    let bpm = null;
    let shownBpm = null;
    let frame = 0;
    let videoFrame = 0;
    let size = null;
    let onScreen = true;
    let stoppedAt = 0; // when the trace was frozen (it's drawn as of then)

    const nowS = () => performance.now() / 1000;

    function fit() {
        const width = Math.max(200, Math.round(canvas.clientWidth || window.innerWidth || 390));
        const dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(HEIGHT * dpr);
        const g = canvas.getContext('2d');
        g?.setTransform(dpr, 0, 0, dpr, 0, 0);
        size = { g, w: width, h: HEIGHT };
    }

    /** The line at rest: flat, with a hand's waver, from one edge of the screen to the other. */
    function drawFlat() {
        if (!size) fit();
        const { g, w, h } = size;
        if (!g) return;
        g.clearRect(0, 0, w, h);
        const random = rng('line:heart:flat');
        g.strokeStyle = INK;
        g.lineWidth = 1.8;
        g.lineCap = 'round';
        g.lineJoin = 'round';
        g.beginPath();
        for (let x = 0; x <= w; x += 6) {
            const y = h / 2 + (random() - 0.5) * 1.2;
            if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
        }
        g.stroke();
    }

    /** The sweep: the last SWEEP seconds of the wave, the pen moving left to right and wrapping. */
    function drawTrace(t) {
        if (!size) fit();
        const { g, w, h } = size;
        if (!g) return;
        g.clearRect(0, 0, w, h);
        g.strokeStyle = INK;
        g.fillStyle = INK;
        g.lineWidth = 1.8;
        g.lineCap = 'round';
        g.lineJoin = 'round';
        const mid = h / 2;
        const amp = h * 0.3;
        const xOf = (s) => (((s - startedAt) % SWEEP) / SWEEP) * w;
        // A tall beat is rounded off before the edge, not cut flat by it.
        const yOf = (v) => mid - 1.4 * Math.tanh(v / 1.4) * amp;
        // Smooth curves through the frames' points (through their midpoints), broken where the pen wraps.
        g.beginPath();
        let prev = null;
        for (const [s, v] of trace) {
            if (t - s > SWEEP - GAP) continue;
            const x = xOf(s);
            const y = yOf(v);
            if (prev === null || x < prev[0]) g.moveTo(x, y);
            else g.quadraticCurveTo(prev[0], prev[1], (prev[0] + x) / 2, (prev[1] + y) / 2);
            prev = [x, y];
        }
        if (prev) g.lineTo(prev[0], prev[1]);
        g.stroke();
        // Ahead of the pen, until the trace comes round, the line at rest.
        const pen = trace.length ? trace[trace.length - 1] : [t, 0];
        const penX = xOf(pen[0]);
        const restFrom = penX + (GAP / SWEEP) * w;
        const firstLap = t - startedAt < SWEEP;
        g.beginPath();
        if (firstLap) { g.moveTo(Math.min(w, restFrom), mid); g.lineTo(w, mid); }
        g.stroke();
        g.beginPath();
        g.arc(penX, yOf(pen[1]), 2.6, 0, Math.PI * 2);
        g.fill();
    }

    function setState(next, text = '') {
        state = next;
        element.dataset.state = next;
        status.textContent = text;
        go.firstChild.textContent = next === 'running' || next === 'starting' ? COPY.stop : next === 'done' ? COPY.again : COPY.start;
        privacy.hidden = next === 'done';
    }

    function showBpm(value) {
        if (value === shownBpm) return;
        shownBpm = value;
        readout.hidden = value === null;
        bpmEl.textContent = value === null ? '' : String(value);
    }

    /** One picture from the camera: shrunk, averaged, handed to the detector, dropped. */
    function sample() {
        if (!sg || video.readyState < 2) return;
        sg.drawImage(video, 0, 0, SAMPLE.w, SAMPLE.h);
        const { data } = sg.getImageData(0, 0, SAMPLE.w, SAMPLE.h);
        let r = 0;
        let gr = 0;
        let b = 0;
        let lum = 0;
        let lum2 = 0;
        const n = data.length / 4;
        for (let i = 0; i < data.length; i += 4) {
            r += data[i];
            gr += data[i + 1];
            b += data[i + 2];
            const l = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
            lum += l;
            lum2 += l * l;
        }
        const mean = lum / n;
        const spread = Math.sqrt(Math.max(0, lum2 / n - mean * mean)) / 255;
        const t = nowS();
        const out = detector.push(t, { r: r / n / 255, g: gr / n / 255, b: b / n / 255, spread });
        trace.push([t, out.value]);
        while (trace.length && trace[0][0] < t - SWEEP) trace.shift();
        if (out.covered) lastCovered = t;
        if (out.bpm !== null) {
            bpm = out.bpm;
            if (steadySince === null) steadySince = t;
        } else {
            steadySince = null;
        }
        showBpm(out.bpm ?? (out.covered ? shownBpm : null));
        if (state === 'running') {
            status.textContent = !out.covered ? (bpm !== null ? COPY.lost : COPY.cover) : out.settling ? COPY.hold : out.bpm === null ? COPY.finding : '';
            if (steadySince !== null && t - steadySince >= STEADY_FOR) finish();
            else if (bpm !== null && t - lastCovered >= LIFTED_FOR) finish();
            else if (t - startedAt >= LONGEST) finish();
        }
    }

    function loop() {
        frame = 0;
        if (state !== 'running') return;
        drawTrace(nowS());
        frame = requestAnimationFrame(loop);
    }

    function listen() {
        if (state !== 'running') return;
        if (typeof video.requestVideoFrameCallback === 'function') {
            videoFrame = video.requestVideoFrameCallback(() => { sample(); listen(); });
        } else {
            videoFrame = requestAnimationFrame(() => { sample(); listen(); });
        }
    }

    function release() {
        cancelAnimationFrame(frame);
        frame = 0;
        if (typeof video.cancelVideoFrameCallback === 'function') video.cancelVideoFrameCallback(videoFrame);
        else cancelAnimationFrame(videoFrame);
        for (const track of stream?.getTracks() ?? []) track.stop();
        stream = null;
        video.srcObject = null;
    }

    async function start() {
        if (!navigator.mediaDevices?.getUserMedia) {
            setState('unavailable', COPY.unavailable);
            return;
        }
        setState('starting', COPY.starting);
        try {
            stream = await navigator.mediaDevices.getUserMedia({
                audio: false,
                video: { facingMode: { ideal: 'environment' }, width: { ideal: 320 }, height: { ideal: 240 }, frameRate: { ideal: 30 } }
            });
        } catch {
            stream = null;
            setState('unavailable', COPY.unavailable);
            return;
        }
        if (state !== 'starting') { release(); return; } // stopped while it asked
        const track = stream.getVideoTracks()[0];
        // The flash, where a page may turn it on: a fingertip lit from behind reads far better.
        try {
            if (track?.getCapabilities?.().torch) await track.applyConstraints({ advanced: [{ torch: true }] });
        } catch { /* no flash: a lit room will do */ }
        video.srcObject = stream;
        try { await video.play(); } catch { /* autoplay with muted + playsinline: it plays */ }
        detector = createPulseDetector();
        trace = [];
        bpm = null;
        steadySince = null;
        showBpm(null);
        startedAt = nowS();
        lastCovered = startedAt;
        setState('running', COPY.cover);
        listen();
        if (!frame) frame = requestAnimationFrame(loop);
    }

    function finish() {
        stoppedAt = nowS();
        release();
        if (bpm !== null) {
            setState('done', COPY.result(bpm));
            showBpm(bpm);
            drawTrace(stoppedAt);
            onPulse(bpm);
        } else {
            setState('idle', '');
            showBpm(null);
            drawFlat();
        }
    }

    go.addEventListener('click', () => {
        if (state === 'running' || state === 'starting') finish();
        else start();
    });

    // Only while it can be seen: off screen, or the page hidden, the camera goes off.
    document.addEventListener('visibilitychange', () => { if (document.hidden && (state === 'running' || state === 'starting')) finish(); });
    if (typeof IntersectionObserver === 'function') {
        new IntersectionObserver(([entry]) => {
            onScreen = entry.isIntersecting;
            if (!onScreen && (state === 'running' || state === 'starting')) finish();
        }).observe(element);
    }

    let width = 0;
    const onResize = () => {
        const next = canvas.clientWidth;
        if (next === width) return;
        width = next;
        fit();
        if (state === 'running') drawTrace(nowS()); else if (state === 'done') drawTrace(stoppedAt); else drawFlat();
    };
    if (typeof ResizeObserver === 'function') new ResizeObserver(onResize).observe(canvas);
    requestAnimationFrame(onResize);
    setState('idle', '');

    return { element, state: () => state };
}
