import { ArchiveFooter } from "@/components/layout/Footer";
import { PageShell } from "@/components/layout/PageShell";
import { AceIntro } from "@/components/onair/AceIntro";
import { Darkroom } from "@/components/onair/Darkroom";
import { EditBay } from "@/components/onair/EditBay";
import { HeroShards } from "@/components/onair/HeroShards";
import { Roles } from "@/components/onair/Roles";
import { StackBoard } from "@/components/onair/StackBoard";
import { Statement } from "@/components/onair/Statement";
import { Contact } from "@/components/sections/Contact";
import { hasContact } from "@/data/contact";

/** The homepage: the Ace opening, the shattered portrait, the work, the stack, experience, photographs, about and contact. */
export default function HomePage() {
  return (
    <PageShell footer={<ArchiveFooter />} intro={<AceIntro />}>
      <HeroShards />
      <EditBay />
      <StackBoard />
      <Roles />
      <Darkroom />
      <Statement />
      {hasContact && <Contact />}
    </PageShell>
  );
}
