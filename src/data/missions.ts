import { APPS, BYID, CATNO, SHIPPED, SINCE } from './projects';
import { ARTIST, TRACKS } from './tracks';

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
  status: string;
  tiles: [value: string, label: string][];
  asOf?: string;
  /** One line on the hardest problem; the full story is in the case study. */
  hook?: string;
  shots?: { kind: 'phone' | 'poster' | 'wide'; project: string; files: string[] };
  tracks?: string[];
  stack?: string[];
  links: [label: string, url: string][];
  caseId?: string;
}

const beonyeok = BYID.beonyeok;

export const MISSIONS: Mission[] = [
  {
    id: 'beonyeok', focus: 'beonyeok', side: 'r',
    meta: `${CATNO.beonyeok} · Mobile · Mar 2026 – now`,
    title: 'Beonyeok', one: 'Learn Korean through K-pop. Study a song line by line and tap any word for its meaning.', status: 'Live on the App Store and Google Play',
    tiles: beonyeok.metrics!.items.map(([v, l]) => [v, l]),
    asOf: `As of ${beonyeok.metrics!.asOf}`,
    hook: 'Traced 8.31 GB of cloud traffic on a 5 GB free tier to images downloading again every hour',
    shots: { kind: 'phone', project: 'beonyeok', files: ['1.webp', '2.webp', '3.webp'] },
    stack: beonyeok.stack,
    links: beonyeok.links!.filter(([l]) => l !== 'Website'),
    caseId: 'beonyeok',
  },
  {
    id: 'badmorning', focus: 'badmorning', side: 'l',
    meta: `${CATNO.badmorning} · Mobile · Jun 2026 – now`,
    title: 'Bad Morning', one: 'An alarm app for Android and iOS that keeps ringing until you finish a wake-up mission, so you cannot snooze back to sleep.', status: 'Live on Google Play · iOS built',
    tiles: [['22', 'wake-up missions'], ['2', 'platforms, one codebase'], ['2', 'languages']],
    hook: 'Closed the iOS lock-screen Stop button that let a sleepy user skip the mission',
    shots: { kind: 'poster', project: 'badmorning', files: ['1.webp', '2.webp', '3.webp'] },
    stack: ['Expo', 'React Native', 'iOS AlarmKit', 'Android exact alarms'],
    links: BYID.badmorning.links!.filter(([l]) => l !== 'Website'),
    caseId: 'badmorning',
  },
  {
    id: 'nodt', focus: 'nodt', side: 'r',
    meta: `${CATNO.nodt} · Desktop · Sep 2026`,
    title: 'Nodt', one: 'A note-taking app for Windows where every note opens into child notes side by side, so you follow a thought deeper instead of filing it into folders.', status: 'Free on Windows',
    tiles: [['3', 'days to version 0.1'], ['19', 'commits'], ['6', 'color themes']],
    hook: 'Kept a note tree, its panels and the Markdown files on disk in step through every drag and delete',
    shots: { kind: 'wide', project: 'nodt', files: ['1.webp'] },
    stack: BYID.nodt.stack,
    links: BYID.nodt.links!,
    caseId: 'nodt',
  },
  {
    id: 'aonova', focus: 'music', side: 'l',
    meta: 'AO · Music · about 5 years',
    title: ARTIST.name, one: 'Electronic music I write and produce in FL Studio and release on SoundCloud. The ambience behind this page is mine too.', status: '28 tracks on SoundCloud',
    tiles: [['~5', 'years producing'], ['28', 'tracks released'], ['1.3K', 'plays on Comet']],
    tracks: ['comingback', 'cantsleep', 'exit82', 'comet'],
    links: [['Listen on SoundCloud', ARTIST.url]],
  },
];

// "The rest of the map": a few named projects, then a count of everything else.
export const REST_IDS = ['fsr', 'pitchview', 'site', 'wichu', 'cube'];
const featuredApps = MISSIONS.filter(m => BYID[m.focus] && !BYID[m.focus].track).length;
export const REST_MORE = APPS.length - featuredApps - REST_IDS.length;

export const LOG_FACTS: [value: string, label: string][] = [
  [String(SINCE.length), 'projects started in 2026'],
  [String(SHIPPED.length), 'shipped or live'],
  [beonyeok.metrics!.items[0][0], 'users on my biggest app'],
];

export const TRACK_BY_ID = Object.fromEntries(TRACKS.map(t => [t.id, t]));
