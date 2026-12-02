import type { ReactNode } from "react";

type Props = { label: string; title: string; id?: string; children?: ReactNode };

export function SectionHead({ label, title, id, children }: Props) {
  return (
    <div className="sec-head">
      <p className="label">{label}</p>
      <h2 id={id}>{title}</h2>
      {children ? <p>{children}</p> : null}
    </div>
  );
}
