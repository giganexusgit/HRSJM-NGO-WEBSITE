import { UI_LABELS } from "./labels";

export interface FooterLink {
  label: string;
  href: string;
  placeholder?: boolean;
}

export interface SocialLink extends FooterLink {
  icon: "facebook" | "x" | "instagram" | "youtube" | "linkedin";
}

export interface ContactItem {
  label: string;
  value: string;
  href?: string;
  icon: "location" | "phone" | "email";
}

export const quickLinks: FooterLink[] = [
  { label: UI_LABELS.navigation.home, href: "/" },
  { label: UI_LABELS.navigation.about, href: "/about" },
  { label: "Aims & Objectives", href: "/aims-and-objectives" },
  { label: UI_LABELS.navigation.rights, href: "/rights" },
  { label: "Petitions", href: "/petitions" },
  { label: UI_LABELS.navigation.whatHrsjmDoes, href: "/what-hrsjm-does" },
  { label: UI_LABELS.navigation.membership, href: "/membership" },
  { label: UI_LABELS.navigation.donations, href: "/donation" },
  { label: UI_LABELS.navigation.complaints, href: "/complaint" },
  { label: UI_LABELS.navigation.events, href: "/events" },
  { label: UI_LABELS.navigation.newsBlog, href: "/blog" },
  { label: UI_LABELS.navigation.contact, href: "/contact" },
];

export const usefulLinks: FooterLink[] = [
  { label: "Join Us", href: "/membership" },
  { label: "Membership Benefits", href: "/benefits" },
  { label: "Membership Categories", href: "/membership/categories" },
  { label: "Apply for Membership", href: "/membership/apply" },
  { label: "How to become a district / state president", href: "/how-to-become-a-district-and-state-president" },
  // { label: "Whistleblower Desk", href: "/whistleblower-desk" },
  { label: "Renew Membership", href: "/membership/renew" },
  // { label: "Member Login", href: "/membership/login" },
  { label: "Our Constitution", href: "/constitution" },
  { label: "FAQs", href: "/faqs" },
  { label: "Help Centre", href: "/help" },
];

export const socialLinks: SocialLink[] = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/HumanRightsSocialJusticeMissionNgo",
    icon: "facebook",
  },
  {
    label: "X",
    href: "https://x.com/hrsjm_president",
    icon: "x",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/humanrights_hrsjm/",
    icon: "instagram",
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/@humanrightssocialjustice",
    icon: "youtube",
  },
];

// TODO: phone and email are dummy placeholders - replace with real contact details.
export const contactItems: ContactItem[] = [
  {
    label: "Address",
    value:
      "Sir Mathuradas Vasanji Rd, Chimatpada, Marol Naka, Andheri East, Mumbai, Maharashtra 400059, India",
    href: "https://www.google.com/maps/search/?api=1&query=Human+Rights+and+Social+Justice+Mission+Marol+Naka+Andheri+East+Mumbai+400059",
    icon: "location",
  },
  {
    label: "Phone",
    value: "+91 70210 57853",
    href: "tel:+917021057853",
    icon: "phone",
  },
  {
    label: "Email",
    value: "enquiry@hrsjm.org",
    href: "mailto:enquiry@hrsjm.org",
    icon: "email",
  },
];

export const legalLinks: FooterLink[] = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Refund & Cancellation Policy", href: "/refund-and-cancellation-policy/" },
<<<<<<< Updated upstream
  { label: "Delete Account", href: "/delete-account" },
=======
  { label: "Child Safety Standards", href: "/child-safety-standards" },
>>>>>>> Stashed changes
];

