import type { Area } from "./disciplines";

export type Project = {
  slug: string;
  name: string;
  url: string;
  /** Left out when the code is private. */
  repo?: string;
  /** One sentence: what it does for the person using it. */
  pitch: string;
  /** What is technically interesting about it. */
  detail: string;
  stack: string[];
  areas: Area[];
  /** What it does for people, as a headline. */
  result: string;
  /** The app's own colour, for the light around its pictures. */
  glow: string;
  /** The projects with a large panel. The first one gets the widest. */
  lead?: {
    short: string;
    /** What its picture shows. */
    alt: string;
    /** Which part of the picture to keep when it is cropped sideways. Starts from the left if not set. */
    focus?: string;
  };
  /** A few words for the smaller tiles. */
  line?: string;
};

/** In the order the page shows them. Each one also needs a picture in `screens.ts`. */
export const projects: Project[] = [
  {
    slug: "barabar",
    name: "Barabar",
    url: "https://usebarabar.com",
    pitch: "Split bills with friends, keep up with rent and utilities, and see where your money goes.",
    detail: "Works out who pays whom, in nine currencies and three languages, with two-factor sign-in and no bank logins.",
    stack: ["Next.js"],
    areas: ["fullstack"],
    result: "Split bills with friends and see who pays whom",
    glow: "#7be0b5",
    lead: {
      short: "Shared costs, monthly bills and spending in one free app. It works in rupees and eight other currencies, and in English, Urdu and Roman Urdu.",
      alt: "An example trip in Barabar: three shared costs, and who pays whom to settle them",
    },
  },
  {
    slug: "satscope",
    name: "Satscope",
    url: "https://satscope.vercel.app",
    repo: "https://github.com/Shahryartariq/satscope",
    pitch: "A checkup for Bitcoin wallets: finds inscriptions and Runes at risk of being spent by accident, then fixes them in one signed transaction.",
    detail: "Builds PSBTs for Taproot and SegWit wallets, checks the signed result input by input, and proves address ownership with BIP-322.",
    stack: ["Next.js", "TypeScript", "bitcoinjs", "LaserEyes"],
    areas: ["blockchain", "security", "fullstack"],
    result: "Finds the Bitcoin collectibles you could spend by accident",
    glow: "#ff8a2a",
    lead: {
      short: "Then it fixes the wallet in one signed transaction, and checks the signed result input by input.",
      alt: "An example wallet checkup in Satscope, marked high risk",
    },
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
    result: "Sign-in for a new app, ready on day one",
    glow: "#6f8cff",
    lead: {
      short: "Passwords, Google and GitHub, two-factor, passkeys, roles and an admin panel, with 65 browser tests.",
      alt: "The Authforge home page: Authentication you can ship on day one",
      focus: "30%",
    },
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
    result: "AI that swaps the ingredient you’re missing",
    glow: "#ff7a3d",
    lead: {
      short: "About 800 recipes, Pakistani favourites included. Ask for a swap and the answer appears as it is written.",
      alt: "Recipe search in Bitebox, next to photos of biryani and karahi",
    },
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
    result: "Step into a video call without signing up",
    glow: "#ff8a3d",
    line: "Video rooms and chat with no sign-up",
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
    result: "Weather for 50 places in Pakistan, on a page the colour of the sky",
    glow: "#4f9be8",
    line: "Weather for 50 Pakistani cities",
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
    result: "Crypto news, sorted by the network it is about",
    glow: "#f5a524",
    line: "Crypto news from 38 sources",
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
    result: "A to-do list that understands plain sentences",
    glow: "#f2cc45",
    line: "A to-do list that reads plain sentences",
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
    result: "Eight quick games, from pure luck to pure logic",
    glow: "#4a63ff",
    line: "Eight quick browser games",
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
    result: "Ask anything, and read what people really think",
    glow: "#9a7bff",
    line: "Anonymous answers to any question",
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
    result: "Today’s AI news, with each story told once",
    glow: "#f7dc4c",
    line: "AI news with repeats grouped",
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
    result: "Messy pasted text, clean in seconds",
    glow: "#2dd4bf",
    line: "Cleans up messy pasted text",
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
    result: "How long a YouTube playlist really takes",
    glow: "#7c83ff",
    line: "How long a YouTube playlist takes",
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
    result: "YouTube without the rabbit hole",
    glow: "#5fc39a",
    line: "YouTube with no feed or comments",
  },
];

/** The projects anyone can read the code of. */
export const publicCode = projects.filter((p) => p.repo);
