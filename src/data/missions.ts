import { APPS, BYID } from './projects';
import { BEONYEOK_USERS, BEONYEOK_USERS_AS_OF } from './growth';
import { TRACKS } from './tracks';

// The mission log: the featured work, in the order it is told, each flown to on the map.
// `focus` is what the camera frames (a project id or a constellation key); `side` is where the card sits.
// To change what is featured, edit this list; the rest of the work is summed up after it automatically.

export interface Mission {
  id: string;
  focus: string;
  side: 'l' | 'r';
  meta: string;
  title: string;
  one: string;
  /** A short status line under the description; leave it out when the description already says it. */
  status?: string;
  tiles: [value: string, label: string][];
  asOf?: string;
  /** A few short lines on what it does, for work that one sentence can't cover. **Words** in double stars stand out. */
  points?: string[];
  /** A running total over time, drawn as a small line chart under the numbers. */
  growth?: { title: string; points: [date: string, total: number][] };
  /** Screenshots, or .mp4 clips (with a .jpg poster of the same name). `aspect` is width / height for wide shots (default 1.6). */
  shots?: { kind: 'phone' | 'poster' | 'wide'; project: string; files: string[]; aspect?: number; captions?: string[] };
  tracks?: string[];
  stack?: string[];
  links: [label: string, url: string][];
  caseId?: string;
}

const beonyeok = BYID.beonyeok;

export const MISSIONS: Mission[] = [
  {
    id: 'beonyeok', focus: 'beonyeok', side: 'r',
    meta: `Mobile · Mar 2026 – present`,
    title: 'Beonyeok', one: 'An app for learning Korean through K-pop lyrics,\non the App Store and Google Play.',
    // App Store Connect impressions since launch (cumulative), read Dec 2, 2026
    // registered users are shown by the growth chart below the tiles
    tiles: [['72.9K', 'App Store impressions']],
    asOf: `As of ${BEONYEOK_USERS_AS_OF}`,
    growth: { title: 'Registered users', points: BEONYEOK_USERS },
    // screen recordings: home, lyric study, recently added, saved words, a song's page, a quiz, song requests
    shots: { kind: 'phone', project: 'beonyeok', files: ['v6.mp4', 'v3.mp4', 'v7.mp4', 'v4.mp4', 'v2.mp4', 'v5.mp4', 'v1.mp4'],
      captions: ['Home', 'Lyric study', 'Recently added', 'Saved words', 'Song page', 'Quiz', 'Song requests'] },
    stack: beonyeok.stack,
    links: beonyeok.links!,
    caseId: 'beonyeok',
  },
  {
    id: 'studio', focus: 'studio', side: 'l',
    meta: `Web · Internal tool`,
    title: 'Beonyeok Studio', one: 'The internal tool behind Beonyeok.',
    points: [
      '**7-step LLM lesson pipeline**',
      '**Lyric video and Shorts generator**',
      '**One-click YouTube uploader** with auto subtitles',
      '**Song request board** with user votes',
      '**User analytics dashboard**',
      '**Push notification tool**',
    ],
    tiles: [['115', 'songs published'], ['30m → 3m', 'my time per song']],
    // the song pipeline (video), adding a song, song requests, analytics, then the lyric-video editor (video)
    shots: { kind: 'wide', project: 'studio', files: ['1.mp4', '2.webp', '3.webp', '4.webp', '5.mp4'], aspect: 1196 / 914,
      captions: ['LLM pipeline', 'Adding a song', 'Song requests', 'User analytics', 'Lyric video editor'] },
    stack: BYID.studio.stack,
    links: [],
    caseId: 'studio',
  },
  {
    id: 'badmorning', focus: 'badmorning', side: 'r',
    meta: `Mobile · Jun 2026 – present`,
    title: 'Bad Morning', one: 'An alarm app with goofy wake-up missions,\nlaunching soon on Android and iOS.',
    points: [
      '**Every alarm escape blocked**: stop button, force quit, and volume',
      '**20+ hand-designed wake-up missions**',
    ],
    tiles: [],
    // screen recordings
    shots: { kind: 'poster', project: 'badmorning', files: ['v1.mp4', 'v4.mp4', 'v2.mp4', 'v3.mp4'],
      captions: ['Setting an alarm', 'Choosing missions', 'A math mission', 'Morning stats'] },
    stack: ['Expo', 'React Native', 'iOS AlarmKit', 'Android exact alarms'],
    links: BYID.badmorning.links!,
    caseId: 'badmorning',
  },
  {
    id: 'goose', focus: 'goose', side: 'l',
    meta: `Game · May – Dec 2025`,
    title: 'GGGoose', one: 'A team-building card roguelike in Unity:\npick **Three** **Goose** characters, then buy upgrades\nthat make them work together.', status: 'Paused · core systems built, art unfinished',
    points: [
      '**Game loop**: title, lobby, battle, and game over, at 0.5×, 1×, or 2× speed',
      '**Wave combat**: enemy spawning and movement, pooled hitboxes, damage numbers',
      '**Card system**: rarities, weighted pools, 28 effect types, upgrades that link characters, shop, inventory, collection',
      '**Unique characters**, each with its own attacks and skills',
      '**Status effects and stats**: 7 stacking effects and per-character stat sheets',
      '**Localization** with templated text, achievements, settings, and debug tools',
    ],
    tiles: [['98', 'C# scripts'], ['~12,400', 'lines of code'], ['0', 'lines written by AI']],
    // the art is unfinished, so a play session in the Unity editor leads, then the architecture diagram and the script tree (both drawn from the source)
    shots: { kind: 'wide', project: 'goose', files: ['v1.mp4', '1.webp', '2.webp'], aspect: 1710 / 980,
      captions: ['Gameplay in the Unity editor', 'System architecture', 'Script folders'] },
    stack: BYID.goose.stack,
    links: [],
    caseId: 'goose',
  },
  {
    id: 'site', focus: 'site', side: 'r',
    meta: `Web · May 2026 – present`,
    title: 'bangusukdev.com', one: 'The website for all my products.',
    points: [
      '**7 products in one site**, each in its own style',
      '**Traffic tracking** with Google Analytics',
      '**Search tracking** with Google Search Console',
    ],
    tiles: [],
    // the home page, then each product's landing page (captured from the live site)
    shots: { kind: 'wide', project: 'site', files: ['l1.webp', 'l2.webp', 'l3.webp', 'l4.webp', 'l7.webp', 'l5.webp', 'l6.webp', 'l8.webp'],
      captions: ['Home', 'Beonyeok', 'Bad Morning', 'Nodt', 'Agent Status', 'PitchView', 'FastScreenRecorder', 'Katok Diary'] },
    stack: BYID.site.stack,
    links: BYID.site.links!,
    caseId: 'site',
  },
  {
    id: 'bapago', focus: 'bapago', side: 'l',
    meta: `Web · Jan – Jul 2025`,
    title: 'Bapago', one: 'A swipe-based restaurant picker,\nbuilt by a 7-person team at LikeLion UCI.',
    points: [
      '**Led the frontend** and wrote about half of the codebase',
      '**Mock APIs first**, so the frontend never waited on the backend',
      '**Shared filter state** across home, favorites, and profile',
    ],
    tiles: [],
    // run locally against a stand-in for the backend; restaurant data is the repo's own sample set
    shots: { kind: 'wide', project: 'bapago', files: ['b1.webp', 'b2.webp', 'b3.webp', 'b4.webp', 'b5.webp'],
      captions: ['Card view', 'Restaurant details', 'List view', 'Filters', 'Log-in'] },
    stack: BYID.bapago.stack,
    links: BYID.bapago.links!,
    caseId: 'bapago',
  },
  {
    id: 'urlcomp', focus: 'urlcomp', side: 'r',
    meta: `Web · Sep – Oct 2024`,
    title: 'url-compressr', one: 'A URL shortener with accounts,\nall hand-written in 3 weeks.', status: 'Domain expired · code on GitHub',
    points: [
      '**Accounts and sessions**, with hashed passwords',
      '**Short links** you can edit, copy, and delete',
      '**Free and Premium plans** with link limits',
    ],
    tiles: [],
    // run locally (SQLite in place of Postgres), with links shown under the original domain
    shots: { kind: 'wide', project: 'urlcomp', files: ['u1.webp', 'u2.webp', 'u3.webp', 'u4.webp'],
      captions: ['Shortening a link', 'Profile and plans', 'Home', 'Log-in and sign-up'] },
    stack: BYID.urlcomp.stack,
    links: BYID.urlcomp.links!,
    caseId: 'urlcomp',
  },
];

// "The rest of the map": a few named projects, then a count of everything else.
export const REST_IDS = ['nodt', 'agentstatus', 'pitchview', 'fsr', 'katok', 'blueprince', 'wichu', 'cube'];
const featuredApps = MISSIONS.filter(m => BYID[m.focus] && !BYID[m.focus].track).length;
export const REST_MORE = APPS.length - featuredApps - REST_IDS.length;

export const TRACK_BY_ID = Object.fromEntries(TRACKS.map(t => [t.id, t]));
