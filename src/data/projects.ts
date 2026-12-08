import { CASES } from './cases';
import { TRACKS } from './tracks';

export type CatKey = 'mobile' | 'desktop' | 'web' | 'lab' | 'music';
export type Status = 'live' | 'wip' | 'proto' | 'lab';

export interface Project {
  id: string;
  name: string;
  cat: CatKey;
  /** Month the project started, YYYY-MM. Drives the ignition order and catalog numbers. */
  start: string;
  /** Last month of work, YYYY-MM, or 'now' while it is still going. Left out, the work fit in its start month. Drives the timeline. */
  end?: string;
  status: Status;
  statusText: string;
  one: string;
  stack: string[];
  points?: string[];
  /** Headline numbers for shipped apps, shown as tiles in Details instead of points. */
  metrics?: { items: [value: string, label: string][]; asOf: string; notes?: string[] };
  /** Who did what and over what time, one line. */
  role?: string;
  links?: [label: string, url: string][];
  /** The long write-up shown in the case file. */
  case?: CaseFile;
  /** Set for music: the star is a released track rather than a project. */
  track?: { url: string; genre: string; length: string };
}

export interface Shot { file: string; alt: string; kind: 'phone' | 'poster' | 'window' }
/** "How I built it": only what the project's section on the page doesn't already say. */
export interface CaseFile {
  role: string;
  period: string;
  built?: string[];
  hard?: { title: string; body: string }[];
  /** A short reflection, for work whose story is the lesson rather than a list of problems. */
  learned?: string;
  result?: string[];
  /** Not shown in the panel; alt text for the carousel screenshots. */
  shots: Shot[];
}

export const CATS: Record<CatKey, { label: string; unit: string }> = {
  mobile: { label: 'Mobile', unit: 'projects' },
  desktop: { label: 'Desktop', unit: 'projects' },
  web: { label: 'Web', unit: 'projects' },
  lab: { label: 'Lab', unit: 'projects' },
  music: { label: 'Music', unit: 'tracks' },
};
export const CAT_KEYS = Object.keys(CATS) as CatKey[];

// To add a project, add one entry here. Its star, label, list row and catalog number follow automatically.
// PROJECTS is every star on the map (tracks included); APPS is the software work that the stats count.
const WORK: Project[] = [
  { id: 'beonyeok', name: 'Beonyeok', cat: 'mobile', start: '2026-03', end: 'now', status: 'live', statusText: 'Live on App Store & Google Play',
    one: 'Learn Korean through K-pop lyrics', stack: ['Expo', 'React Native', 'Supabase', 'RevenueCat', 'AdMob'],
    role: 'Solo: design, app, backend, and launch · Mar 2026 – now',
    // Supabase profiles, RevenueCat and App Store Connect, as of Oct 17, 2026.
    metrics: {
      asOf: 'Oct 17, 2026',
      items: [['~1,200', 'registered users'], ['$220', 'subscription revenue'], ['45.6K', 'App Store impressions'], ['64%', 'non-English users']],
      notes: ['By app language: Japanese 39% · English 36% · Chinese (Traditional) 20% · Spanish 3% · Portuguese 2%', 'How users found it: App Store about 40% · TikTok 7% · YouTube 6% · Instagram 5% · Reddit 2%'],
    },
    links: [['App Store', 'https://apps.apple.com/us/app/beonyeok-learn-korean-kpop/id6762500645'], ['Google Play', 'https://play.google.com/store/apps/details?id=com.bangusuk.beonyeok'], ['Website', 'https://bangusukdev.com/beonyeok']] },
  { id: 'badmorning', name: 'Bad Morning', cat: 'mobile', start: '2026-06', end: 'now', status: 'wip', statusText: 'In development · launching soon',
    one: 'An alarm you can only stop by solving a puzzle', stack: ['Expo', 'React Native', 'iOS AlarmKit', 'Android alarms'],
    points: ['Android alarms verified on real devices; iOS built on AlarmKit', '22 wake-up missions, in Korean and English', 'Closed the loophole where the lock-screen stop button skipped the mission'],
    links: [['Website', 'https://bangusukdev.com/bad-morning']] },
  { id: 'nodt', name: 'Nodt', cat: 'desktop', start: '2026-09', status: 'live', statusText: 'Free on Windows',
    one: 'A minimal notes app where each thought opens into the next', stack: ['Tauri 2', 'React', 'TypeScript', 'Tiptap'],
    points: ['Notes nest endlessly and are saved as Markdown files', 'v0.1 in three days and 19 commits'],
    links: [['Website', 'https://bangusukdev.com/nodt']] },
  { id: 'fsr', name: 'FastScreenRecorder', cat: 'desktop', start: '2026-10', status: 'live', statusText: 'Free on Windows',
    one: 'A tiny bar that starts recording the moment you press it', stack: ['C#', '.NET', 'FFmpeg'],
    points: ['60 fps hardware encoding on NVIDIA, Intel, and AMD GPUs', 'Global F9 hotkey to start and stop from anywhere', 'Paused segments are joined losslessly into one MP4'],
    links: [['GitHub', 'https://github.com/SYTILL/FastScreenRecorder'], ['Website', 'https://bangusukdev.com/fastscreenrecorder']] },
  { id: 'pitchview', name: 'PitchView', cat: 'desktop', start: '2026-10', status: 'live', statusText: 'Free on Windows',
    one: 'Shows the spectrum and note names of whatever your PC is playing, live', stack: ['Python', 'PyInstaller'],
    points: ['Listens to speaker output directly, or to a microphone', 'Shows detected notes on a piano keyboard'],
    links: [['Website', 'https://bangusukdev.com/pitchview']] },
  { id: 'site', name: 'bangusukdev.com', cat: 'web', start: '2026-05', end: 'now', status: 'live', statusText: 'Live',
    one: 'The hub for my apps’ landing and policy pages', stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Vercel', 'Google Analytics', 'Search Console', 'SEO'],
    points: ['Pages for seven products, each in its own visual style', 'Google Analytics and Search Console, with a sitemap for search'],
    links: [['Visit', 'https://bangusukdev.com']] },
  { id: 'studio', name: 'Beonyeok Studio', cat: 'web', start: '2026-03', end: 'now', status: 'live', statusText: 'In use for Beonyeok',
    one: 'The internal tool that turns a song into Beonyeok lessons and YouTube videos', stack: ['React', 'TypeScript', 'Vite', 'Remotion', 'Flask', 'Supabase', 'YouTube Data API', 'LLM API'] },
  { id: 'bapago', name: 'Bapago', cat: 'web', start: '2025-01', end: '2025-07', status: 'proto', statusText: 'Team project · Frontend Lead',
    one: 'A swipe-based restaurant picker, built by a 7-person team at LikeLion UCI', stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Yelp Fusion API'],
    links: [['GitHub', 'https://github.com/sunnyki0507/likelion-project']] },
  { id: 'urlcomp', name: 'url-compressr', cat: 'web', start: '2024-09', end: '2024-10', status: 'proto', statusText: 'Built in 2024 · domain expired',
    one: 'A URL shortener with accounts, built before I used AI coding tools', stack: ['Next.js', 'React', 'TypeScript', 'Prisma', 'PostgreSQL', 'Tailwind CSS', 'Zod', 'iron-session'],
    links: [['GitHub', 'https://github.com/SYTILL/url-compressr']] },
  { id: 'goose', name: 'GGGoose', cat: 'desktop', start: '2025-05', end: '2025-12', status: 'proto', statusText: 'Paused · core systems built',
    one: 'A team-building card roguelike: pick three characters and buy upgrades that make them work together', stack: ['Unity 6', 'C#', 'URP 2D', 'DOTween', 'Unity Localization'] },
  { id: 'agentstatus', name: 'Agent Status', cat: 'desktop', start: '2026-11', end: '2026-12', status: 'live', statusText: 'Free on Windows',
    one: 'An always-on-top widget that shows every Claude Code session at a glance', stack: ['Electron', 'JavaScript', 'Claude Code hooks'],
    links: [['GitHub', 'https://github.com/SYTILL/AgentStatusManager'], ['Website', 'https://bangusukdev.com/agentstatus']] },
  { id: 'katok', name: 'Katok Diary', cat: 'web', start: '2026-10', end: '2026-11', status: 'live', statusText: 'Web app',
    one: 'Turns an exported KakaoTalk chat into a diary you read day by day', stack: ['React', 'TypeScript', 'Vite', 'IndexedDB'],
    links: [['Website', 'https://bangusukdev.com/katok-diary']] },
  { id: 'blueprince', name: 'Blue Prince RL', cat: 'lab', start: '2026-09', end: 'now', status: 'wip', statusText: 'Team project · CS 175',
    one: 'Reinforcement learning agents for a minimal Blue Prince, trained with behavior cloning and PPO fine-tuning', stack: ['Python', 'Gymnasium', 'Stable-Baselines3', 'PyTorch'],
    links: [['GitHub', 'https://github.com/SYTILL/blue-prince-rl']] },
  { id: 'wichu', name: 'Wichu', cat: 'mobile', start: '2026-09', end: 'now', status: 'wip', statusText: 'In progress',
    one: 'A widget app for long-distance couples to share what they’re doing right now', stack: ['Expo', 'Supabase', 'RevenueCat'],
    points: ['23 statuses, color-coded into 7 categories', 'All writes go through RPCs, so clients can’t edit tables directly', 'Android home-screen widget and push notifications'] },
  { id: 'cube', name: 'CubeBlindfolded', cat: 'mobile', start: '2026-09', end: 'now', status: 'wip', statusText: 'In progress',
    one: 'A practice app for blindfolded Rubik’s Cube solving', stack: ['Expo', 'Three.js'],
    points: ['M2 and Orozco methods with Speffz lettering', '52 commits in one week'] },
  { id: 'knocku', name: 'Knocku', cat: 'mobile', start: '2026-04', status: 'proto', statusText: 'Prototype', one: 'Send your partner a quick “knock” message', stack: ['Expo'] },
  { id: 'kids', name: 'LearningAppForKid', cat: 'mobile', start: '2026-03', status: 'proto', statusText: 'Prototype', one: 'A learning app with separate kid and parent views', stack: ['Expo', 'Supabase'] },
  { id: 'workout', name: 'Workout Timer', cat: 'mobile', start: '2026-03', status: 'proto', statusText: 'Prototype', one: 'A workout timer app', stack: ['Expo'] },
  { id: 'heattrend', name: 'HeatTrend', cat: 'web', start: '2026-03', status: 'proto', statusText: 'Prototype', one: 'YouTube trending videos as a treemap', stack: ['Next.js', 'Prisma', 'Vercel'] },
  { id: 'theory', name: 'Music Theory Fundamentals', cat: 'web', start: '2026-10', status: 'proto', statusText: 'Prototype', one: 'Music theory basics as interactive web lessons', stack: ['React', 'Vite'] },
  { id: 'cosmic', name: 'Cosmic Syntax', cat: 'web', start: '2024-12', status: 'proto', statusText: 'First portfolio', one: 'My first portfolio, built with Three.js', stack: ['React Three Fiber', 'Three.js'] },
  { id: 'chart', name: 'Chart Pattern Bot', cat: 'lab', start: '2026-03', status: 'lab', statusText: 'Lab', one: 'Detects order blocks, fair value gaps, and trendlines, with backtests', stack: ['Python'] },
  { id: 'oxroot', name: '0xRoot', cat: 'lab', start: '2026-04', status: 'lab', statusText: 'Lab', one: 'An L-system tree generator with CRT, pixel, and paper render styles', stack: ['JavaScript', 'Canvas'] },
];
export const PROJECTS: Project[] = [...WORK, ...TRACKS];
export const APPS = WORK;

for (const p of PROJECTS) if (CASES[p.id]) p.case = CASES[p.id];

export const BYID: Record<string, Project> = Object.fromEntries(PROJECTS.map(p => [p.id, p]));
export const byStart = (a: Project, b: Project) => (a.start < b.start ? -1 : a.start > b.start ? 1 : a.id < b.id ? -1 : 1);
export const newest = (a: Project, b: Project) => byStart(b, a);
export const CHRONO = [...PROJECTS].sort(byStart);
export const ORDER: Record<string, number> = Object.fromEntries(CHRONO.map((p, i) => [p.id, i]));
// Catalog numbers in start order, like a star catalog: JY-01… for projects, AO-01… for tracks (released as aonova).
const catalog = (list: Project[], prefix: string) => [...list].sort(byStart).map((p, i) => [p.id, prefix + String(i + 1).padStart(2, '0')]);
export const CATNO: Record<string, string> = Object.fromEntries([...catalog(WORK, 'JY-'), ...catalog(TRACKS, 'AO-')]);

export const FIRST_YEAR = '2026';
export const SINCE = APPS.filter(p => p.start >= `${FIRST_YEAR}-01`);
export const SHIPPED = APPS.filter(p => p.status === 'live');
export const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const ym = (s: string) => `${MON[+s.slice(5) - 1]} ${s.slice(0, 4)}`;
export const TAG: Record<Status, string> = { live: 'Shipped', wip: 'In progress', proto: 'Prototype', lab: 'Lab' };

export const GOLD = '#e3c98c';
export const BLUE = '#a8c6ea';
