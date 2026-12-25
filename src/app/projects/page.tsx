import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { Projects } from "@/components/Projects";
import { projects } from "@/data/projects";
import { page, pageMetadata } from "@/lib/page-metadata";
import { projectData } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata(page("/projects"));

export default function ProjectsPage() {
  return (
    <main id="main" className="page">
      <JsonLd
        graph={[
          {
            "@type": "ItemList",
            name: "Live projects",
            itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, item: projectData(p) })),
          },
        ]}
      />
      <Projects />
    </main>
  );
}
