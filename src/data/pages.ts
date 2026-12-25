import { projects } from "./projects";

export type Page = {
  path: string;
  /** What the menu calls it. */
  label: string;
  /** The page's own title in search results and browser tabs. */
  title: string;
  /** Under 160 characters, for search results and link previews. */
  description: string;
  /** Other words someone may type in "Jump to". */
  keywords?: string;
};

/** Every page apart from the home page and the project pages, in the order the menu shows them. */
export const pages = [
  {
    path: "/projects",
    label: "Projects",
    title: "Projects",
    description: `${projects.length} products designed, built and deployed by Muhammad Shehryar Tariq. Each one is live, with a page on what it does and how it is built.`,
    keywords: "products apps work",
  },
  {
    path: "/open-source",
    label: "Open source",
    title: "Open source",
    description: "Pull requests by Muhammad Shehryar Tariq merged into Material UI, Ant Design and other open source projects, and a year on GitHub in 3D.",
    keywords: "contributions pull requests",
  },
  {
    path: "/experience",
    label: "Experience",
    title: "Experience",
    description: "Where Muhammad Shehryar Tariq has worked and studied: full-stack and blockchain jobs, client work, and gold and silver medals in computing.",
    keywords: "jobs work history education medals",
  },
  {
    path: "/about",
    label: "About",
    title: "About",
    description: "Muhammad Shehryar Tariq is a full-stack engineer in Islamabad with an MS in Cyber Security. Areas of work, tools, education and certificates.",
    keywords: "story stack skills certifications education",
  },
  {
    path: "/contact",
    label: "Contact",
    title: "Contact",
    description: "How to reach Muhammad Shehryar Tariq: email, GitHub, LinkedIn, X, or a message sent from this page.",
    keywords: "email message hire",
  },
] as const satisfies readonly Page[];

/** The address of a project's own page. */
export const projectPath = (slug: string) => `/projects/${slug}`;

/**
 * Where each section of the old single page went. A `#part` never reaches the server,
 * so the script in the layout uses this list to send old links to the right page.
 */
export const oldSections: Record<string, string> = {
  fullstack: "/about#fullstack",
  ai: "/about#ai",
  blockchain: "/about#blockchain",
  security: "/about#security",
  projects: "/projects",
  skyline: "/open-source#skyline",
  experience: "/experience",
  clients: "/experience#clients",
  opensource: "/open-source",
  about: "/about",
  contact: "/contact",
};
