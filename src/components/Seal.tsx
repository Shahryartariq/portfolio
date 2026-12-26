"use client";

import { useState } from "react";
import type { Block } from "@/lib/chain-core";
import { Hash } from "./Hash";
import { verifyInBrowser } from "./verify";

type Result = { state: "ok" | "bad"; text: string };

/** The check that nobody rewrote the history. Kept small, at the end of the page. */
export function Seal({ blocks }: { blocks: Block[] }) {
  const [result, setResult] = useState<Result | null>(null);

  const verify = async () => {
    try {
      const broken = await verifyInBrowser(blocks);
      setResult(
        broken === -1
          ? { state: "ok", text: `All ${blocks.length} entries match.` }
          : { state: "bad", text: `${blocks[broken].org} doesn\u2019t match its hash.` },
      );
    } catch {
      setResult({ state: "bad", text: "This browser couldn\u2019t run the check." });
    }
  };

  return (
    <div className="seal">
      <div className="seal-row">
        <p>Each entry here is sealed with the one before it, so a changed date would show.</p>
        <button type="button" className="show-go js-only" onClick={verify}>
          Check it in your browser
        </button>
        <p className="verify-result" role="status" data-state={result?.state}>
          {result?.text}
        </p>
      </div>
      <details>
        <summary>Show the SHA-256 hashes</summary>
        <ol>
          {blocks.map((b) => (
            <li key={b.hash}>
              <span>{b.org}</span>
              <Hash value={b.hash} />
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
}
