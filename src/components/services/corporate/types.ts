import type { LucideIcon } from "lucide-react";
import type { StaticImageData } from "next/image";

/* The Corporate Interiors page's own sections (CorporatePage), set as `corporate` in its details file.
   The banner text, features and buttons still come from hero, and the questions from faqs. */
export interface CorporateDesign {
  // Full-width navy banner: text over the background photo, then a strip of figures
  banner: {
    background: StaticImageData; // already fades to navy on the left, where the text sits
    imageAlt: string;
    textShade?: boolean; // a navy shade further onto the photo, for a photo that is bright where the text runs onto it
    compactText?: boolean; // a slightly smaller tagline and text, for a longer text, so the banner keeps its height
    alignText?: boolean; // the text starts in line with the home page's sections
    short?: boolean; // a little less tall banner
    tightText?: boolean; // with short: less space above and below the text, for a longer text, so it is as short as the others
    lastFeatureShade?: boolean; // a soft navy shade behind the last feature, for a photo that is bright where it sits
    photoRight?: boolean; // a photo with no navy of its own: it fills the right part and fades into a navy panel behind the text, with gold arcs at the left edge
    eyebrowLine?: boolean; // the eyebrow in orange after a short orange line, instead of white with a bar under it
    plainIcons?: boolean; // the features' icons a little larger, without their ring
    stats: { icon: LucideIcon; value: string; label: string }[];
  };
  // Text, a row of points and two buttons on the left, the photo (with its own curved edge) on the right
  overview: {
    eyebrow: string;
    title: [string, string]; // second line in orange italic
    smallTitle?: boolean; // a little smaller, for a longer title
    offerEdge?: boolean; // the text starts at the left edge of the "What We Offer" cards
    text: string;
    image: StaticImageData;
    wideImage?: StaticImageData; // from xl, this fills the whole section behind the text instead
    points: { icon: LucideIcon; title: string }[]; // a line break in the title is kept
    buttons: { primary: { label: string; href: string }; secondary: { label: string; href: string } };
  };
  // "What We Offer" cards; left out when not given
  offer?: {
    eyebrow?: string; // default "What We Offer"
    title: [string, string]; // second part in orange
    text: string;
    items: { image: StaticImageData; icon: LucideIcon; title: string; text: string; href?: string }[]; // href default /contact
    tallPhotos?: boolean; // a taller photo (7:5) with the text below closer together, so the cards keep their height
    poppins?: boolean; // in Poppins, with a bold heading and an orange line above the links, as in the design given for the Signage & Branding page
  };
  // "Why Choose Us" cards over a photo
  benefits: {
    eyebrow?: string; // default "Core Benefits"
    title: [string, string]; // second part in orange
    text: string;
    items: { icon: LucideIcon; title: string; text: string }[];
    cta?: { label: string; href: string };
    background?: StaticImageData; // the photo behind the cards; default the Corporate page's
    noShade?: boolean; // shows the photo as it is, without the white shade over it
    parallax?: boolean; // the photo moves slower than the cards as the page scrolls
    wide?: boolean; // a wider row of cards, so longer titles stay on one line
    photoLeft?: boolean; // on wide screens the heading, cards and button sit right of centre, so the photo's left part stays in view
    poppins?: boolean; // in Poppins, with a bold heading, as in the design given for the Signage & Branding page
  };
  // "Our Process" photo cards
  process: {
    curved?: boolean; // photos with a curved orange lower edge
    eyebrow?: string; // default "Our Process"
    title: [string, string]; // second part in orange
    text: string;
    steps: { image: StaticImageData; icon: LucideIcon; title: string; text: string }[]; // a line break in the title is kept
  };
  // Featured project cards
  featured: {
    eyebrow?: string; // default "Featured Corporate"
    curved?: boolean; // photos with a curved orange lower edge, orange icons
    title: [string, string]; // first part bold orange, second light
    text?: string; // beside the heading; left out (with its divider) when the service has none
    items: { image: StaticImageData; icon: LucideIcon; title: string; tags: string[]; href?: string }[]; // href default: corporate portfolio
  };
  faqPhoto: StaticImageData; // beside the questions
  ownFaqs?: boolean; // always shows the FAQs in the details file, not the ones saved in the admin
}
