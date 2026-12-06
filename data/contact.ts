import type { ContactDetails } from "@/types";

export const contact: ContactDetails = {
  lead: "A developer role, a web or Android project, or a brand or modeling inquiry: write to me.",
  email: "andreisanchez077@gmail.com",
  resume: "/andrei-sanchez-resume.pdf",
  links: [
    { label: "GitHub", handle: "IsfridLearn", href: "https://github.com/IsfridLearn" },
    {
      label: "LinkedIn",
      handle: "Andrei Sanchez",
      href: "https://www.linkedin.com/in/andrei-sanchez-96207b398/",
    },
  ],
};

export const hasContact =
  contact.email.trim() !== "" || contact.links.some((l) => l.href.trim() !== "");
