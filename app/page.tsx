import { ArchiveFooter } from "@/components/layout/Footer";
import { PageShell } from "@/components/layout/PageShell";
import { Darkroom } from "@/components/onair/Darkroom";
import { EditBay } from "@/components/onair/EditBay";
import { HeroShards } from "@/components/onair/HeroShards";
import { Opening } from "@/components/onair/Opening";
import { Roles } from "@/components/onair/Roles";
import { StackBoard } from "@/components/onair/StackBoard";
import { Statement } from "@/components/onair/Statement";
import { Contact } from "@/components/sections/Contact";
import { hasContact } from "@/data/contact";

/** The homepage as one broadcast: the opening, the shattered portrait, the edit bay, the darkroom, the wrap. */
export default function HomePage() {
  return (
    <PageShell footer={<ArchiveFooter />}>
      <Opening />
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
