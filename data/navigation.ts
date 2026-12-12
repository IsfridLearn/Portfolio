import { hasContact } from "@/data/contact";
import type { NavSection } from "@/types";

// The homepage sections, in page order. The case-study header and its menu list these.
export const navSections: NavSection[] = [
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "stack", label: "Stack" },
  ...(hasContact ? [{ id: "contact", label: "Contact" }] : []),
];
