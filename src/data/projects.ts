import type { Area } from "./disciplines";

export type Project = {
  slug: string;
  name: string;
  url: string;
  repo: string;
  /** One sentence: what it does for the person using it. */
  pitch: string;
  /** What is technically interesting about it. */
  detail: string;
  stack: string[];
  areas: Area[];
  featured?: boolean;
};

export const projects: Project[] = [
  {
    slug: "satscope",
    name: "Satscope",
    url: "https://satscope.vercel.app",
    repo: "https://github.com/Shahryartariq/satscope",
    pitch: "A checkup for Bitcoin wallets: finds inscriptions and Runes at risk of being spent by accident, then fixes them in one signed transaction.",
    detail: "Builds PSBTs for Taproot and SegWit wallets, checks the signed result input by input, and proves address ownership with BIP-322.",
    stack: ["Next.js", "TypeScript", "bitcoinjs", "LaserEyes"],
    areas: ["blockchain", "security", "fullstack"],
    featured: true,
  },
  {
    slug: "authforge",
    name: "Authforge",
    url: "https://getauthforge.vercel.app",
    repo: "https://github.com/Shahryartariq/authforge",
    pitch: "Auth you can drop into a new Next.js app: email and password, Google and GitHub, two-factor, passkeys, roles and an admin panel.",
    detail: "Better Auth with Drizzle or Prisma picked at setup, rate limits stored in Postgres, and 65 browser tests run in CI.",
    stack: ["Next.js", "Better Auth", "PostgreSQL", "Playwright"],
    areas: ["security", "fullstack"],
    featured: true,
  },
  {
    slug: "bitebox",
    name: "Bitebox",
    url: "https://bitebox-recipes.vercel.app",
    repo: "https://github.com/Shahryartariq/bitebox",
    pitch: "About 800 recipes, Pakistani favourites included, with an AI helper that swaps the ingredient you’re missing.",
    detail: "Gemini answers stream in through the Vercel AI SDK, and the recipe importer is guarded against server-side request forgery.",
    stack: ["Next.js", "Vercel AI SDK", "Gemini", "PostgreSQL"],
    areas: ["ai", "fullstack"],
  },
  {
    slug: "zaproom",
    name: "Zaproom",
    url: "https://zaproom.vercel.app",
    repo: "https://github.com/Shahryartariq/zaproom",
    pitch: "Video, voice and text chat in the browser with no sign-up: rooms, private messages and random one-to-one calls.",
    detail: "WebRTC through LiveKit, with signed tokens that decide who can join a room and what they can send.",
    stack: ["Next.js", "LiveKit", "WebRTC", "PostgreSQL"],
    areas: ["fullstack"],
  },
  {
    slug: "hashwire",
    name: "Hashwire",
    url: "https://hashwire.vercel.app",
    repo: "https://github.com/Shahryartariq/hashwire",
    pitch: "Crypto news from 38 sources, sorted by network, with live prices and a clean reader view.",
    detail: "Detects 22 networks in headlines, including the ambiguous ones like Base and NEAR.",
    stack: ["Next.js", "RSS", "CoinGecko"],
    areas: ["blockchain", "fullstack"],
  },
  {
    slug: "tensorwire",
    name: "Tensorwire",
    url: "https://tensorwire.vercel.app",
    repo: "https://github.com/Shahryartariq/tensorwire",
    pitch: "AI news from labs, press and builders, with repeat stories grouped into one.",
    detail: "Official lab posts are labelled, and full posts open in a reader view when the feed allows it.",
    stack: ["Next.js", "RSS", "Vitest"],
    areas: ["ai", "fullstack"],
  },
  {
    slug: "playpace",
    name: "Playpace",
    url: "https://getplaypace.vercel.app",
    repo: "https://github.com/Shahryartariq/playpace",
    pitch: "How long a YouTube playlist takes at any speed, and the slowest speed that fits the time you have.",
    detail: "Twelve languages including Urdu and Arabic, streaming results for playlists up to 5,000 videos.",
    stack: ["Next.js", "YouTube API", "i18n"],
    areas: ["fullstack"],
  },
  {
    slug: "plainplay",
    name: "Plainplay",
    url: "https://plainplay.vercel.app",
    repo: "https://github.com/Shahryartariq/plainplay",
    pitch: "YouTube without the rabbit hole: search and watch with no feed, no recommendations and no comments.",
    detail: "Covers YouTube's pause and end-screen suggestions, resumes where you stopped, and keeps the API key on the server with cached, rate-limited searches.",
    stack: ["Next.js", "YouTube API", "Playwright"],
    areas: ["fullstack"],
  },
  {
    slug: "whisperbox",
    name: "Whisperbox",
    url: "https://getwhisperbox.vercel.app",
    repo: "https://github.com/Shahryartariq/whisperbox",
    pitch: "Ask a question, share the link and read anonymous answers as they arrive. Nobody signs up.",
    detail: "Firestore security rules do the protecting, and they have their own tests.",
    stack: ["Next.js", "Firebase", "Playwright"],
    areas: ["security", "fullstack"],
  },
  {
    slug: "listzero",
    name: "Listzero",
    url: "https://listzero.vercel.app",
    repo: "https://github.com/Shahryartariq/listzero",
    pitch: "A to-do list for busy minds: type a sentence and it reads the day, time, list and priority.",
    detail: "Works offline, syncs across devices field by field, and supports shared lists.",
    stack: ["React", "Vite", "Better Auth", "PostgreSQL"],
    areas: ["fullstack"],
  },
  {
    slug: "skycast",
    name: "Skycast",
    url: "https://getskycast.vercel.app",
    repo: "https://github.com/Shahryartariq/skycast",
    pitch: "Weather and air quality for 50 Pakistani cities, fast on a slow phone.",
    detail: "Server-side API key, city pages for search, Lighthouse 100 on desktop.",
    stack: ["Next.js", "OpenWeather"],
    areas: ["fullstack"],
  },
  {
    slug: "tidytext",
    name: "TidyText",
    url: "https://tidytext.vercel.app",
    repo: "https://github.com/Shahryartariq/tidytext",
    pitch: "Cleans pasted text: broken PDF line breaks, extra spaces, duplicates. An optional AI model rewords it on your device.",
    detail: "Stateless Django with a strict content security policy and no cookies. The model runs through Transformers.js.",
    stack: ["Django", "JavaScript", "Transformers.js"],
    areas: ["ai", "fullstack"],
  },
  {
    slug: "luckbox",
    name: "Luckbox",
    url: "https://luckbox-kappa.vercel.app",
    repo: "https://github.com/Shahryartariq/luckbox",
    pitch: "Eight quick browser games, from Blackjack and Sudoku to 2048 and an unbeatable Tic Tac Toe. No sign-up.",
    detail: "No framework: under 4 KB of gzipped JavaScript per game, with unit-tested game rules.",
    stack: ["TypeScript", "Vite", "Playwright"],
    areas: ["fullstack"],
  },
];
