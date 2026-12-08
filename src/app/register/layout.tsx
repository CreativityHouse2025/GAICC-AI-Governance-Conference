import { PageShell } from "@/components/PageShell";
import "./register.css";

/** Registration pages: the shared slim header and footer. */
export default function RegisterLayout({ children }: LayoutProps<"/register">) {
  return <PageShell>{children}</PageShell>;
}
