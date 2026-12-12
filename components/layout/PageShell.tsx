import type { ReactNode } from "react";
import { Header } from "@/components/layout/Header";
import { RevealObserver } from "@/components/ui/RevealObserver";

type PageShellProps = {
  children: ReactNode;
  footer: ReactNode;
  mainClassName?: string;
  activeSection?: string;
  navBase?: string;
};

/** The frame shared by /work, case studies and 404: skip link, header, main content and footer. */
export function PageShell({ children, footer, mainClassName, activeSection, navBase }: PageShellProps) {
  return (
    <div className="site">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header active={activeSection} base={navBase} />
      <RevealObserver />
      <main id="main" className={mainClassName}>
        {children}
      </main>
      {footer}
    </div>
  );
}
