import { HeroStage } from "@/components/hp/HeroStage";
import { contact } from "@/data/contact";

const links = contact.links.filter((link) => link.href.trim() !== "");

/**
 * Full-bleed 4-stage interactive Three.js Hero stage:
 * Components -> Assembly -> Exploded Architecture -> Awakened Sentinel,
 * flowing seamlessly into Selected Work.
 */
export function Hero() {
  return <HeroStage email={contact.email.trim()} resume={contact.resume.trim()} links={links} />;
}
