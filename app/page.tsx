import { About } from "@/components/home/About";
import { Contact } from "@/components/home/Contact";
import { Stage } from "@/components/home/Stage";
import { Transitions } from "@/components/home/Transitions";
import { Work } from "@/components/home/Work";
import { ArchiveFooter } from "@/components/layout/Footer";
import { PageShell } from "@/components/layout/PageShell";
import { hasContact } from "@/data/contact";

/**
 * The homepage: the portrait and three machines on black, the work on a laptop, about,
 * and the close on a live line. Beyond the screen (components/home/Beyond.tsx) is off
 * the page for now; add it back after About to show it again.
 */
export default function HomePage() {
  return (
    <PageShell footer={<ArchiveFooter />}>
      <Stage />
      <Work />
      <About />
      {hasContact && <Contact />}
      <Transitions />
    </PageShell>
  );
}
