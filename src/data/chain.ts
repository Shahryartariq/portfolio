import { clients } from "./clients";
import { projects, publicCode } from "./projects";

/**
 * The career chain, oldest first. Each entry becomes a block that is mined
 * (proof of work, see src/lib/chain.ts) when the site is built, so every
 * hash on the Experience page is real and can be checked there.
 *
 * To add a role: append an entry. Never edit an old entry without expecting
 * every later hash to change — that is the point.
 */
export type Tx = {
  title: string;
  detail?: string;
  stack?: string[];
  /** Public link, only when the work is public. */
  href?: string;
};

export type BlockData = {
  id: string;
  kind: "job" | "study" | "freelance" | "build";
  title: string;
  org: string;
  start: string; // YYYY-MM
  end: string | null; // YYYY-MM, null = present
  place: string;
  summary: string;
  txs: Tx[];
  /** Kept off the site until the details are confirmed. */
  pending?: boolean;
};

export const chainData: BlockData[] = [
  {
    id: "sargodha",
    kind: "study",
    title: "BS in Software Engineering",
    org: "University of Sargodha",
    start: "2018-09",
    end: "2022-06",
    place: "Sargodha",
    summary: "Where it started. Graduated with a silver medal.",
    txs: [
      { title: "Final project: public and private e-voting on a blockchain" },
    ],
  },
  {
    id: "freelance",
    kind: "freelance",
    title: "Freelance web developer",
    org: "Fiverr and Upwork",
    start: "2020-04",
    end: null,
    place: "remote",
    summary:
      "More than 100 client projects, start to finish. Level 2 Seller on Fiverr and Rising Talent on Upwork.",
    txs: [],
  },
  {
    id: "fast",
    kind: "study",
    title: "MS in Cyber Security",
    org: "FAST NUCES",
    start: "2022-07",
    end: "2024-08",
    place: "Islamabad",
    summary: "Graduated with a gold medal.",
    txs: [
      {
        title: "Thesis: smart contract for secure federated learning",
      },
      { title: "Director Projects, FAST Blockchain Society" },
      { title: "Member, FAST Cyber Security Society" },
    ],
  },
  {
    id: "ameeqcode",
    kind: "job",
    title: "Full Stack Developer",
    org: "AmeeqCode",
    start: "2023-06",
    end: "2025-02",
    place: "Islamabad",
    summary: "Client software for legal, trade-finance and healthcare teams.",
    txs: clients.map((c) => ({ title: c.name, detail: c.text, stack: c.stack, ...(c.href ? { href: c.href } : {}) })),
  },
  {
    id: "plutus",
    kind: "job",
    title: "Blockchain Developer",
    org: "Plutus",
    start: "2024-12",
    end: "2025-04",
    place: "Lahore, remote",
    summary: "React frontends for Substrate-based networks.",
    txs: [
      {
        title: "Web app for a Substrate blockchain",
        detail:
          "Built the React screens, connected them to the chain\u2019s Rust modules, and had them talk to its nodes over gRPC.",
        stack: ["React", "Rust", "Substrate", "gRPC"],
      },
    ],
  },
  {
    id: "devsinc",
    kind: "job",
    title: "Software Engineer I",
    org: "Devsinc",
    start: "2025-02",
    end: "2025-09",
    place: "Islamabad",
    summary: "Bitcoin products, and the monorepo behind them.",
    txs: [
      {
        title: "Bitcoin NFT inscription platform",
        detail:
          "Led the full-stack work: sign-in, connecting several wallets, secure APIs and automated releases.",
        stack: ["Next.js", "Node.js", "NextAuth", "Firebase", "Supabase", "GitHub Actions"],
      },
      {
        title: "Bitcoin collectibles and rewards marketplace",
        detail:
          "Fixed critical backend and integration bugs, wrote the hooks that connect wallets, and added backend tests for the API.",
        stack: ["React"],
      },
      {
        title: "One codebase for several teams",
        detail: "Set up the monorepo so that each team could ship its part of the product on its own.",
        stack: ["Next.js multi-zones", "Turborepo"],
      },
    ],
  },
  {
    id: "builds",
    kind: "build",
    title: `${projects.length} products, shipped`,
    org: "Own work",
    start: "2025-11",
    end: "2026-11",
    place: "github.com/Shahryartariq",
    summary: `Each one live, and ${publicCode.length} of them public on GitHub.`,
    txs: [],
  },
  {
    id: "visiontech",
    kind: "job",
    title: "Full Stack Developer",
    org: "VisionTech",
    start: "2026-02",
    end: null,
    place: "Islamabad",
    summary: "Building and shipping full-stack web products.",
    txs: [],
  },
];
