import type { StaticImageData } from "next/image";
import icsi from "@/screens/clients/icsi.webp";
import shariyah from "@/screens/clients/shariyah.webp";

export type Client = {
  slug: string;
  name: string;
  stack: string[];
  text: string;
  /** Public site, if there is one. Internal tools have none. */
  href?: string;
  /** A picture of the public site, never of an internal system. */
  picture?: { src: StaticImageData; alt: string };
  /** Said beside the picture when the public site isn't what I built. */
  note?: string;
  /** What an internal tool produces, listed where the others have a picture. */
  output?: { label: string; items: string[] };
};

/** Work done at AmeeqCode. It is shown inside that job, and sealed with it (src/data/chain.ts). */
export const clients: Client[] = [
  {
    slug: "srb",
    name: "Shariyah Review Bureau",
    stack: ["Vue", "Rust (Actix)", "Microsoft Graph", "MongoDB", "Jenkins", "Docker"],
    text: "A secure system for their legal workflows: it generates the documents, collects digital signatures, and controls who can see what, with personal data protected.",
    href: "https://shariyah.net/",
    picture: {
      src: shariyah,
      alt: "The public website of Shariyah Review Bureau, with the headline 20 years of global Sharia assurance",
    },
    note: "The picture is the bureau\u2019s public website. The system I built is internal.",
  },
  {
    slug: "lc",
    name: "LC Management",
    stack: ["Rust (Actix)", "PostgreSQL", "HTML and CSS"],
    text: "Letters of credit for a trade-finance team: issuing bank, currency and terms in one place. It is an internal tool, so there is no public page to show.",
    output: {
      label: "Trade documents it prints as PDFs",
      items: ["Airway bills", "Bills of lading", "Beneficiary certificates"],
    },
  },
  {
    slug: "icsi",
    name: "ICSI",
    stack: ["WordPress", "Elementor"],
    text: "Website for a fertility clinic in Islamabad and Multan: a page for each treatment, success rates and appointment requests.",
    href: "https://icsi.com.pk/",
    picture: { src: icsi, alt: "The treatment and care page of the ICSI clinic\u2019s website" },
  },
];
