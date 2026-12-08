import type { ReactNode } from "react";
import { PageShell } from "@/components/PageShell";
import "./legal.css";

/** Policy pages (/privacy, /terms, /refunds): the shared slim header and footer. */
export default function LegalLayout({ children }: { children: ReactNode }) {
  return <PageShell>{children}</PageShell>;
}
