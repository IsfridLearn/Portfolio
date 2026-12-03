import type { ReactNode } from "react";
import { Hud } from "@/components/onair/Hud";
import { SmoothScroll } from "@/components/layout/SmoothScroll";

type PageShellProps = {
  children: ReactNode;
  footer: ReactNode;
  mainClassName?: string;
  activeSection?: string;
  navBase?: string;
  /** A full-screen opening shown before the page, kept outside <main> so the page can blur behind it. */
  intro?: ReactNode;
};

/** The frame shared by every page: skip link, navigation, main content and footer. */
export function PageShell({ children, footer, mainClassName, activeSection, navBase, intro }: PageShellProps) {
  return (
    <div className="site">
      {intro}
      <a className="skip" href="#main">
        Skip to content
      </a>
      <SmoothScroll />
      <Hud active={activeSection} base={navBase} />
      <main id="main" className={mainClassName}>
        {children}
      </main>
      {footer}
    </div>
  );
}
