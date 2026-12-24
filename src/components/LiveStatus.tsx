"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { checkedLabel, countUp, isStale, type Statuses } from "@/lib/status-shared";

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

export function StatusBadge({ slug }: { slug: string }) {
  const status = useContext(StatusContext)[slug];
  if (!status) return null;
  return (
    <span className="status" data-testid={`status-${slug}`}>
      <span className="dot" data-state={status.state} aria-hidden="true" />
      {status.state === "down"
        ? "Not responding"
        : `${status.state === "slow" ? "Slow" : "Up"}, ${status.ms} ms`}
    </span>
  );
}

/** "13 of 13 up. Last checked …" above the project list. */
export function StatusSummary() {
  const statuses = useContext(StatusContext);
  const { up, total } = countUp(statuses);
  const checkedAt = Object.values(statuses)[0]?.checkedAt;
  if (!checkedAt) return null;
  return (
    <p className="status-line">
      <span className="status">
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
