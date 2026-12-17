/**
 * The site's images, in ./media: photos from the old desk site, and some
 * added for the line (the new hackathon and Deloitte photos, Shae's phone, and, on
 * 2026-12-02, Amazon (rotated upright: the original is a sideways phone shot), the Apple first day and offsite, NextGen, the research group and
 * Shae at work for MLX — resized to 1200 px wide from Shae's originals), with
 * their pixel sizes. Every <img> gets width/height from here up front, so the
 * page never moves as photos arrive —
 * the line's choreography is measured off the layout. stories.test.js checks
 * each size against the file.
 */
export const MEDIA = Object.freeze({
    amazon: Object.freeze([675, 1200]),
    apple_first_day: Object.freeze([1200, 984]),
    apple_intern_project: Object.freeze([900, 1200]),
    apple_offsite: Object.freeze([1200, 751]),
    hackathon_champions: Object.freeze([1200, 800]),
    deloitte_office: Object.freeze([900, 1200]),
    deloitte_event: Object.freeze([1200, 900]),
    stanford: Object.freeze([1200, 675]),
    ite_forbes_cover: Object.freeze([798, 670]),
    nextgen: Object.freeze([1200, 800]),
    memo_puralink: Object.freeze([927, 1200]),
    memo_fluency: Object.freeze([927, 1200]),
    research_group: Object.freeze([1200, 799]),
    mlx_working: Object.freeze([1200, 799]),
    eeg: Object.freeze([900, 1200]),
    pixel_lineage: Object.freeze([900, 1600])
});

/**
 * A URL for a file in ./media that works in dev and in the build. The
 * template-literal `new URL` is what Vite turns into a glob over ./media, so
 * the files are fingerprinted into dist.
 */
export function mediaUrl(name) {
    const file = /\.[a-z0-9]+$/i.test(name) ? name : `${name}.jpg`;
    return new URL(`./media/${file}`, import.meta.url).href;
}
