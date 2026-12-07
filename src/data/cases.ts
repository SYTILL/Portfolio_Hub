import type { CaseFile } from './projects';

// "How I built it", keyed by project id: only what the project's section on the page doesn't already say.
// The description, features, numbers, tags, and links live on the page; this is the engineering behind them:
// a few build details worth knowing, the hardest problems and how they were solved, and any result not shown up top.
// Only facts from each project's own docs, code, and commits; no invented numbers.
// `shots` are not shown here; they give the carousel screenshots their alt text.
export const CASES: Record<string, CaseFile> = {
  beonyeok: {
    role: 'Solo · product, design, app, and backend',
    period: 'Mar 2026 – present',
    built: [
      'Subscriptions and ads with RevenueCat and AdMob, with Pro checked on the server for the features it must enforce',
    ],
    hard: [
      {
        title: 'Cloud traffic over the free tier',
        body: 'Supabase showed 8.31 GB of egress against a 5 GB limit, for a 50 MB database. Album covers were downloading again every hour because storage sent a one-hour cache header and the app’s image cache was too small. I fixed it with long cache headers, thumbnails, disk caching, a 24-hour query cache, and a song list cut from 3.4 MB to 90 KB.',
      },
      {
        title: 'Fewer song requests, fewer complaints',
        body: 'Users could keep one request open and add a new one each time it was filled. Ratings still dropped, with complaints that requests were slow. It was loss aversion: every waiting request felt like a song they were owed. Limiting each user to one request in total ended the complaints.',
      },
    ],
    result: ['About 40% of users found the app by searching the App Store'],
    shots: [
      { file: '1.webp', alt: 'Home screen with recently added songs and saved songs', kind: 'phone' },
      { file: '2.webp', alt: 'Lyric study screen with Korean lines, romanization, and translation', kind: 'phone' },
      { file: '3.webp', alt: 'Word details sheet with meaning, analysis, and description', kind: 'phone' },
      { file: '4.webp', alt: 'Memorized words list with levels and frequency tags', kind: 'phone' },
      { file: '5.webp', alt: 'Quiz asking for the meaning of a word', kind: 'phone' },
    ],
  },

  studio: {
    role: 'Solo · pipeline, backend, admin UI, and video',
    period: 'Mar 2026 – present',
    built: [
      'Lyrics and album art from NetEase, audio picked from YouTube by length match, and lyric timing aligned with stable-whisper',
      'Lyric videos and Shorts rendered from React components with Remotion, colored from the album art',
    ],
    hard: [
      {
        title: 'Checking an LLM without checking it by hand',
        body: 'I used to review every phase of the pipeline myself. Validation steps between phases now send back only the parts that fail. Repeated lyric lines are analyzed once, and words already in the dictionary never reach the LLM. The pipeline runs in half the time.',
      },
      {
        title: 'Uploads that fail halfway',
        body: 'Publishing takes seven calls to YouTube and the database, and any of them can fail. Each step saves its status, so a failed upload resumes where it stopped instead of starting over or posting the video twice.',
      },
      {
        title: 'Never half a song',
        body: 'A song touches words, lines, and chunks that depend on each other. Every phase is validated first, then written in dependency order, so the app never sees a partly saved song.',
      },
    ],
    shots: [
      { file: '2.webp', alt: 'Adding a song: artist, title, audio, album art, and lyric sync', kind: 'window' },
      { file: '3.webp', alt: 'Song requests sorted by votes, with accept and reject', kind: 'window' },
      { file: '4.webp', alt: 'User analytics: users by language and referral source, daily sign-ups, and total users', kind: 'window' },
    ],
  },

  badmorning: {
    role: 'Solo · product, design, and app',
    period: 'Jun 2026 – present',
    hard: [
      {
        title: 'The lock-screen stop button',
        body: 'iOS always adds a stop button to the lock screen, so a sleepy user could silence the alarm without opening the app. I closed it in three layers: the stop button opens the app, it also schedules a second ring 15 seconds later that only the mission screen cancels, and while a mission runs the app keeps pushing a ring into the future, so force-quitting brings the alarm back.',
      },
      {
        title: 'Alarms that multiplied',
        body: 'iOS issues a new ID every time an alarm is scheduled, and Android’s reschedule-after-ringing logic was also running on iOS, so each ring cloned the alarm. Old IDs are now cleared first, and rescheduling runs only on Android.',
      },
    ],
    result: ['Android exact alarms tested on real devices; iOS is complete in code'],
    shots: [
      { file: '1.webp', alt: 'No more boring, repetitive missions', kind: 'poster' },
      { file: '2.webp', alt: 'Unexpected missions every morning', kind: 'poster' },
      { file: '3.webp', alt: 'See your stats after waking up', kind: 'poster' },
    ],
  },

  goose: {
    role: 'Solo code, game design, UI design, and art direction · illustrations by a collaborator',
    period: 'May – Dec 2025',
    built: [
      'Unity 6 with URP 2D, run by a game state machine (title, lobby, in game, game over) with 0.5×, 1×, and 2× speed',
      'Card and skill text from Unity Localization tables synced with Google Sheets, with 9 locales set up',
      'Debug tools that spawn enemies and change the time scale during play, for balancing',
    ],
    hard: [
      {
        title: 'Cards that can be undone',
        body: 'Each of the 28 card effect types takes a reverse flag, so selling a card runs the same effects backwards. Upgrades carry the previous tier’s value and apply only the difference, so stats never drift after many buys and sells.',
      },
      {
        title: 'A fair, tunable shop',
        body: 'The card pool keeps cumulative probabilities and picks with a binary search. Special cards are scaled by their own chance with a pity counter, locked slots survive a reroll, and a reroll retries to avoid showing the same card twice.',
      },
      {
        title: 'A new character without touching the rest',
        body: 'A character’s update calls one method on its action set. The base class handles movement, finding the closest enemy, and aiming; each character overrides only its attacks and skills, and every hit comes from a shared hitbox pool.',
      },
      {
        title: 'Status effects that stack',
        body: 'Seven effects, from burn and freeze to darkness, keep one timer per stack with a cap per type. At the cap, the stack nearest to expiring is refreshed; permanent effects drop the oldest instead.',
      },
    ],
    result: [
      'About 12,400 lines of C# across 98 scripts',
      'Paused in Dec 2025: apps let me ship and learn from real users much faster than a game, and the illustrations depended on a collaborator’s time',
    ],
    shots: [
      { file: '1.webp', alt: 'System architecture: the combat loop and the card shop loop meet at character stats', kind: 'window' },
      { file: '2.webp', alt: 'The game’s script folders, with every C# file and the line count of each folder', kind: 'window' },
    ],
  },

  site: {
    role: 'Solo · design and web',
    period: 'May 2026 – present',
    hard: [
      {
        title: 'One site, seven brands',
        body: 'Each product keeps its own look, from pastel for Beonyeok to a grid for Bad Morning and paper for FastScreenRecorder, in a single codebase tied together by one home page.',
      },
    ],
    shots: [
      { file: '1.webp', alt: 'bangusukdev.com home page with a bento grid of apps', kind: 'window' },
      { file: '2.webp', alt: 'Nodt landing page', kind: 'window' },
    ],
  },

  bapago: {
    role: 'Frontend Lead · team of 7 (PM, designer, 2 frontend, 3 backend)',
    period: 'Jan – Jul 2025',
    built: [
      'The Next.js app structure, split into frontend and backend',
      'Card and list views, with a details panel for menus, photos, and reviews',
    ],
    hard: [
      {
        title: 'Changes nobody announced',
        body: 'The other frontend developer often changed shared code without saying where, and I kept finding parts of the app different from how I left them. As the lead, I started writing out each task before work began: which files, which components, and what should change. The surprises stopped.',
      },
      {
        title: 'A backend that ran behind',
        body: 'The backend usually lagged the frontend. I built mock APIs returning the data the screens needed, then asked the backend team to build the same endpoints. The frontend kept moving, and the contract between the two sides was settled early.',
      },
      {
        title: 'Design and code in step',
        body: 'I met with the designer separately to go through screens before building them, so design questions were settled before they reached the code.',
      },
    ],
    result: ['About 13,000 of the 24,200 lines added were mine, not counting generated files'],
    shots: [
      { file: 'b1.webp', alt: 'Card view of a restaurant with rating, category, and opening status', kind: 'window' },
      { file: 'b2.webp', alt: 'Restaurant details with popular menu items, photos, and reviews', kind: 'window' },
      { file: 'b3.webp', alt: 'List view of nearby restaurants', kind: 'window' },
      { file: 'b4.webp', alt: 'Filters for category, distance, rating, and price', kind: 'window' },
      { file: 'b5.webp', alt: 'Log-in screen with a guest option', kind: 'window' },
    ],
  },

  urlcomp: {
    role: 'Solo · design, frontend, and backend',
    period: 'Sep – Oct 2024',
    built: [
      'Passwords hashed with bcrypt, and sessions in encrypted cookies (iron-session)',
      'Links created, renamed, and deleted through Next.js server actions, with input checked by Zod',
      'A Prisma schema for users and links on PostgreSQL',
    ],
    hard: [
      {
        title: 'Short links that never collide',
        body: 'Each link gets a random five-character code in a unique database column, so one short link can never point to two places. Renaming checks that the new name is free first, so a custom name cannot take over someone else’s link.',
      },
    ],
    shots: [
      { file: 'u1.webp', alt: 'A link shortened, with buttons to copy or rename it', kind: 'window' },
      { file: 'u2.webp', alt: 'Profile with the account and the Free and Premium plans', kind: 'window' },
      { file: 'u3.webp', alt: 'Home page with the link box', kind: 'window' },
      { file: 'u4.webp', alt: 'Log-in and sign-up forms', kind: 'window' },
    ],
  },

  nodt: {
    role: 'Solo · product, design, and desktop app',
    period: 'Sep 2026',
    built: ['Every note saved as a plain Markdown file on disk'],
    hard: [
      {
        title: 'Keeping a tree a tree',
        body: 'Each note has one parent, and the order of links in the parent decides the order of its children. Dragging a panel has to move the matching link, and deleting a link removes the branch beneath it, with the editor, the panels, and the files on disk kept in step.',
      },
    ],
    result: ['Version 0.1 in three days'],
    shots: [
      { file: '1.webp', alt: 'Nested note panels in the indigo dark theme', kind: 'window' },
      { file: '2.webp', alt: 'Nested note panels in the teal light theme', kind: 'window' },
      { file: '3.webp', alt: 'Nested note panels in the graphite dark theme', kind: 'window' },
    ],
  },

  pitchview: {
    role: 'Solo · design and desktop app',
    period: 'Oct 2026',
    built: ['Listens to whatever the PC is playing through WASAPI loopback'],
    hard: [
      {
        title: 'Notes, not overtones',
        body: 'One piano key produces a stack of harmonics, so a plain spectrum lights up several notes at once. A Hide Harmonics mode keeps only the played notes, and threshold and tilt controls let quiet high notes register.',
      },
    ],
    shots: [
      { file: '1.webp', alt: 'Spectrum and piano roll showing detected notes', kind: 'window' },
      { file: '2.webp', alt: 'PitchView with a different color gradient', kind: 'window' },
      { file: '3.webp', alt: 'PitchView with a pink color gradient', kind: 'window' },
    ],
  },

  fsr: {
    role: 'Solo · design and desktop app',
    period: 'Oct 2026',
    built: ['Hardware encoding on NVIDIA, Intel, and AMD GPUs through FFmpeg, at 60 fps'],
    hard: [
      {
        title: 'Pausing without re-encoding',
        body: 'Each pause closes a segment, and stopping joins the segments losslessly into one MP4 instead of encoding again, so stopping is instant and quality does not drop.',
      },
    ],
    shots: [{ file: '1.webp', alt: 'Landing page showing the recording bar with source, capture, and save options', kind: 'window' }],
  },
};
