/**
 * Page-level switches, read once from the URL.
 *
 *   ?motion=1     animate even under prefers-reduced-motion (for checking the
 *                 choreography on a machine that asks for less).
 */

const params = new URLSearchParams(typeof window === 'undefined' ? '' : window.location.search);

const truthy = (value) => value !== null && value !== '0' && value !== 'false';

/** The visitor asked for less motion (and did not override it with ?motion=1). */
export const reducedMotion = !truthy(params.get('motion'))
    && Boolean(typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

