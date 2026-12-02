import type { ReactNode } from "react";

type Props = {
  href: string;
  className?: string;
  children: ReactNode;
  /** Extra words for screen readers, read before "(opens in a new tab)". */
  srHint?: string;
};

/** A link that opens in a new tab and says so to screen readers. */
export function ExternalLink({ href, className, children, srHint }: Props) {
  return (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only">
        {srHint ? ` ${srHint}` : ""} (opens in a new tab)
      </span>
    </a>
  );
}
