# shae.world

My personal website, **One Line**: my stories in my own handwriting, with a
single ink line drawing itself behind them as you scroll, which turns out at the
end to be a portrait of me. Everyone gets the same site, on a phone or a computer.

Plain JavaScript and Vite, with no runtime dependencies.

(The site used to be a 3D model of my desk. That version is archived on the
`desk` branch.)

## Running it

```
cd line
npm install
npm run dev        # the site, with hot reload
npm run build      # → line/dist/, what gets deployed
npm run preview    # serve line/dist/ locally
npm test           # vitest
```

`render.yaml` deploys it to Render as a static site: Render runs
`cd line && npm ci && npm run build` and publishes `line/dist`.

## How it's put together

```
line/
├── index.html          the page: just the loading veil; main.js builds the rest
├── public/fonts/       Shae Hand, a font traced from photos of my handwriting
├── public/             also the icons and the link-preview image (og-image.png), drawn from the portrait and
│                       Shae Hand by share-images.mjs (kept outside the repo, with the test harness)
└── src/
    ├── main.js         builds the page, measures it, draws each frame on scroll, the address bar, the final screen's thread
    ├── stories.js      the stories, in order, and what each card shows
    ├── copy.js         every word on the site: each card's paragraph and quiet line, the phone's own words, the contacts
    ├── choreography.js scroll position → how much line is drawn, the camera, the pull-back, each story's stretch
    ├── render.js       draws a frame of the line (Canvas 2D); the opening, from my name to below the screen, is drawn once and scrolls with the page
    ├── world.js        mid-page, the line on tiles that Safari moves itself (the camera is a scroll-driven CSS animation); only the tile at the pen is redrawn
    ├── cards.js        a story → its card (galleries swipe sideways); phone.js: the phone, sketched
    ├── sketches.js     the EEG trace, in the line's ink; dom.js: small DOM helpers
    ├── routes.js       the old desk's URLs (#box/amazon, #printer …), so links shared before still open the right story
    ├── path.js         the line's file format, arc-length maths, and its lead-in from my name
    ├── portrait.json   the line itself (generated: a 5,000-dot TSP tour of a photo of me)
    ├── media.js        the photos' sizes, so the page never moves as they arrive; the photos are in media/
    ├── flags.js        URL switches (below); rng.js: seeded randomness
    └── style.css       the site's styles
```

Everything on screen is a function of the scroll position, so scrolling back
rewinds the line. `window.__line` has `ready`, `frame()`, `layout()`,
`stories()`, `scrollFor(id)`, `select(i)` and `go(id)` for debugging.

## URL switches

| switch | what it does |
|---|---|
| `?motion=1` | animate even when the system asks for reduced motion |
