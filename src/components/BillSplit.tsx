"use client";

import { useState, type CSSProperties } from "react";

/** The example bill on Barabar's own calculator page, in rupees, with 15% tax and service in it. */
export const bill = {
  total: 4485,
  people: ["Ali", "Sara", "Omar"],
  equally: [1495, 1495, 1495],
  byItem: [1265, 1265, 1955],
};

const most = Math.max(...bill.byItem);
const rupees = (n: number) => `Rs ${n.toLocaleString("en-US")}`;

/** The same bill split two ways, to show what Barabar changes for the people at the table. */
export function BillSplit() {
  const [byItem, setByItem] = useState(true);
  const shares = byItem ? bill.byItem : bill.equally;
  return (
    <>
      <div className="split-seg js-only" role="group" aria-label="How to split the bill">
        {[false, true].map((on) => (
          <button key={String(on)} type="button" aria-pressed={byItem === on} onClick={() => setByItem(on)}>
            {on ? "By who had what" : "Equally"}
          </button>
        ))}
      </div>
      <ul className="split-bars" aria-live="polite">
        {bill.people.map((name, i) => (
          <li key={name}>
            <span>{name}</span>
            <i style={{ "--w": `${(shares[i] / most) * 100}%` } as CSSProperties} />
            <b>{rupees(shares[i])}</b>
          </li>
        ))}
      </ul>
      <p className="split-note">
        A bill of {rupees(bill.total)} with 15% tax and service. Shares are whole rupees and always add up to the bill.
      </p>
    </>
  );
}
