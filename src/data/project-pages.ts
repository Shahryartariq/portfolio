import type { StaticImageData } from "next/image";
import authforgeAdminDark from "@/screens/pages/authforge-admin-dark.webp";
import authforgeAdminLight from "@/screens/pages/authforge-admin-light.webp";
import authforgeDashboard from "@/screens/pages/authforge-dashboard.webp";
import authforgePhone from "@/screens/pages/authforge-phone.webp";
import barabarBillsDark from "@/screens/pages/barabar-bills-dark.webp";
import barabarBillsLight from "@/screens/pages/barabar-bills-light.webp";
import barabarCalcDark from "@/screens/pages/barabar-calc-dark.webp";
import barabarCalcLight from "@/screens/pages/barabar-calc-light.webp";
import barabarEnDark from "@/screens/pages/barabar-en-dark.webp";
import barabarEnLight from "@/screens/pages/barabar-en-light.webp";
import barabarGroupDark from "@/screens/pages/barabar-group-dark.webp";
import barabarGroupLight from "@/screens/pages/barabar-group-light.webp";
import barabarHomeDark from "@/screens/pages/barabar-home-dark.webp";
import barabarHomeLight from "@/screens/pages/barabar-home-light.webp";
import barabarPaidDark from "@/screens/pages/barabar-paid-dark.webp";
import barabarPaidLight from "@/screens/pages/barabar-paid-light.webp";
import barabarUrDark from "@/screens/pages/barabar-ur-dark.webp";
import barabarUrLight from "@/screens/pages/barabar-ur-light.webp";
import biteboxHelper from "@/screens/pages/bitebox-helper.webp";
import biteboxSwap from "@/screens/pages/bitebox-swap.webp";
import hashwireHome from "@/screens/pages/hashwire-home.webp";
import hashwirePhone from "@/screens/pages/hashwire-phone.webp";
import listzeroBoard from "@/screens/pages/listzero-board.webp";
import listzeroFocus from "@/screens/pages/listzero-focus.webp";
import listzeroHome from "@/screens/pages/listzero-home.webp";
import listzeroPhone from "@/screens/pages/listzero-phone.webp";
import luckboxHome from "@/screens/pages/luckbox-home.webp";
import luckboxSudoku from "@/screens/pages/luckbox-sudoku.webp";
import plainplayPaused from "@/screens/pages/plainplay-paused.webp";
import plainplayPhone from "@/screens/pages/plainplay-phone.webp";
import plainplayWatch from "@/screens/pages/plainplay-watch.webp";
import playpaceHome from "@/screens/pages/playpace-home.webp";
import playpacePhone from "@/screens/pages/playpace-phone.webp";
import playpaceShare from "@/screens/pages/playpace-share.webp";
import satscopeCoins from "@/screens/pages/satscope-coins.webp";
import satscopeFixDark from "@/screens/pages/satscope-fix-dark.webp";
import satscopeFixLight from "@/screens/pages/satscope-fix-light.webp";
import satscopePhone from "@/screens/pages/satscope-phone.webp";
import skycastAir from "@/screens/pages/skycast-air.webp";
import skycastHome from "@/screens/pages/skycast-home.webp";
import skycastPhone from "@/screens/pages/skycast-phone.webp";
import tensorwireHome from "@/screens/pages/tensorwire-home.webp";
import tensorwirePhone from "@/screens/pages/tensorwire-phone.webp";
import tidytextHome from "@/screens/pages/tidytext-home.webp";
import tidytextPhone from "@/screens/pages/tidytext-phone.webp";
import tidytextWords from "@/screens/pages/tidytext-words.webp";
import whisperboxLink from "@/screens/pages/whisperbox-link.webp";
import whisperboxWall from "@/screens/pages/whisperbox-wall.webp";
import zaproomCall from "@/screens/pages/zaproom-call.webp";
import zaproomChat from "@/screens/pages/zaproom-chat.webp";
import zaproomPhone from "@/screens/pages/zaproom-phone.webp";
import { screens } from "./screens";

/** A screen of the app. When the app has both themes, the one that matches the page is shown. */
export type Picture = { src: StaticImageData; light?: StaticImageData; alt: string };

export type Section =
  /** Words beside a picture, or beside one or two phones. A list of texts is a paragraph each. */
  | { kind: "show"; title: string; text: string | string[]; picture: Picture }
  | { kind: "phones"; title: string; text: string; phones: Picture[] }
  /** Short points in three columns. */
  | { kind: "points"; title: string; points: [title: string, text: string][] }
  /** A list of pairs: a part of the app and what it does, or a question and its answer. */
  | { kind: "pairs"; title: string; text?: string; pairs: [name: string, text: string][] }
  /** Barabar's bill, split two ways. */
  | { kind: "split"; picture: Picture };

export type ProjectPage = {
  intro: string;
  facts: [label: string, value: string][];
  /** The large screen at the top, with a phone in front of it when there is one. */
  hero: Picture;
  phone?: Picture;
  sections: Section[];
};

const mine: [string, string] = ["My part", "Designed, built and deployed it myself"];

/**
 * A page for every project, by its slug. All of it comes from the public code, its README
 * and the live apps (read 2026-12-25). Barabar's code is private, so its page says
 * what its public pages say, and tells one problem from its history without showing code.
 * The screens show sample data, never a real person's.
 */
export const projectPages: Record<string, ProjectPage> = {
  barabar: {
    intro:
      "A free web app for the money you share: trips, the flat, the office lunch, monthly bills. It keeps track of who has paid and what is left. The name is Urdu for even, all square.",
    facts: [
      mine,
      ["Languages", "English, Urdu and Roman Urdu"],
      ["Currencies", "Nine, from rupees to dollars"],
      ["Price", "Free, with no ads"],
    ],
    hero: {
      src: barabarHomeDark,
      light: barabarHomeLight,
      alt: "Barabar’s home page with an example trip: three shared costs, and who pays whom to settle them",
    },
    phone: { src: barabarUrDark, light: barabarUrLight, alt: "Barabar on a phone, in Urdu" },
    sections: [
      {
        kind: "split",
        picture: {
          src: barabarCalcDark,
          light: barabarCalcLight,
          alt: "Barabar’s bill calculator: three dishes, who had each one, and what Ali, Sara and Omar pay",
        },
      },
      {
        kind: "show",
        title: "A group opens with where you stand",
        text: "What you owe, what you get back and who to pay come first. Every expense under it shows whose share is paid and whose isn’t.",
        picture: {
          src: barabarGroupDark,
          light: barabarGroupLight,
          alt: "An example trip in Barabar: you get back Rs 8,300. You pay Sara Rs 700, and Ali and Omar pay you",
        },
      },
      {
        kind: "show",
        title: "The hardest problem: it asked people to pay twice",
        text: [
          "Someone could pay a friend back without saying which bills it was for. Their balance went down, but the bills still looked unpaid. So Barabar asked for the same money again, and payments were recorded twice.",
          "The balance counted every payment, but the tick on a bill counted only the payments that named it. Now both come from the same list of payments, worked out again each time, and the oldest bill is covered first. They agree even after a bill is edited or deleted.",
          "Two taps at the same moment must not pay a share twice either. The check and the save are one locked step in the database, so only the first one counts.",
        ],
        picture: {
          src: barabarPaidDark,
          light: barabarPaidLight,
          alt: "The trip’s expenses in Barabar. The guest house is opened and marked all paid back, with the day each friend paid",
        },
      },
      {
        kind: "show",
        title: "Monthly bills live in the same app",
        text: "Rent, electricity, internet, school fees: each one says when it is due. Mark a bill paid and it moves to its next date, and the payment can go into your spending too.",
        picture: {
          src: barabarBillsDark,
          light: barabarBillsLight,
          alt: "The Bills page in Barabar with five example bills, two of them due in the next three days",
        },
      },
      {
        kind: "phones",
        title: "In Urdu, the whole layout turns around",
        text: "Urdu reads from right to left, so the menu, the buttons and the amounts all swap sides. Roman Urdu is there too, for people who type Urdu in English letters.",
        phones: [
          { src: barabarEnDark, light: barabarEnLight, alt: "Barabar on a phone in English" },
          { src: barabarUrDark, light: barabarUrLight, alt: "Barabar on a phone in Urdu, laid out from right to left" },
        ],
      },
      {
        kind: "points",
        title: "Built to be trusted with money",
        points: [
          ["No bank logins", "People add only what they want to track. Barabar never asks for a bank login or a card number."],
          ["Leaked passwords are caught", "New passwords are checked against known breaches. Only five characters of a hash are sent, never the password."],
          ["Two-factor sign-in", "The authenticator secret and the backup codes are stored encrypted."],
          ["Guests see one bill", "A friend without an account gets a link to their own share. It stops working after 30 days."],
          ["Admins can’t change anyone’s money", "They see usage counts, not amounts. When they open the app as a user to help, they can only look."],
          ["No tracking inside the app", "Visits are counted on public pages only, and not at all for browsers that ask not to be tracked."],
        ],
      },
      {
        kind: "pairs",
        title: "How it is put together",
        pairs: [
          ["Next.js on Vercel", "The app itself, which can be added to a phone’s home screen"],
          ["Neon Postgres", "Accounts, groups, bills and payments"],
          ["Google Gemini", "Reads the items and prices from a photo of the bill"],
          ["Cloudflare R2", "Keeps the bill photos and payment screenshots"],
          ["Connection for AI apps", "Lets someone ask an AI assistant what they owe. It can read, never change"],
        ],
      },
    ],
  },

  satscope: {
    intro:
      "A free checkup for Bitcoin wallets. Paste an address or connect a wallet, and it shows every coin inside, what could go wrong, and what to do about it.",
    facts: [
      mine,
      ["Works with", "Xverse, UniSat, Leather, Magic Eden and more"],
      ["Built with", "Next.js, TypeScript, bitcoinjs"],
      ["Checked by", "Unit and browser tests, on every change"],
    ],
    hero: { src: screens.satscope, alt: "An example wallet checkup in Satscope, marked high risk" },
    phone: { src: satscopePhone, alt: "A wallet checkup in Satscope on a phone" },
    sections: [
      {
        kind: "show",
        title: "One balance hides many coins",
        text: "A Bitcoin balance is made of separate coins. Some carry a collectible (an inscription) or a token, and a wallet that doesn’t track them can spend one as a fee. Satscope draws every coin and colours it by what it carries.",
        picture: { src: satscopeCoins, alt: "Satscope’s coin map: 21 circles, some marked as holding inscriptions or Runes" },
      },
      {
        kind: "show",
        title: "It writes the fix, and you check it first",
        text: "Satscope builds the transaction that moves the coins at risk to a safe address. You see every coin that goes in and every coin that comes out, then sign it in your own wallet.",
        picture: {
          src: satscopeFixDark,
          light: satscopeFixLight,
          alt: "The review step in Satscope: coins spent, new coins, the network fee, and a button to sign in your wallet",
        },
      },
      {
        kind: "points",
        title: "Checked before anything is sent",
        points: [
          ["Your keys, your addresses", "The wallet’s public keys have to produce the addresses that are being spent."],
          ["Only what you reviewed", "The signed transaction must spend exactly the coins you saw, and pay exactly the addresses and amounts you saw."],
          ["Every signature covers it all", "Each one has to sign the whole transaction, so nothing can be changed afterwards."],
          ["No guessing", "Fixes switch off when fee rates are missing, or when the index lists a coin Satscope can’t read."],
          ["Proof that an address is yours", "Sign a dated message and share a link. The page checks the signature again on every visit, and stores nothing."],
          ["Addresses stay private", "The visitor statistics never see a wallet address."],
        ],
      },
      {
        kind: "pairs",
        title: "How it is put together",
        pairs: [
          ["Next.js and TypeScript", "The pages, and the rules that judge a wallet. The rules are plain functions, so each one has its own test"],
          ["mempool.space", "Coins, history, fees and the price, with a second source as a backup"],
          ["UniSat", "Which inscriptions and Runes sit on each coin"],
          ["bitcoinjs-lib", "Builds the transaction and checks the signed result"],
          ["LaserEyes", "Connects the wallets. It loads only when someone opens the wallet list"],
        ],
      },
    ],
  },

  authforge: {
    intro:
      "A starting point for new Next.js apps with the sign-in work already done: email and password, Google and GitHub, two-factor, passkeys, roles and an admin panel.",
    facts: [
      mine,
      ["Checked by", "65 browser tests, on every change"],
      ["Built with", "Next.js, Better Auth, PostgreSQL"],
      ["Licence", "MIT, free for anyone to use"],
    ],
    hero: { src: screens.authforge, alt: "The Authforge home page: Authentication you can ship on day one" },
    phone: { src: authforgePhone, alt: "Creating an account in Authforge on a phone" },
    sections: [
      {
        kind: "show",
        title: "An admin panel from the start",
        text: "Search for people, change their role, ban someone for a while or for good, and sign them out everywhere. To look into a problem, an admin can open the app as that person, with the sign-in settings locked.",
        picture: {
          src: authforgeAdminDark,
          light: authforgeAdminLight,
          alt: "Authforge’s admin panel with six example users, their roles, and who is verified or banned",
        },
      },
      {
        kind: "show",
        title: "People can see how safe their account is",
        text: "The first screen has a short checklist: confirm your email, turn on two-factor, add a passkey. Settings lists every device that is signed in, and any of them can be signed out.",
        picture: { src: authforgeDashboard, alt: "An example account in Authforge with a security checklist, two of three steps done" },
      },
      {
        kind: "points",
        title: "Safe by default",
        points: [
          ["Leaked passwords are refused", "New passwords are checked against Have I Been Pwned. The password itself never leaves the server."],
          ["Changes work at once", "Every request checks the session in the database, so a ban or a sign-out takes effect right away."],
          ["Guessing is slowed down", "The sixth try at a password in a minute is refused. The count is in the database, so every server shares it."],
          ["Big steps need a fresh sign-in", "Adding a passkey only works within a day of signing in. After that, it asks again."],
          ["Owners are told", "An email goes out when the password changes, or when someone tries to sign up with their address."],
          ["Checked twice", "A quick check sends signed-out visitors away. Then every protected page checks the session for real."],
        ],
      },
      {
        kind: "pairs",
        title: "How it is put together",
        pairs: [
          ["Better Auth", "Sign-in, two-factor, passkeys and the admin functions"],
          ["Drizzle or Prisma", "You pick one at setup and the other one’s files are removed. Both are tested"],
          ["PostgreSQL", "Users, sessions and the limits on guessing"],
          ["Playwright", "The browser tests sign up, follow the emailed links, and turn on two-factor and passkeys like a person would"],
        ],
      },
    ],
  },

  bitebox: {
    intro:
      "About 800 recipes from around the world, Pakistani favourites included. Search for a dish, cook with what is already in your kitchen, or paste a link from another recipe site.",
    facts: [
      mine,
      ["Search", "English, Urdu script and Roman Urdu"],
      ["Built with", "Next.js, Vercel AI SDK, Gemini"],
      ["Checked by", "Unit and browser tests, on every change"],
    ],
    hero: { src: screens.bitebox, alt: "Recipe search in Bitebox, next to photos of biryani and karahi" },
    sections: [
      {
        kind: "show",
        title: "Out of yogurt? It says what to use",
        text: "Every ingredient has a “Don’t have it?” button. It suggests replacements with the amount for this recipe, how to use them, and how the taste will change.",
        picture: { src: biteboxSwap, alt: "Bitebox suggesting heavy cream or sour cream instead of a quarter cup of yogurt" },
      },
      {
        kind: "show",
        title: "Ask for it spicier, or without oil",
        text: "One tap asks for a version that is spicier, creamier, vegetarian or faster to cook. You can also type your own question. The answer appears as it is written.",
        picture: { src: biteboxHelper, alt: "The kitchen helper in Bitebox explaining how to make a chicken karahi spicier" },
      },
      {
        kind: "points",
        title: "AI that is kept in check",
        points: [
          ["The server loads the recipe", "The AI never gets a stored recipe’s text from the browser. The server loads it again and writes the question itself."],
          ["Safety comes first", "The instructions put food safety first, and ask for allergens to be pointed out."],
          ["Costs can’t run away", "Each visitor has a limit, and the whole site has a daily one."],
          ["Links are opened carefully", "Anyone can paste a link, so the importer refuses private addresses and checks every redirect."],
          ["It survives a bad day", "When the recipe source doesn’t answer, Bitebox keeps serving the last copy it has."],
          ["No account needed", "Saved recipes, notes and lists stay in the browser, with a backup file to move them to another phone."],
        ],
      },
      {
        kind: "pairs",
        title: "How it is put together",
        pairs: [
          ["TheMealDB", "Recipes from around the world, loaded once a day and indexed on the server"],
          ["Bitebox’s own recipes", "Biryani, karahi, nihari and more, written for home kitchens"],
          ["Google Gemini", "Swaps, questions and new recipes, through the Vercel AI SDK"],
          ["Neon Postgres", "Only counts requests, for the limits"],
          ["Playwright and axe", "Browser tests on desktop and phone, with accessibility checks on every page"],
        ],
      },
    ],
  },

  zaproom: {
    intro:
      "Video, voice and text chat in the browser. Pick a name, start a room and share the link, or step into one that is already talking. Nothing to install.",
    facts: [
      mine,
      ["Room size", "Up to 12 people on video, 50 in text"],
      ["Built with", "Next.js, LiveKit, WebRTC"],
      ["Checked by", "Real calls between browsers, on every change"],
    ],
    hero: { src: zaproomCall, alt: "A Zaproom call with three example people and the chat open" },
    phone: { src: zaproomPhone, alt: "A five-person Zaproom call on a phone" },
    sections: [
      {
        kind: "show",
        title: "Everyone online, in one chat",
        text: "There is a group chat for everyone, and private messages for two. Ticks turn blue when a message has been seen. Private chats are saved on your own device, not on a server.",
        picture: { src: zaproomChat, alt: "Zaproom’s chat with a private conversation, unread counts and the people who are online" },
      },
      {
        kind: "points",
        title: "Who gets in, and what they can do",
        points: [
          ["A pass for one room", "The server checks that the room exists and has space, then signs a pass for that room only."],
          ["Voice rooms stay voice", "Their pass doesn’t allow a camera, so nobody can switch one on."],
          ["Names can’t be faked", "The call server stamps every message with the identity in the sender’s signed pass."],
          ["Private rooms stay private", "They open only from their link, and never show in the lobby."],
          ["Meet a stranger, camera off", "People are paired in the order they came. Next skips to someone else."],
          ["Trouble can be removed", "An admin can close a room, or remove a person and block them for up to 30 days."],
        ],
      },
      {
        kind: "pairs",
        title: "How it is put together",
        pairs: [
          ["LiveKit", "Carries the video, voice and messages. It also holds the list of rooms, so they need no database"],
          ["Next.js on Vercel", "Creates rooms, signs the passes and pairs strangers"],
          ["PostgreSQL", "The visitor log behind the admin panel. The privacy page says exactly what is kept"],
          ["GitHub Actions", "Starts a real call server, then lets two and three browsers with fake cameras meet in a room"],
        ],
      },
    ],
  },

  skycast: {
    intro:
      "A fast, free weather site for Pakistan. It covers cities, hill stations and valleys with live conditions, five-day forecasts, air quality and ten years of climate data.",
    facts: [
      mine,
      ["Search", "English, Urdu and local names like Pindi"],
      ["Built with", "Next.js, OpenWeather"],
      ["Speed", "Lighthouse 94 to 99 on phones, 100 on desktop"],
    ],
    hero: { src: skycastHome, alt: "Skycast’s home page: a map of Pakistan with 50 places coloured by temperature" },
    phone: { src: skycastPhone, alt: "Weather in Karachi in Skycast on a phone" },
    sections: [
      {
        kind: "show",
        title: "Air quality people can compare",
        text: "All 50 places are ranked by air quality, with health advice for each level. A job saves every reading once an hour, so each city also has a 30-day history.",
        picture: { src: skycastAir, alt: "Skycast’s air quality page, with cities ranked from the worst air to the cleanest" },
      },
      {
        kind: "points",
        title: "Decisions behind it",
        points: [
          ["Wrong data is hidden", "The climate model gave Gilgit about 1,400 mm of rain a year. Stations in the region measure 150 to 500. Rain is hidden for the 10 places where it can’t be trusted, and the page says why."],
          ["A map without a map library", "The home page map is two drawn outlines and 50 dots at their real coordinates, so it loads no map code."],
          ["Closer to its readers", "It runs in Mumbai, the closest region to Pakistan. The default was Washington."],
          ["Names people use", "Pindi, DG Khan and Lyallpur all work, and Hyderabad means the one in Sindh."],
          ["Fewer hidden requests", "Loading links in advance cost 30 to 45 requests on every page. Measuring it showed why clicks felt slow, and turning it off fixed them."],
          ["Works without JavaScript", "Pages arrive complete from the server, and search falls back to a normal form."],
        ],
      },
      {
        kind: "pairs",
        title: "How it is put together",
        pairs: [
          ["OpenWeather", "Live conditions, forecasts and air quality. The key stays on the server"],
          ["Open-Meteo", "Ten years of daily data, reduced to 12 rows for each city before the site is built"],
          ["PostgreSQL", "The hourly air quality of every city"],
          ["GitHub Actions", "Runs the tests, and starts the hourly save"],
        ],
      },
    ],
  },

  hashwire: {
    intro:
      "Crypto news from 38 sources, read every hour and tagged with the blockchains each story is about. Pick a network and read only its news, next to its price.",
    facts: [
      mine,
      ["Reads", "38 sources, every hour"],
      ["Networks", "22, each with its own page"],
      ["Built with", "Next.js, RSS, CoinGecko"],
    ],
    hero: { src: hashwireHome, alt: "Hashwire’s front page: prices of the networks, the most covered story, then the latest news" },
    sections: [
      {
        kind: "phones",
        title: "One network at a time",
        text: "Each network has a page with its price, the change in 24 hours, and only the stories about it. When several outlets report the same news, it shows up once with every source listed.",
        phones: [{ src: hashwirePhone, alt: "Hashwire’s Bitcoin page on a phone, with the price and the latest Bitcoin news" }],
      },
      {
        kind: "pairs",
        title: "Is it the network, or just the word?",
        text: "Several networks are named after ordinary words, so each one has its own rules. The tests pin every case below.",
        pairs: [
          ["Base", "“Coinbase’s Base” counts. “Base rates” doesn’t"],
          ["Avalanche", "“Avalanche L1” counts. “An avalanche of liquidations” doesn’t"],
          ["Optimism", "“OP Mainnet” counts. “A wave of optimism” doesn’t"],
          ["NEAR", "“NEAR Protocol” counts. “Near even” doesn’t"],
          ["Dogecoin", "“Dogecoin” counts. “DOGE” alone doesn’t, because it is also a US government department"],
        ],
      },
      {
        kind: "points",
        title: "Careful with other people’s text",
        points: [
          ["Nothing is trusted", "Text from the feeds becomes plain text, links must be normal web links, and tracking parts are removed."],
          ["A broken source changes little", "If a feed stops working, its last stories stay up and the sources page says how old they are."],
          ["Read once, shared by all", "The feeds are read once an hour, not on every visit, so the pages stay fast."],
        ],
      },
      {
        kind: "pairs",
        title: "How it is put together",
        pairs: [
          ["Next.js", "The pages, the site’s own RSS feed and a sharing picture for every network"],
          ["RSS and Atom", "The 38 sources: newsrooms, the networks’ own teams, researchers and exchanges"],
          ["CoinGecko", "Prices, kept for 10 minutes. Without them, the news still works"],
          ["sanitize-html", "Cleans full posts for the reader view. A bug I hit here became my merged fix to sanitize-html"],
        ],
      },
    ],
  },

  listzero: {
    intro:
      "A free to-do list for busy minds. Type tasks the way you think, see one day at a time, and get today to zero.",
    facts: [
      mine,
      ["Account", "Not needed. Sign in only to sync"],
      ["Built with", "React, Vite, Better Auth, PostgreSQL"],
      ["Speed", "Lighthouse 95 to 99 on phones"],
    ],
    hero: { src: listzeroHome, alt: "Listzero’s Today view while a sentence is being typed and read into parts" },
    phone: { src: listzeroPhone, alt: "Listzero on a phone in the Lilac colours" },
    sections: [
      {
        kind: "pairs",
        title: "One sentence, every detail",
        text: "Type “Call the dentist tomorrow 5pm #health p1 15m” and Listzero reads:",
        pairs: [
          ["tomorrow", "The day"],
          ["5pm", "The time"],
          ["#health", "The list. A new name makes a new list"],
          ["p1", "The priority"],
          ["15m", "How long it takes, so the day can be added up"],
        ],
      },
      {
        kind: "show",
        title: "One task on the screen",
        text: "Focus shows a single task with its next step and a short timer. “Just 2 minutes” is there for the days when starting is the hard part.",
        picture: { src: listzeroFocus, alt: "Listzero’s focus view with one task, its next step and a timer" },
      },
      {
        kind: "show",
        title: "The same tasks, five ways",
        text: "Show them as a list, cards, a board, a calendar or a table. Each view remembers its own choice, and lists can be shared with other people.",
        picture: { src: listzeroBoard, alt: "Listzero’s board with To do, Doing and Done today" },
      },
      {
        kind: "points",
        title: "Your tasks stay yours",
        points: [
          ["It never waits for a server", "Every change is saved in the browser first, so it works offline and without an account."],
          ["Edits don’t overwrite each other", "Devices sync one field at a time. A title changed offline doesn’t undo a tick made on another phone."],
          ["Statistics never see a task", "Task names, notes and searches are never sent to the visit counter. Tests check it."],
        ],
      },
      {
        kind: "pairs",
        title: "How it is put together",
        pairs: [
          ["React and Vite", "The app, with hand-written CSS and six colour palettes"],
          ["Better Auth", "Optional accounts, with two-factor and passkeys"],
          ["Neon Postgres", "Synced tasks and shared lists"],
          ["Playwright", "Tests with two and three people sharing a list, each on their own device"],
        ],
      },
    ],
  },

  luckbox: {
    intro:
      "Blackjack, Mines, Higher or Lower, Sudoku, 2048, Tic Tac Toe, Rock Paper Scissors and Number Guess. Free, no sign-up, and your records stay in your browser.",
    facts: [
      mine,
      ["Size", "Under 4 KB of script for each game, plus 5 KB shared"],
      ["Built with", "TypeScript and Vite, no framework"],
      ["Speed", "Lighthouse is checked on every change"],
    ],
    hero: { src: luckboxHome, alt: "The Luckbox home page with a ticket for each game" },
    sections: [
      {
        kind: "show",
        title: "Sudoku with exactly one answer",
        text: "Puzzles are made in your browser, and each one has a single solution. There are notes, undo, hints and a timer, and you can leave in the middle and carry on later.",
        picture: { src: luckboxSudoku, alt: "An easy Sudoku in Luckbox in dark mode, with notes, undo and hints" },
      },
      {
        kind: "pairs",
        title: "Tests that play every game",
        pairs: [
          ["Tic Tac Toe", "The unbeatable level is tried against every possible game, and never loses"],
          ["Mines", "The payout is fair at every step: the chance of surviving times the payout is always 1"],
          ["Blackjack", "The chips stay correct over 300 simulated hands"],
          ["Sudoku", "Every puzzle it makes has one solution and the right number of clues"],
          ["Number Guess", "Halving the range each time always wins inside the limit"],
        ],
      },
      {
        kind: "points",
        title: "Small, but careful",
        points: [
          ["A reload can’t save a losing hand", "Each round is saved as you play. Your place is kept, and a bad hand can’t be wiped away."],
          ["Fair cards", "Shuffles use the browser’s secure random numbers."],
          ["Play it your way", "Every game works from the keyboard, with a screen reader, and on a screen 320 pixels wide."],
        ],
      },
      {
        kind: "pairs",
        title: "How it is put together",
        pairs: [
          ["Two files for each game", "One holds the rules, the other draws the game. The rules can be tested without a browser"],
          ["Web Audio", "Makes the sound effects, so there are no audio files to download"],
          ["Lighthouse in CI", "The build fails if a page drops below 90 for speed or 100 for accessibility"],
        ],
      },
    ],
  },

  whisperbox: {
    intro:
      "Write a question, share the link and read anonymous answers as they arrive. Nobody signs up: not you, and not the people who answer.",
    facts: [
      mine,
      ["Sign-up", "None, for anyone"],
      ["Built with", "Next.js, Firebase"],
      ["Checked by", "Tests of the security rules, on every change"],
    ],
    hero: { src: whisperboxWall, alt: "A Whisperbox wall with example answers to the question Who loves me?" },
    sections: [
      {
        kind: "show",
        title: "The link does the asking",
        text: "Shared on WhatsApp or Instagram, a link arrives with a picture of the question itself. Answers drop onto the wall in real time, with no names attached.",
        picture: { src: whisperboxLink, alt: "The picture people see when a Whisperbox link is shared" },
      },
      {
        kind: "points",
        title: "Protected by rules, not by promises",
        points: [
          ["Answers are anonymous", "An answer stores its text and its time. No name, no address, nothing about the device."],
          ["Only the asker is in charge", "Closing a question or deleting an answer works only from the browser that asked it."],
          ["Nothing changes after posting", "A question and its answers can’t be edited, not even by the person who wrote them."],
          ["Spam is slowed down", "One question every 30 seconds and one answer every 10, for each browser."],
          ["Even the limits keep the secret", "The record behind the limits never says who wrote which answer."],
          ["Strict about input", "Answers have a length limit, and anything unexpected is refused."],
        ],
      },
      {
        kind: "pairs",
        title: "How it is put together",
        pairs: [
          ["Cloud Firestore", "Keeps the questions and answers, and sends new ones to the wall live"],
          ["Security rules", "Do all the protecting, because the app has no server of its own"],
          ["Anonymous sign-in", "Happens quietly when someone starts writing, so the asker can manage their question"],
          ["Firebase emulators", "Run the rules and the full flow in two browsers, on every change"],
        ],
      },
    ],
  },

  tensorwire: {
    intro:
      "Today’s AI news on one page. It reads 58 feeds from AI labs, newsrooms and independent builders every hour, and puts the story most of them are covering at the top.",
    facts: [
      mine,
      ["Reads", "58 feeds, every hour"],
      ["Topics", "Eight, from models to policy"],
      ["Built with", "Next.js, RSS, Vitest"],
    ],
    hero: { src: tensorwireHome, alt: "Tensorwire’s front page: the most covered AI story, then the latest news" },
    sections: [
      {
        kind: "phones",
        title: "Read one topic, or only the labs",
        text: "Each topic has its own page, and so does every source. Posts from the labs themselves are marked, so an announcement is never mixed up with reporting about it.",
        phones: [{ src: tensorwirePhone, alt: "Tensorwire’s Agents topic on a phone" }],
      },
      {
        kind: "pairs",
        title: "How it knows two headlines are one story",
        text: "It looks for the words that almost no other story uses. Two real cases that the tests pin:",
        pairs: [
          ["One story", "“Scaling Git at OpenAI” and “OpenAI Introduces Pando: A Git Backend…” share rare words: Pando, Git and backend"],
          ["Two stories", "“Claude’s new rules against game cloning” and “How ‘reverse game theory’ could keep AI agents in check” share only game and rules, which other stories use too"],
        ],
      },
      {
        kind: "points",
        title: "Only the news",
        points: [
          ["No tutorials or lists", "Explainers, “7 free books to…” and event promotions are left out."],
          ["A quiet page to read on", "When a feed carries the full post, it opens in a reader view with nothing around it."],
          ["New since last time", "Stories that arrived since your last visit are marked. Only the time is stored, in your browser."],
        ],
      },
      {
        kind: "pairs",
        title: "How it is put together",
        pairs: [
          ["Next.js", "The pages, the site’s own RSS feed and a sharing picture for each topic"],
          ["58 public feeds", "No API keys at all. A slow feed never holds up the others"],
          ["Plain functions", "Cleaning, sorting and grouping are tested on two saved copies of the real news"],
        ],
      },
    ],
  },

  tidytext: {
    intro:
      "Fixes broken line breaks from PDFs, extra spaces, duplicate lines, hidden characters and letter case. The clean version updates as you type, and your text never leaves your browser.",
    facts: [
      mine,
      ["Tools", "19, on one page"],
      ["Built with", "Django, JavaScript, Transformers.js"],
      ["Checked by", "Python, JavaScript and browser tests"],
    ],
    hero: { src: tidytextHome, alt: "TidyText joining the broken lines of a text copied from a PDF" },
    phone: { src: tidytextPhone, alt: "TidyText on a phone in dark mode" },
    sections: [
      {
        kind: "pairs",
        title: "What it cleans up",
        pairs: [
          ["Text from a PDF", "Joins the broken lines, keeps the paragraphs, and mends words split by a hyphen"],
          ["A messy list", "Removes repeats and empty lines, and sorts it from A to Z"],
          ["Hidden characters", "Takes out the invisible ones that break code and passwords. Urdu, Persian and Hindi words stay whole"],
          ["Caps lock", "Turns it into sentence case, lowercase or title case"],
          ["Copied web pages", "Removes the HTML and keeps the text"],
        ],
      },
      {
        kind: "show",
        title: "Rewording that stays on your device",
        text: "About 100 rewrites, each checked by hand, turn “is able to” into “can”. For more, an optional AI model downloads once you ask for it and runs in your own browser.",
        picture: { src: tidytextWords, alt: "TidyText turning two wordy sentences into shorter ones" },
      },
      {
        kind: "points",
        title: "The same result, twice",
        points: [
          ["Works without JavaScript", "If scripts are off, the server does the same cleaning in Python."],
          ["Two versions, one answer", "The tests clean 5,000 random texts in Python and in JavaScript, and compare every result."],
          ["Nothing is kept", "No database, no accounts and no cookies. Logs never include the text."],
        ],
      },
      {
        kind: "pairs",
        title: "How it is put together",
        pairs: [
          ["Django", "The pages, and the Python version of every tool"],
          ["Plain JavaScript", "The same tools in the browser, with no framework"],
          ["Transformers.js", "Runs the optional AI model in the background, so the page stays quick"],
          ["Docker", "An image is built and tried out on every change"],
        ],
      },
    ],
  },

  playpace: {
    intro:
      "Paste a playlist, video or channel link. Playpace adds up every video, shows the time at any speed, and splits it into days that fit your schedule.",
    facts: [
      mine,
      ["Languages", "12, including Urdu and Arabic"],
      ["Handles", "Playlists of up to 5,000 videos"],
      ["Built with", "Next.js, YouTube API"],
    ],
    hero: { src: playpaceHome, alt: "An example course in Playpace: 33 videos, 13 hours, 36 minutes and 37 seconds" },
    phone: { src: playpacePhone, alt: "The same course in Playpace on a phone" },
    sections: [
      {
        kind: "show",
        title: "A result worth sharing",
        text: "A shared link opens the same result, and its preview picture shows the real numbers. The plan can also go to your calendar, and the full list to a spreadsheet.",
        picture: { src: playpaceShare, alt: "Playpace’s preview picture for an example course: 13h 37m, or 9h 04m at 1.5×" },
      },
      {
        kind: "points",
        title: "More than a total",
        points: [
          ["Honest about gaps", "Private, deleted and live videos are listed, and left out of the total."],
          ["Plan by day or by deadline", "Pick minutes a day, or a finish date, and it works out the rest."],
          ["Keeps your place", "Tick videos as you watch. The time left updates, and the ticks stay in your browser."],
          ["Several lists at once", "Paste up to ten links and get one total."],
          ["Right to left", "In Urdu and Arabic the whole layout turns around, each with its own font."],
          ["Long lists stay lively", "A list of 5,000 videos takes about 20 seconds the first time, and shows its progress."],
        ],
      },
      {
        kind: "pairs",
        title: "How it is put together",
        pairs: [
          ["YouTube Data API", "Reads the list on the server, so the key never reaches the browser"],
          ["Vercel’s cache", "Keeps a finished list for two hours. Two people asking at once share one lookup"],
          ["The browser", "Works out speeds, plans and exports, with no further requests"],
          ["Tests", "They never touch the real YouTube, and check that all 12 translations are complete"],
        ],
      },
    ],
  },

  plainplay: {
    intro:
      "Search for a video, watch it, and leave. Plainplay keeps the library and takes away the home feed, the recommendations, the comments and the Shorts.",
    facts: [
      mine,
      ["Accounts and ads", "None"],
      ["Built with", "Next.js, YouTube API"],
      ["Checked by", "Unit and browser tests, on every change"],
    ],
    hero: { src: plainplayWatch, alt: "A course in Plainplay: the video, and only the videos of that playlist beside it" },
    phone: { src: plainplayPhone, alt: "Search results in Plainplay on a phone, in the night theme" },
    sections: [
      {
        kind: "show",
        title: "Pause, and nothing pulls you in",
        text: "YouTube’s player shows more videos when you pause and when a video ends. Plainplay covers both, so the only choices are to carry on or to stop.",
        picture: { src: plainplayPaused, alt: "A paused video in Plainplay with a plain play button and no suggestions" },
      },
      {
        kind: "points",
        title: "Made for learning",
        points: [
          ["Playlists as courses", "A playlist shows only its own videos, with its total length and how many you have watched."],
          ["Picks up where you stopped", "Your place in each video is saved in your browser. One button forgets it all."],
          ["Any YouTube link works", "Videos, Shorts, live streams and playlists open right away, at the right second."],
          ["Choose by title", "Thumbnails can be turned off, so you pick a video by what it says."],
          ["A theme for late nights", "True black with warm text, next to light and dark."],
          ["Clear about its limits", "Channel pages are left out on purpose. Browsing a channel is where the rabbit hole starts."],
        ],
      },
      {
        kind: "pairs",
        title: "How it is put together",
        pairs: [
          ["YouTube Data API", "Search and details, called only from the server"],
          ["A shared cache", "YouTube allows 100 searches a day for the whole site by default, so results are kept for about an hour"],
          ["YouTube’s player", "In its privacy mode, inside Plainplay’s own covers"],
          ["A fallback", "If the search limit is used up, a video still plays when you paste its link"],
        ],
      },
    ],
  },
};
