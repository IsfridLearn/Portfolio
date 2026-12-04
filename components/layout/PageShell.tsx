import type { ReactNode } from "react";
import { CursorLabel } from "@/components/layout/CursorLabel";
import { Header } from "@/components/layout/Header";
import { Motion } from "@/components/layout/Motion";
import { SmoothScroll } from "@/components/layout/SmoothScroll";

type PageShellProps = {
  children: ReactNode;
  footer: ReactNode;
  mainClassName?: string;
  activeSection?: string;
  navBase?: string;
};

/** The frame shared by every page: skip link, header, main content and footer. */
export function PageShell({ children, footer, mainClassName, activeSection, navBase }: PageShellProps) {
  return (
    <div className="site">
      <Motion />
      <a className="skip" href="#main">
        Skip to content
      </a>
      <SmoothScroll />
      <Header active={activeSection} base={navBase} />
      <main id="main" className={mainClassName}>
        {children}
      </main>
      {footer}
      <CursorLabel />
    </div>
  );
}
