import { ArchiveFooter } from "@/components/layout/Footer";
import { PageShell } from "@/components/layout/PageShell";
import { HeroStage } from "@/components/onair/HeroStage";
import { Opening } from "@/components/onair/Opening";
import { Reel } from "@/components/onair/Reel";
import { Roles } from "@/components/onair/Roles";
import { StackBoard } from "@/components/onair/StackBoard";
import { Statement } from "@/components/onair/Statement";
import { Takes } from "@/components/onair/Takes";
import { Contact } from "@/components/sections/Contact";
import { hasContact } from "@/data/contact";

/** The homepage as one broadcast: the opening, the two worlds, the takes, the reel, the wrap. */
export default function HomePage() {
  return (
    <PageShell footer={<ArchiveFooter />}>
      <Opening />
      <HeroStage />
      <Takes />
      <StackBoard />
      <Roles />
      <Reel />
      <Statement />
      {hasContact && <Contact />}
    </PageShell>
  );
}
