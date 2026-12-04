import { hasContact } from "@/data/contact";
import type { NavSection } from "@/types";

// The homepage sections, in page order. The header and the menu list these.
export const navSections: NavSection[] = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  // Beyond the screen is off the page for now: { id: "beyond", label: "Beyond the screen" },
  ...(hasContact ? [{ id: "contact", label: "Contact" }] : []),
];
