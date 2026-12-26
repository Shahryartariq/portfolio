import type { StaticImageData } from "next/image";
import actixDark from "@/logos/actix-dark.svg";
import actixLight from "@/logos/actix-light.svg";
import bashDark from "@/logos/bash-dark.svg";
import bashLight from "@/logos/bash-light.svg";
import betterAuthDark from "@/logos/better-auth-dark.svg";
import betterAuthLight from "@/logos/better-auth-light.svg";
import bitcoin from "@/logos/bitcoin.svg";
import cpp from "@/logos/cpp.svg";
import django from "@/logos/django.svg";
import drizzleDark from "@/logos/drizzle-dark.svg";
import drizzleLight from "@/logos/drizzle-light.svg";
import ethersDark from "@/logos/ethers-dark.svg";
import ethersLight from "@/logos/ethers-light.svg";
import firebase from "@/logos/firebase.svg";
import javascript from "@/logos/javascript.svg";
import jenkins from "@/logos/jenkins.svg";
import mongodbDark from "@/logos/mongodb-dark.svg";
import mongodbLight from "@/logos/mongodb-light.svg";
import nextjsDark from "@/logos/nextjs-dark.svg";
import nextjsLight from "@/logos/nextjs-light.svg";
import nodejs from "@/logos/nodejs.svg";
import podman from "@/logos/podman.svg";
import prisma from "@/logos/prisma.svg";
import python from "@/logos/python.svg";
import reactDark from "@/logos/react-dark.svg";
import reactLight from "@/logos/react-light.svg";
import rustDark from "@/logos/rust-dark.svg";
import rustLight from "@/logos/rust-light.svg";
import shadcnDark from "@/logos/shadcn-dark.svg";
import shadcnLight from "@/logos/shadcn-light.svg";
import solidityDark from "@/logos/solidity-dark.svg";
import solidityLight from "@/logos/solidity-light.svg";
import substrateDark from "@/logos/substrate-dark.svg";
import substrateLight from "@/logos/substrate-light.svg";
import supabase from "@/logos/supabase.svg";
import typescript from "@/logos/typescript.svg";
import vercelDark from "@/logos/vercel-dark.svg";
import vercelLight from "@/logos/vercel-light.svg";
import vue from "@/logos/vue.svg";

/** `dark` is the logo for the dark theme, `light` the one for the light theme, where they differ. */
export type Logo = { dark: StaticImageData; light?: StaticImageData; href: string };

/**
 * The logos on the About page, by the name used in `about.stack`. Each one links to its
 * project, as several of the owners ask. A tool that is not here is shown by name only: it
 * has no logo of its own (REST), its logo is just its name (gRPC), or its owner asks for
 * written permission first (Tailwind CSS, PostgreSQL, Docker, GitHub Actions, DigitalOcean).
 */
export const logos: Record<string, Logo> = {
  TypeScript: { dark: typescript, href: "https://www.typescriptlang.org" },
  JavaScript: { dark: javascript, href: "https://developer.mozilla.org/docs/Web/JavaScript" },
  Rust: { dark: rustDark, light: rustLight, href: "https://www.rust-lang.org" },
  Python: { dark: python, href: "https://www.python.org" },
  "C++": { dark: cpp, href: "https://isocpp.org" },
  Bash: { dark: bashDark, light: bashLight, href: "https://www.gnu.org/software/bash/" },
  React: { dark: reactDark, light: reactLight, href: "https://react.dev" },
  "Next.js": { dark: nextjsDark, light: nextjsLight, href: "https://nextjs.org" },
  Vue: { dark: vue, href: "https://vuejs.org" },
  "shadcn/ui": { dark: shadcnDark, light: shadcnLight, href: "https://ui.shadcn.com" },
  "Node.js": { dark: nodejs, href: "https://nodejs.org" },
  "Actix Web": { dark: actixDark, light: actixLight, href: "https://actix.rs" },
  Django: { dark: django, href: "https://www.djangoproject.com" },
  "Better Auth": { dark: betterAuthDark, light: betterAuthLight, href: "https://better-auth.com" },
  MongoDB: { dark: mongodbDark, light: mongodbLight, href: "https://www.mongodb.com" },
  Drizzle: { dark: drizzleDark, light: drizzleLight, href: "https://orm.drizzle.team" },
  Prisma: { dark: prisma, href: "https://www.prisma.io" },
  Supabase: { dark: supabase, href: "https://supabase.com" },
  Firebase: { dark: firebase, href: "https://firebase.google.com" },
  Bitcoin: { dark: bitcoin, href: "https://bitcoin.org" },
  Substrate: { dark: substrateDark, light: substrateLight, href: "https://github.com/paritytech/polkadot-sdk" },
  Solidity: { dark: solidityDark, light: solidityLight, href: "https://soliditylang.org" },
  "ethers.js": { dark: ethersDark, light: ethersLight, href: "https://docs.ethers.org" },
  Podman: { dark: podman, href: "https://podman.io" },
  Jenkins: { dark: jenkins, href: "https://www.jenkins.io" },
  Vercel: { dark: vercelDark, light: vercelLight, href: "https://vercel.com" },
};
