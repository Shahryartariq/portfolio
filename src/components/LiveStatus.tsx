"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { checkedLabel, countUp, isStale, type Statuses } from "@/lib/status-shared";
import { Words } from "./Showcase";

const StatusContext = createContext<Statuses>({});

/**
 * Starts with the checks saved in the page. The page itself can be hours old when
 * nobody has visited for a while, so old checks are replaced with a new round, on
 * arrival and when the visitor comes back to the tab.
 */
export function StatusProvider({ initial, children }: { initial: Statuses; children: ReactNode }) {
  const [statuses, setStatuses] = useState(initial);

  useEffect(() => {
    const abort = new AbortController();
    let current = initial;
    let busy = false;
    const refresh = async () => {
      if (busy || document.hidden || !isStale(current, Date.now())) return;
      busy = true;
      try {
        const res = await fetch("/api/status", { signal: abort.signal });
        if (res.ok) {
          current = (await res.json()) as Statuses;
          setStatuses(current);
        }
      } catch {
        // Offline or blocked: keep the saved checks. They carry their own date.
      } finally {
        busy = false;
      }
    };
    void refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      abort.abort();
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [initial]);

  return <StatusContext.Provider value={statuses}>{children}</StatusContext.Provider>;
}

/** Only says something when a project isn't answering. The rest of the time its picture and link are enough. */
export function DownNote({ slug }: { slug: string }) {
  if (useContext(StatusContext)[slug]?.state !== "down") return null;
  return (
    <span className="status" data-testid={`down-${slug}`}>
      <span className="dot" data-state="down" aria-hidden="true" />
      Not responding
    </span>
  );
}

/** The headline of the projects section. It never says that every project is live when one isn't. */
export function ProjectsTitle({ total }: { total: number }) {
  const { up } = countUp(useContext(StatusContext));
  const shipped = `I shipped ${total} products.`;
  return (
    <h2 className="show-title" id="projects-title" data-watch>
      <Words text={shipped} />{" "}
      <Words text={up === total ? "Every one is live." : `${up} are live right now.`} from={shipped.split(" ").length} />
    </h2>
  );
}

/** "14 of 14 up. Last checked …" beside the introduction. */
export function StatusSummary() {
  const statuses = useContext(StatusContext);
  const { up, total } = countUp(statuses);
  const checkedAt = Object.values(statuses)[0]?.checkedAt;
  if (!checkedAt) return null;
  return (
    <p className="status-line">
      <span className="status-pill" data-all={up === total}>
        <span className="dot" data-state={up === total ? "up" : "slow"} aria-hidden="true" />
        {up} of {total} up
      </span>
      <span>Last checked {checkedLabel(checkedAt)}</span>
    </p>
  );
}

/** The sentence in the hero. */
export function StatusSentence() {
  const { up, total } = countUp(useContext(StatusContext));
  return up === total
    ? `All ${total} of my projects are live right now.`
    : `${up} of my ${total} projects are live right now.`;
}
