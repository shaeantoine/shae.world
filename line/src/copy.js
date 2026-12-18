/**
 * THE LINE'S OWN WORDS — DRAFT, FOR SHAE TO EDIT.
 *
 * Each card on the phone is a short paragraph of plain, full sentences in
 * Shae's voice, with a quiet role · date line under it (Shae, 2026-11-26: "write
 * in full sentences… remove essentially all of the detail except for the full
 * prose"). The Amazon paragraph is Shae's own words; the rest are drafts in the
 * same style, built from Shae's notes (2026-11-27) and facts already in the
 * old desk site's copy (archived on the `desk` branch; the file names in the
 * notes below are the desk's) — the source is noted on each. The company is named in the paragraph, so the quiet line under
 * it carries only the role and the dates (no detail said twice). No line may
 * tell a finger to click, press Esc, or look at furniture that isn't there
 * (stories.test.js), and every character must be one Shae Hand has — it has no
 * "%" or "$", so "per cent" is spelled out (font.test.js).
 */

/** "Role · dates": the quiet line under a card. */
const meta = (role, dates) => [role, dates].filter(Boolean).join(' · ');

export const LINE_COPY = Object.freeze({
    /** The tab's title, and the name the line comes out of on the first screen. */
    title: 'Shae McKenna',
    name: 'Shae McKenna',

    stories: Object.freeze({
        // Shae's own words (2026-11-26).
        amazon: Object.freeze({
            prose: 'My first corporate job was at Amazon. I was intern helping the retail team sell more toys. I rocked up on my first day in a full suit. I quickly realized that was not the done thing. But I ended up loving it.',
            meta: meta('Growth Intern', 'Dec 2022 – Feb 2023'), // works/work.js amazon
            alt: 'A mirror selfie in a lift: Shae in a full suit and tie, a lanyard round my neck.'
        }),
        // Shae's own account (2026-11-27), rewritten at their request the same day: "as though a great
        // writer like Dostoyevsky could have written it (without making it too pompous)". Same facts.
        'apple-intern': Object.freeze({
            prose: 'I then joined Apple within an engineering team. I didn’t study engineering and felt imposter syndrome almost immidiately. I had to scramble pretty quickly to get up to speed. I was given a lot of freedom to find my own project and rather naïevly I picked a very ambitious project. I loved the pressure and couldn’t wait to return.',
            meta: meta('Software Engineer Intern', 'Feb – Aug 2023'), // the role is in the paragraph
            alt: 'My first day at Apple: a thumbs-up from a desk chair, in front of a monitor and a laptop.'
        }),
        // Shae's notes (2026-11-27), rewritten the same way ("presenting" only once); the photo's own
        // banner ("AI Accelerator Program 2023").
        trophy: Object.freeze({
            prose: 'After Apple I signed up for SafetyCulture’s AI Accelerator Program. It was a cross between a hackathon and an internship. Within a month each team had to find a real business problem and build a technical solution for it. I met some amazing people during that month and absolutely loved being involved in the startup scene. Our team ended up winning after doing a full presentation to the entire company.',
            meta: meta('Safety Culture Accelerator', 'Sept - Oct 2023'),
            alt: 'The hackathon champions on stage in hi-vis vests, under a screen reading “AI Accelerator Program 2023”.'
        }),
        // Shae's notes (2026-11-27); works/work.js deloitte ("my third internship").
        deloitte: Object.freeze({
            prose: 'Deloitte was my third internship and probably the most intense. I thought it’d be the least technical but I had exposure to some incredible technical mentors including multiple math PhDs. With then I got to work with GANs for the first time while balancing multiple projects for Australia’s largest corporates.',
            meta: meta('Quantitative analyst intern', 'Dec 2023 – Feb 2024'),
            alt: 'A selfie with two others in suits, in front of a wall of sponsors’ logos.'
        }),
        // Shae's notes (2026-11-27); box/copy.js PRINTS.stanford.
        stanford: Object.freeze({
            prose: 'In 2024 I travelled to Stanford to compete in it’s International Invitational Hackathon organized by ASES. I met so many interesting people in investment and engineering, and lots of Stanford students. It was one of the best trips I took during university and got to meet SF legends like Mark Pincus.',
            meta: meta('Stanford International Invitational Hackathon', 'March 2024'),
        }),
        // works/work.js inspireTomorrow; box/copy.js ITE.
        ite: Object.freeze({
            prose: 'I never planned to work at a non-profit but after meeting Phoebe, ITE’s CEO, I couldn’t turn down the chance. ITE supports students getting to university. As CTO I looked after everything technical. My favourite project was our scholarship database. We started with no money and no team but by the time I left we had funding from AWS, a team of engineers, and Phoebe had made Forbes’ 30 Under 30.',
            meta: meta('ITE’s CTO', 'Feb – Dec 2024')
        }),
        // works/work.js nextGen; box/copy.js MEMOS (both clippings).
        memos: Object.freeze({
            prose: 'When I started my undergraduate degree my heart was set on working in finance. I very quickly moved into technology but along the way found a home at NextGen Ventures. I had loved my time at SafetyCulture and wanted to help more startups get off the ground. NextGen focused on student founders who otherwise would be looked over. I loved it. Especially finding founders that others rejected. I made the firms first two investments in Fluency and Puralink which are now backed by Accel and Seqouia.',
            meta: meta('Investment Principal', 'Jan 2024 – Jan 2025'),
            alt: 'A group photo of seven, smiling and making hand signs, in front of an office window.'
        }),
        // Shae's notes (2026-11-27): Dalyell Scholars; teams for P vs NP and the triangulations, Shae
        // supervising Paging Dr. AI. Facts otherwise from works/academia.js and paper/copy.js PAPERS.
        research: Object.freeze({
            prose: 'Aside from my finance ambitions, I was focused on research at university. I initially had the intention of pursuing postgraduate studies and so began research within the mathematics department. I joined Prof. Alexander Fish to conduct a literature review on the state of the P vs NP problem. I then worked with Prof. Jonathan Spreer to produce a computational procedure to uniformally sample triangulations of an n-dimensional object. I then had the chance to lead a team of undergraduates researching the educational value of RAG chatbots within university courses. I had the chance to continue research with Prof. Fulcher’s Neural Dynamics group but I decided to finish my degree early to return to Apple.',
            meta: meta("Undergraduate Research Assistant and Team Lead", '2022 – 2024'),
            alt: 'The research group: about thirty people, many making peace signs, under paper lanterns.'
        }),
        // bench/copy.js TAG_BACK, TAG_LINE; the parts are the ones in the photo (an AD8232 board and a
        // Teensy on a breadboard); SCOPE_NOTE (the cursor becomes a finger).
        eeg: Object.freeze({
            prose: 'At university I worked with physicists on an EEG project that predicted eye movement from brain signals. I thought I could rebuild it on my own, so I built this board: an AD8232 to pick up the signals from the electrodes, and a Teensy microcontroller to read them. Then I made it harder: the classifier had to run on the board itself. The red chip was made to read hearts, and so can your phone’s camera: cover it with a fingertip below, and watch the line.',
            // DRAFT (2026-12-18): the last sentence, for the pulse (pulse.js).
            meta: null,
            alt: 'The board: a red AD8232 heart-monitor module and a green Teensy microcontroller on a white breadboard, with electrode leads and two sticky electrode pads beside it.'
        }),
        // bench/copy.js PHONE_NOTE_TEXT, PHONE_SCREEN_LINE, OS ("LineageOS · built by Shae",
        // "the idea, sketched — not a shipped feature"); the photo is Shae's phone.
        phone: Object.freeze({
            prose: 'I wanted to rely on my phone less, so I built my own version of Android. I took LineageOS and extended it to collect my own data at the kernel, then sketched an assistant that holds everything until I’m ready for it: the dumb-phone movement, plus AI. Above is the phone I built it for. I still believe in the idea. This site has been keeping the same kind of log of you.',
            // DRAFT (2026-12-18): the last sentence, for the log (log.js).
            meta: null,
            alt: 'Shae’s phone in their hand, the lock screen showing 10:08, with a line of colour down each edge of the cracked screen.'
        }),
        // Shae's notes (2026-11-27): the NDA line, merged from two; badge/copy.js BACK_TEXT; works/work.js appleEngineer.
        apple: Object.freeze({
            prose: 'I never expected to be a software engineer. In 2025 I came back to Apple to learn how to make things people love. Though I’m under an NDA, I can say this much: I’ve learnt a great deal here, in engineering and otherwise.',
            meta: meta('Software engineer', '2025 –'),
            alt: 'A team offsite: about fifteen people crowded together, cheering, in front of a blue “Welcome to” banner.'
        }),
        // Shae's notes (2026-11-27): the aim (ML training and inference on tiny devices, still the dream),
        // and, in Shae's words, what the work did: the probability-distributions extension let people train
        // reinforcement learning models on Macs, and later work brought MLX closer to NumPy and PyTorch.
        // The pull requests, on github.com/ml-explore/mlx: #2618 (mlx.distributions, Sep 2025) and #4561
        // (bare-ellipsis __setitem__, merged 1 Oct 2026).
        mlx: Object.freeze({
            prose: 'I want to make training and running machine learning models possible on tiny devices. It’s still my dream, and my work on MLX, Apple’s machine learning framework, was my contribution to that effort. My extension for probability distributions let you train reinforcement learning models on a Mac, and my later changes brought MLX closer to parity with NumPy and PyTorch.',
            meta: meta('Open source', '2025 –'),
            alt: 'At work: headphones on, facing two monitors full of code.'
        })
    }),

    /**
     * DRAFT (2026-12-18). The pulse, on the EEG card (pulse.js, heart.js): the visitor's own
     * heartbeat, read by their camera through a fingertip, drawn as the line.
     */
    pulse: Object.freeze({
        start: 'read my pulse',
        label: 'Your pulse, read by your camera through a fingertip and drawn as a line',
        privacy: 'uses your camera; nothing is recorded or sent',
        starting: 'starting the camera…',
        cover: 'cover your camera with a fingertip, gently (on a phone, the one on the back)',
        hold: 'hold still…',
        finding: 'that’s you. finding the rhythm…',
        unit: 'beats a minute',
        result: (bpm) => `That was your heart, at ${bpm} beats a minute, read through your skin by a camera. My board read a brain the same way.`,
        lost: 'lost it: the camera needs your fingertip, still and gently pressed',
        unavailable: 'there’s no camera to use here, so there’s nothing to read',
        stop: 'stop',
        again: 'again'
    }),

    /**
     * DRAFT (2026-12-18). The log, on the phone card (log.js): what this page saw of the visit, printed
     * like a system log. Set in the system's monospace, not Shae Hand: it's the machine talking.
     * Kept in the page only.
     */
    log: Object.freeze({
        label: 'What this page has logged of your visit',
        arrived: (day, time) => `arrived: ${day}, ${time}`,
        screen: (w, h, touch, dark) => `screen: ${w} x ${h}, ${touch ? 'touch' : 'pointer'}, ${dark ? 'dark' : 'light'} mode`,
        language: (lang) => `language: ${lang}`,
        firstScroll: (s) => `first scroll after ${s} s`,
        read: (label, wpm) => `read: ${label} (about ${wpm} words a minute)`,
        lingered: (label, s) => `stayed on: ${label} (${s} s)`,
        skimmed: (label, s) => `skimmed: ${label} (${s} s)`,
        back: (label) => `back to: ${label}`,
        swiped: (label) => `swiped through: ${label} photos`,
        left: 'left the page',
        returned: (s) => `came back after ${s} s`,
        turned: (sideways) => `turned the phone ${sideways ? 'sideways' : 'upright'}`,
        copied: (text) => `copied: “${text}”`,
        pulse: (bpm) => `lent me a pulse: ${bpm} beats a minute`,
        reached: (label) => `reached: ${label}`,
        now: 'reading this line',
        earlier: (n) => `… ${n} earlier lines`,
        kept: 'this log stays on your device: nothing is sent',
        mine: 'my phone kept a log like this about me.'
    }),

    /** The final screen: the stories along a thread under the portrait. */
    trail: Object.freeze({
        label: 'The stories, in order',
        go: 'go back',
        goTo: (name) => `Go back to ${name}`,
        heading: 'The stories, and how to reach me'
    })
});

/* ===========================================================================
   WORDS FROM THE DESK. The site began as a 3D desk (archived on the `desk`
   branch) and these were its words; the line read them from the desk's
   copy.js files until 2026-12-17, when the desk was retired. Only what the
   line uses is kept, verbatim.
   =========================================================================== */

/** The first screen, for screen readers: VERBATIM FROM SHAE (2026-10-04), not to be reworded except by Shae. */
export const ABOUT = 'This is my personal website. While I’ve included the usual stuff like work experience, I wanted to give it an extra spark.';

/** The dates printed on the photos, used as their alt text. */
export const PHOTO_DATES = Object.freeze({
    'apple-intern': 'Apple · Jul 2023',
    deloitte: 'Deloitte · Dec 2023',
    stanford: 'Stanford · 2024'
});

/** The Forbes cover. */
export const ITE = Object.freeze({
    headline: 'The law student reshaping how disadvantaged teens reach university',
    meta: 'Forbes Australia · 30 Under 30 · 1 Dec 2025'
});

/** What's typed on each investment memo (the scans), read out for screen readers. */
export const MEMOS = Object.freeze({
    puralink: Object.freeze({ typed: 'PURA LINK. NextGen Ventures Investment Memorandum. Shae McKenna. November 10th, 2024.' }),
    fluency: Object.freeze({ typed: 'Fluency. NextGen Ventures Investment Memorandum. Shae McKenna. December 10th, 2024.' })
});

/** How to reach Shae: [label, value, link]. */
export const CONTACTS = Object.freeze([
    Object.freeze(['email', 'shaeantoine@gmail.com', 'mailto:shaeantoine@gmail.com']),
    Object.freeze(['linkedin', 'linkedin.com/in/shaemckenna', 'https://www.linkedin.com/in/shaemckenna/']),
    Object.freeze(['github', 'github.com/shaeantoine', 'https://github.com/shaeantoine'])
]);
