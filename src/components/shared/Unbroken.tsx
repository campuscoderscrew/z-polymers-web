import { Fragment } from 'react';

/** Text in which Z-Polymers and Z-CAD never split at their hyphen. */
export default function Unbroken({ children }: { children: string }) {
  return children.split(/(Z-Polymers|Z-CAD)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}
