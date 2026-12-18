/**
 * A PULSE FROM A FINGERTIP — the signal processing behind the EEG card's demo (heart.js).
 *
 * A fingertip pressed over a camera turns the picture red: light passing through
 * skin. Each heartbeat pushes a little more blood into the fingertip, which
 * absorbs a little more light, so the picture dims very slightly, once a beat
 * (photoplethysmography, as in a pulse oximeter). This takes the picture's mean
 * colour, frame by frame, and finds that rhythm:
 *
 *   covered   whether a fingertip is over the camera (red, dark-ish, even);
 *   value     the pulse wave, for drawing: detrended, smoothed, inverted (so a
 *             beat goes up), and scaled to about ±1;
 *   bpm       beats a minute, once the rhythm (rhythm(): how the last 8 s of the
 *             wave line up with themselves, one beat apart) reads the same twice
 *             running; else null.
 *
 * Frames arrive irregularly (a phone's camera runs at 24–60 fps and drops some),
 * so every filter here is in seconds, not samples. Pure: tests feed it
 * synthetic fingertips.
 */

/** Whether a frame looks like a fingertip over the lens: mostly red, and even across the frame. */
export function isCovered({ r, g, b, spread }) {
    return r > 0.1 && r > 1.3 * g && r > 1.3 * b && spread < 0.14;
}

const ease = (dt, tau) => 1 - Math.exp(-dt / tau);

/** Settling time after a fingertip arrives, before the wave is trusted (s). */
const WARMUP = 1.6;
/** The rhythm is found over this much of the recent wave (s), once at least MIN_SPAN of it is in. */
const SPAN = 8;
const MIN_SPAN = 6;
const RATE = 25; // the wave, resampled evenly for the rhythm (Hz)
const DRIFT_TAU = 0.35; // for drawing, anything slower than this is drift, not a heartbeat (s)
const SLOWEST = 40;
const FASTEST = 180;

/**
 * The heart rate in `wave` ([t, v] since the fingertip arrived, uneven in time), or null: the lag at
 * which the wave best matches itself, between FASTEST and SLOWEST beats a minute (autocorrelation).
 * Takes the shortest lag that matches nearly as well as the best, so a rhythm isn't read at half speed.
 */
export function rhythm(wave) {
    if (wave.length < 2 || wave[wave.length - 1][0] - wave[0][0] < MIN_SPAN) return null;
    const end = wave[wave.length - 1][0];
    const start = Math.max(wave[0][0], end - SPAN);
    const even = [];
    let k = 0;
    for (let t = start; t <= end; t += 1 / RATE) {
        while (k < wave.length - 2 && wave[k + 1][0] < t) k += 1;
        const [t0, v0] = wave[k];
        const [t1, v1] = wave[k + 1];
        even.push(t1 > t0 ? v0 + ((v1 - v0) * (t - t0)) / (t1 - t0) : v0);
    }
    // Less its own one-second average, twice (the first pass leaves a little of a curving drift; the
    // second takes that too), so no slow drift can pass for a rhythm.
    const half = Math.round(RATE / 2);
    const detrend = (signal) => signal.map((v, i) => {
        let sum = 0;
        let n = 0;
        for (let j = Math.max(0, i - half); j <= Math.min(signal.length - 1, i + half); j += 1) { sum += signal[j]; n += 1; }
        return v - sum / n;
    });
    // Near the window's ends the average has only one side to go on and can't follow the drift:
    // those samples are dropped.
    const detrended = detrend(detrend(even)).slice(2 * half, -2 * half);
    if (detrended.length < RATE * (MIN_SPAN - 2)) return null;
    // And smoothed over a fifth of a second: the camera's grain decorrelates; a heartbeat doesn't.
    const x = detrended.map((_, i) => {
        let sum = 0;
        let n = 0;
        for (let j = Math.max(0, i - 2); j <= Math.min(detrended.length - 1, i + 2); j += 1) { sum += detrended[j]; n += 1; }
        return sum / n;
    });
    const energy = x.reduce((sum, v) => sum + v * v, 0);
    if (!(energy > 0)) return null;
    const corr = (lag) => {
        if (lag >= x.length - RATE) return 0;
        let sum = 0;
        for (let i = lag; i < x.length; i += 1) sum += x[i] * x[i - lag];
        return (sum / energy) * (x.length / (x.length - lag));
    };
    const shortest = Math.floor((60 / FASTEST) * RATE);
    const longest = Math.ceil((60 / SLOWEST) * RATE);
    const scores = [];
    for (let lag = shortest; lag <= longest; lag += 1) scores.push(corr(lag));
    // Past the first dip: until then it's the wave matching itself a moment later, not a beat later.
    let from = 0;
    while (from < scores.length - 1 && scores[from + 1] < scores[from]) from += 1;
    const peaks = [];
    for (let i = Math.max(1, from); i < scores.length - 1; i += 1) if (scores[i] >= scores[i - 1] && scores[i] > scores[i + 1]) peaks.push(i);
    if (!peaks.length) return null;
    const best = Math.max(...peaks.map((i) => scores[i]));
    if (best < 0.42) return null;
    // The first peak that comes close to the best one.
    const at = peaks.find((i) => scores[i] >= best * 0.7);
    // A real rhythm lines up two beats along as well; a chance match in noise doesn't.
    if (corr(2 * (shortest + at)) < 0.3) return null;
    const [a, b, c] = [scores[at - 1] ?? scores[at], scores[at], scores[at + 1] ?? scores[at]];
    const shift = a - 2 * b + c === 0 ? 0 : (0.5 * (a - c)) / (a - 2 * b + c); // between samples
    return 60 / ((shortest + at + shift) / RATE);
}

export function createPulseDetector() {
    let last = null;
    let since = null; // when the fingertip arrived
    let channel = null;
    let slow = 0; // the drift, followed twice over (each stage a smooth exponential average)
    let slower = 0;
    let smooth = 0;
    let envelope = 0;
    let wave = [];
    let estimates = [];
    let checked = -Infinity;
    let bpm = null;

    function reset() {
        since = null;
        channel = null;
        smooth = 0;
        envelope = 0;
        wave = [];
        estimates = [];
        checked = -Infinity;
        bpm = null;
    }

    return {
        /**
         * One frame: its time (s) and its mean colour (0–1), and how uneven it is (`spread`: the
         * standard deviation of brightness across it).
         */
        push(t, frame) {
            const dt = last === null ? 0 : Math.min(0.25, Math.max(0, t - last));
            last = t;
            const covered = isCovered(frame);
            if (!covered) {
                reset();
                return { covered, value: 0, bpm: null, settling: false };
            }
            // Red carries the pulse best, unless a flash has saturated it; then green does.
            const pick = frame.r > 0.93 ? 'g' : 'r';
            const x = -frame[pick]; // more blood, less light: invert, so a beat goes up
            if (since === null || pick !== channel) {
                reset();
                since = t;
                channel = pick;
                slow = x;
                slower = 0;
            }
            // For drawing: the slow drift (pressure, light) taken away in two smooth stages, then the
            // camera's grain. (The rhythm is found from the raw colour, below: rhythm() takes the drift
            // away itself, on evenly spaced samples, which an uneven frame rate can't disturb.)
            slow += (x - slow) * ease(dt, DRIFT_TAU);
            slower += (x - slow - slower) * ease(dt, DRIFT_TAU);
            smooth += (x - slow - slower - smooth) * ease(dt, 0.06);
            envelope += (Math.abs(smooth) - envelope) * ease(dt, 1.8);
            const settling = t - since < WARMUP;
            if (!settling) {
                wave.push([t, x]);
                while (wave.length && wave[0][0] < t - SPAN - 1) wave.shift();
                // Twice a second: the rhythm, believed once three readings in a row agree (and kept while
                // later ones stay close to it).
                if (t - checked >= 0.5) {
                    checked = t;
                    const found = rhythm(wave);
                    estimates = found === null ? [] : [...estimates.slice(-2), found];
                    const agreed = estimates.length === 3 && Math.max(...estimates) - Math.min(...estimates) <= 4;
                    if (agreed) bpm = Math.round(estimates.reduce((a, b) => a + b, 0) / 3);
                    else if (found === null || (bpm !== null && Math.abs(found - bpm) > 8)) bpm = null;
                }
            }
            const value = Math.max(-3, Math.min(3, smooth / (envelope * 1.6 + 1e-9))); // heart.js rounds tall beats off
            return { covered, value: settling ? value * ((t - since) / WARMUP) : value, bpm, settling };
        },
        reset
    };
}
