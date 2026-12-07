import type { StaticImageData } from "next/image";
import { Sparkles, type LucideIcon } from "lucide-react";

import corporateBenefitsBg from "@/assets/banner/whobg.webp";
import { iconName, serviceIcon } from "@/components/services/detail/serviceIcons";
import type { ServiceDetail } from "@/components/services/detail/types";

/* A service page (/services/<slug>) as the admin edits it (Pages & CMS → the service's page): one plain object per
   section, with icons as names and photos as addresses. toCmsSections gives a page's own content in that shape (the
   admin's starting content, exported by scripts/export-service-pages.mjs); applyCmsSections puts the sections saved in
   the admin back onto the page. Layout choices (photo crops, shades, card sizes) stay in the page's file in
   ../components/services/details. Keep the section and field names in step with the backend's
   src/modules/service-pages/servicePages.registry.js. */

type Json = Record<string, unknown>;
type Img = StaticImageData;
type Button = { label: string; href: string };

/** Which of the three page designs a service uses */
export type ServiceDesign = "corporate" | "banner" | "showcase";

export const serviceDesign = (d: ServiceDetail): ServiceDesign => (d.corporate ? "corporate" : d.hero.banner ? "banner" : "showcase");

// ---------- reading saved content ----------
const obj = (v: unknown): Json => (v && typeof v === "object" && !Array.isArray(v) ? (v as Json) : {});
const list = (v: unknown): Json[] | null => (Array.isArray(v) ? v.map(obj) : null);
const str = (v: unknown, fallback: string): string => (typeof v === "string" ? v : fallback);
/* A saved photo: one still at its starting address is the page's own import (with its size and blurred preview), an
   uploaded one is shown from its address, an empty one keeps the page's own */
type Photo = (v: unknown, fallback: Img) => Img;
const photos =
  (own: Map<string, Img>): Photo =>
  (v, fallback) => {
    const url = typeof v === "string" ? v.trim() : "";
    return url ? (own.get(url) ?? (url as unknown as Img)) : fallback;
  };

/** Starting address → the page's own import, found by laying its own content over the starting content */
const ownPhotos = (own: unknown, start: unknown, out = new Map<string, Img>()): Map<string, Img> => {
  if (typeof start === "string" && own && typeof own === "object" && !Array.isArray(own)) out.set(start, own as Img);
  else if (Array.isArray(own) && Array.isArray(start)) own.forEach((item, i) => ownPhotos(item, start[i], out));
  else if (own && start && typeof own === "object" && typeof start === "object") {
    for (const key of Object.keys(own)) ownPhotos((own as Json)[key], (start as Json)[key], out);
  }
  return out;
};
const icon = (v: unknown, fallback: LucideIcon | undefined): LucideIcon => serviceIcon(v, fallback ?? Sparkles);
const button = (v: unknown, fallback?: Button): Button | undefined => {
  const b = obj(v);
  const label = str(b.label, "").trim();
  const href = str(b.href, "").trim();
  return label && href ? { label, href } : fallback;
};
const pair = (c: Json, fallback: [string, string]): [string, string] => [str(c.titleLine1, fallback[0]), str(c.titleLine2, fallback[1])];
const lines = (v: unknown, fallback: string[]): string[] =>
  Array.isArray(v) ? v.filter((l): l is string => typeof l === "string" && l.trim() !== "") : fallback;

/** A saved list, each item made from the saved fields and the page's own item at the same place */
const items = <T>(v: unknown, fallback: T[], make: (item: Json, own: T | undefined) => T): T[] => {
  const saved = list(v);
  return saved ? saved.map((item, i) => make(item, fallback[i])) : fallback;
};

type Stat = { icon: LucideIcon; value: string; label: string };
const stats = (v: unknown, fallback: Stat[]): Stat[] =>
  items(v, fallback, (s, own) => ({ icon: icon(s.icon, own?.icon), value: str(s.value, ""), label: str(s.label, "") }));

// ---------- writing the page's own content (for the export) ----------
const buttonOf = (b: Button | undefined, fallback: Button) => ({ label: b?.label ?? fallback.label, href: b?.href ?? fallback.href });
const statsOf = (list: Stat[]) => list.map((s) => ({ icon: iconName(s.icon), value: s.value, label: s.label }));

// Buttons the banner shows when the page sets none
const ENQUIRE: Button = { label: "Enquire Now", href: "/contact" };
const VIEW_PROJECTS: Button = { label: "View Projects", href: "/portfolio" };
const CTA_EYEBROW = "Let's Build Together";
const CTA_SUBTITLE = "Get in touch with our team for a customized solution.";

// ================================================================================================
// Sections shared by the three designs
// ================================================================================================

const heroToCms = (d: ServiceDetail) => ({
  eyebrow: d.hero.eyebrow ?? "",
  titleLine1: d.hero.title[0],
  titleLine2: d.hero.title[1],
  tagline: d.hero.tagline ?? "",
  text: d.hero.text,
  primaryButton: buttonOf(d.hero.primaryCta, ENQUIRE),
  secondaryButton: buttonOf(d.hero.secondaryCtaLink, VIEW_PROJECTS),
  features: d.hero.features.map((f) => ({ icon: iconName(f.icon), label: f.label, text: f.text ?? "" })),
});

const applyHero = (hero: ServiceDetail["hero"], c: Json): ServiceDetail["hero"] => ({
  ...hero,
  eyebrow: str(c.eyebrow, hero.eyebrow ?? ""),
  title: pair(c, hero.title),
  tagline: str(c.tagline, hero.tagline ?? ""),
  text: str(c.text, hero.text),
  primaryCta: button(c.primaryButton, hero.primaryCta),
  secondaryCtaLink: button(c.secondaryButton, hero.secondaryCtaLink),
  features: items(c.features, hero.features, (f, own) => ({ icon: icon(f.icon, own?.icon), label: str(f.label, ""), text: str(f.text, "") })),
});

const faqItemsToCms = (d: ServiceDetail) => d.faqs.map(({ q, a }) => ({ question: q, answer: a }));
const applyFaqItems = (d: ServiceDetail, c: Json) =>
  items(c.items, d.faqs, (f, own) => ({ q: str(f.question, own?.q ?? ""), a: str(f.answer, own?.a ?? "") })).filter((f) => f.q.trim());

const ctaToCms = (d: ServiceDetail) => ({
  eyebrow: d.ctaEyebrow ?? CTA_EYEBROW,
  titleLine1: d.ctaTitle[0],
  titleLine2: d.ctaTitle[1],
  subtitle: d.ctaSubtitle ?? CTA_SUBTITLE,
});

const applyCta = (d: ServiceDetail, c: Json): ServiceDetail => ({
  ...d,
  ctaEyebrow: str(c.eyebrow, d.ctaEyebrow ?? CTA_EYEBROW),
  ctaTitle: pair(c, d.ctaTitle),
  ctaSubtitle: str(c.subtitle, d.ctaSubtitle ?? CTA_SUBTITLE),
});

// ================================================================================================
// Corporate design (../components/services/corporate): Corporate, Retail Showrooms, Restaurant, Residential, ENSIS
// ================================================================================================

type Corporate = NonNullable<ServiceDetail["corporate"]>;

function corporateToCms(d: ServiceDetail, c: Corporate): Record<string, Json> {
  const sections: Record<string, Json> = {
    banner: { ...heroToCms(d), image: c.banner.background, imageAlt: c.banner.imageAlt, stats: statsOf(c.banner.stats) },
    overview: {
      eyebrow: c.overview.eyebrow,
      titleLine1: c.overview.title[0],
      titleLine2: c.overview.title[1],
      text: c.overview.text,
      image: c.overview.image,
      points: c.overview.points.map((p) => ({ icon: iconName(p.icon), title: p.title })),
      primaryButton: c.overview.buttons.primary,
      secondaryButton: c.overview.buttons.secondary,
    },
  };
  if (c.offer) {
    sections.offer = {
      eyebrow: c.offer.eyebrow ?? "What We Offer",
      titleLine1: c.offer.title[0],
      titleLine2: c.offer.title[1],
      text: c.offer.text,
      items: c.offer.items.map((i) => ({ image: i.image, icon: iconName(i.icon), title: i.title, text: i.text, href: i.href ?? "/contact" })),
    };
  }
  sections.benefits = {
    eyebrow: c.benefits.eyebrow ?? "Core Benefits",
    titleLine1: c.benefits.title[0],
    titleLine2: c.benefits.title[1],
    text: c.benefits.text,
    image: c.benefits.background ?? corporateBenefitsBg,
    items: c.benefits.items.map((i) => ({ icon: iconName(i.icon), title: i.title, text: i.text })),
    button: { label: c.benefits.cta?.label ?? "", href: c.benefits.cta?.href ?? "" },
  };
  sections.process = {
    eyebrow: c.process.eyebrow ?? "Our Process",
    titleLine1: c.process.title[0],
    titleLine2: c.process.title[1],
    text: c.process.text,
    steps: c.process.steps.map((s) => ({ image: s.image, icon: iconName(s.icon), title: s.title, text: s.text })),
  };
  sections.projects = {
    eyebrow: c.featured.eyebrow ?? "Featured Corporate",
    titleLine1: c.featured.title[0],
    titleLine2: c.featured.title[1],
    text: c.featured.text,
    items: c.featured.items.map((i) => ({ image: i.image, icon: iconName(i.icon), title: i.title, tags: i.tags, href: i.href ?? "" })),
  };
  sections.faqs = { image: c.faqPhoto, items: faqItemsToCms(d) };
  sections.cta = ctaToCms(d);
  return sections;
}

function applyCorporate(d: ServiceDetail, key: string, s: Json, img: Photo): ServiceDetail {
  const c = d.corporate as Corporate;
  const set = (next: Partial<Corporate>): ServiceDetail => ({ ...d, corporate: { ...c, ...next } });
  switch (key) {
    case "banner":
      return {
        ...d,
        hero: applyHero(d.hero, s),
        corporate: {
          ...c,
          banner: { ...c.banner, background: img(s.image, c.banner.background), imageAlt: str(s.imageAlt, c.banner.imageAlt), stats: stats(s.stats, c.banner.stats) },
        },
      };
    case "overview":
      return set({
        overview: {
          ...c.overview,
          eyebrow: str(s.eyebrow, c.overview.eyebrow),
          title: pair(s, c.overview.title),
          text: str(s.text, c.overview.text),
          image: img(s.image, c.overview.image),
          points: items(s.points, c.overview.points, (p, own) => ({ icon: icon(p.icon, own?.icon), title: str(p.title, "") })),
          buttons: { primary: button(s.primaryButton, c.overview.buttons.primary)!, secondary: button(s.secondaryButton, c.overview.buttons.secondary)! },
        },
      });
    case "offer":
      if (!c.offer) return d;
      return set({
        offer: {
          ...c.offer,
          eyebrow: str(s.eyebrow, c.offer.eyebrow ?? "What We Offer"),
          title: pair(s, c.offer.title),
          text: str(s.text, c.offer.text),
          items: items(s.items, c.offer.items, (i, own) => ({
            image: img(i.image, own?.image ?? c.offer!.items[0].image),
            icon: icon(i.icon, own?.icon),
            title: str(i.title, ""),
            text: str(i.text, ""),
            href: str(i.href, "").trim() || own?.href,
          })),
        },
      });
    case "benefits":
      return set({
        benefits: {
          ...c.benefits,
          eyebrow: str(s.eyebrow, c.benefits.eyebrow ?? "Core Benefits"),
          title: pair(s, c.benefits.title),
          text: str(s.text, c.benefits.text),
          background: typeof s.image === "string" && s.image.trim() ? img(s.image, corporateBenefitsBg) : c.benefits.background,
          items: items(s.items, c.benefits.items, (i, own) => ({ icon: icon(i.icon, own?.icon), title: str(i.title, ""), text: str(i.text, "") })),
          cta: button(s.button),
        },
      });
    case "process":
      return set({
        process: {
          ...c.process,
          eyebrow: str(s.eyebrow, c.process.eyebrow ?? "Our Process"),
          title: pair(s, c.process.title),
          text: str(s.text, c.process.text),
          steps: items(s.steps, c.process.steps, (st, own) => ({
            image: img(st.image, own?.image ?? c.process.steps[0].image),
            icon: icon(st.icon, own?.icon),
            title: str(st.title, ""),
            text: str(st.text, ""),
          })),
        },
      });
    case "projects":
      return set({
        featured: {
          ...c.featured,
          eyebrow: str(s.eyebrow, c.featured.eyebrow ?? "Featured Corporate"),
          title: pair(s, c.featured.title),
          text: str(s.text, c.featured.text),
          items: items(s.items, c.featured.items, (i, own) => ({
            image: img(i.image, own?.image ?? c.featured.items[0].image),
            icon: icon(i.icon, own?.icon),
            title: str(i.title, ""),
            tags: lines(i.tags, own?.tags ?? []),
            href: str(i.href, "").trim() || own?.href,
          })),
        },
      });
    case "faqs":
      return { ...set({ faqPhoto: img(s.image, c.faqPhoto), ownFaqs: true }), faqs: applyFaqItems(d, s) };
    case "cta":
      return applyCta(d, s);
    default:
      return d;
  }
}

// ================================================================================================
// Banner design (ServiceBannerHero and the sections after it): Exhibition Stalls
// ================================================================================================

function bannerToCms(d: ServiceDetail): Record<string, Json> {
  const banner = d.hero.banner!;
  const sections: Record<string, Json> = {
    banner: { ...heroToCms(d), image: d.hero.image, imageAlt: banner.imageAlt, stats: statsOf(banner.stats) },
    overview: {
      eyebrow: d.why.eyebrow ?? "Why Choose Us",
      titleLine1: d.why.title[0],
      titleLine2: d.why.title[1],
      text: d.why.text,
      image: d.why.image,
      points: d.why.points.map((p) => ({ icon: iconName(p.icon), title: p.title, text: p.text })),
      primaryButton: buttonOf(d.why.buttons?.primary, ENQUIRE),
      secondaryButton: buttonOf(d.why.buttons?.secondary, VIEW_PROJECTS),
    },
  };
  if (d.offer) {
    sections.offer = {
      eyebrow: d.offer.eyebrow,
      titleLine1: d.offer.title[0],
      titleLine2: d.offer.title[1],
      text: d.offer.text,
      items: d.offer.items.map((i) => ({ image: i.image, imageAlt: i.alt, icon: iconName(i.icon), title: i.title, text: i.text, href: i.href })),
    };
  }
  if (d.benefits) {
    sections.benefits = {
      eyebrow: d.benefits.eyebrow,
      titleLine1: d.benefits.title[0],
      titleLine2: d.benefits.title[1],
      text: d.benefits.text,
      image: d.benefits.image,
      items: d.benefits.items.map((i) => ({ icon: iconName(i.icon), title: i.title, text: i.text })),
      button: d.benefits.cta,
    };
  }
  sections.process = {
    titleLine1: d.process.title,
    titleLine2: d.process.titleAccent ?? "",
    text: d.process.text,
    steps: d.process.steps.map((s) => ({ image: s.image, title: s.title, text: s.text })),
  };
  sections.projects = {
    eyebrow: d.projects.eyebrow ?? "Featured Projects",
    titleLine1: d.projects.title,
    titleLine2: d.projects.titleAccent ?? "",
    text: d.projects.text ?? "",
    items: d.projects.items.map((i) => ({ image: i.image, icon: iconName(i.icon), title: i.title, place: i.place })),
  };
  sections.faqs = {
    title: d.faqHeading?.title ?? "Quick Answers",
    text: d.faqHeading?.text ?? "",
    image: d.faqStyle?.image,
    items: faqItemsToCms(d),
  };
  sections.cta = ctaToCms(d);
  return sections;
}

// ================================================================================================
// Showcase design (ServiceShowcaseHero and the sections after it): Kiosks, Display Fixtures, Signage, Manufacturing
// ================================================================================================

function showcaseToCms(d: ServiceDetail): Record<string, Json> {
  const showcase = d.hero.showcase!;
  return {
    banner: {
      ...heroToCms(d),
      image: d.hero.image,
      imageAlt: showcase.imageAlt,
      gallery: showcase.gallery.map((g) => ({ image: g.image, imageAlt: g.alt, caption: g.caption ?? "" })),
      stats: statsOf([showcase.stat, ...(showcase.moreStats ?? [])]),
    },
    overview: {
      eyebrow: d.why.eyebrow ?? "Why Choose Us",
      titleLine1: d.why.title[0],
      titleLine2: d.why.title[1],
      text: d.why.text,
      image: d.why.image,
      points: d.why.points.map((p) => ({ icon: iconName(p.icon), title: p.title, text: p.text })),
    },
    process: {
      titleLine1: d.process.title,
      text: d.process.text,
      steps: d.process.steps.map((s) => ({ title: s.title, text: s.text })),
    },
    projects: {
      eyebrow: d.projects.eyebrow ?? "Featured Projects",
      titleLine1: d.projects.title,
      text: d.projects.text ?? "",
      linkLabel: d.projects.linkLabel ?? "View All Projects",
      items: d.projects.items.map((i) => ({ image: i.image, title: i.title, place: i.place })),
    },
    idealFor: {
      title: d.idealFor.title,
      tiles: (d.idealFor.tiles ?? []).map((t) => ({ icon: iconName(t.icon), label: t.label })),
    },
    faqs: { title: d.faqHeading?.title ?? "Quick Answers", text: d.faqHeading?.text ?? "", items: faqItemsToCms(d) },
    cta: ctaToCms(d),
  };
}

/** Banner and showcase designs: both lay out the sections of ServiceDetailPage */
function applyDetail(d: ServiceDetail, key: string, s: Json, img: Photo): ServiceDetail {
  switch (key) {
    case "banner": {
      const hero = { ...applyHero(d.hero, s), image: img(s.image, d.hero.image) };
      if (d.hero.banner) {
        hero.banner = { ...d.hero.banner, imageAlt: str(s.imageAlt, d.hero.banner.imageAlt), stats: stats(s.stats, d.hero.banner.stats) };
      }
      if (d.hero.showcase) {
        const own = d.hero.showcase;
        const [stat, ...moreStats] = stats(s.stats, [own.stat, ...(own.moreStats ?? [])]);
        hero.showcase = {
          ...own,
          imageAlt: str(s.imageAlt, own.imageAlt),
          gallery: items(s.gallery, own.gallery, (g, ownPhoto) => ({
            image: img(g.image, ownPhoto?.image ?? own.gallery[0].image),
            alt: str(g.imageAlt, ownPhoto?.alt ?? ""),
            caption: str(g.caption, "").trim() || undefined,
          })),
          stat: stat ?? own.stat,
          moreStats: own.moreStats || moreStats.length ? moreStats : undefined,
        };
      }
      return { ...d, hero };
    }
    case "overview":
      return {
        ...d,
        why: {
          ...d.why,
          eyebrow: str(s.eyebrow, d.why.eyebrow ?? "Why Choose Us"),
          title: pair(s, d.why.title),
          text: str(s.text, d.why.text),
          image: img(s.image, d.why.image),
          points: items(s.points, d.why.points, (p, own) => ({ icon: icon(p.icon, own?.icon), title: str(p.title, ""), text: str(p.text, "") })),
          buttons: d.why.buttons
            ? { primary: button(s.primaryButton, d.why.buttons.primary)!, secondary: button(s.secondaryButton, d.why.buttons.secondary)! }
            : undefined,
        },
      };
    case "offer":
      if (!d.offer) return d;
      return {
        ...d,
        offer: {
          ...d.offer,
          eyebrow: str(s.eyebrow, d.offer.eyebrow),
          title: pair(s, d.offer.title),
          text: str(s.text, d.offer.text),
          items: items(s.items, d.offer.items, (i, own) => ({
            image: img(i.image, own?.image ?? d.offer!.items[0].image),
            alt: str(i.imageAlt, own?.alt ?? ""),
            icon: icon(i.icon, own?.icon),
            title: str(i.title, ""),
            text: str(i.text, ""),
            href: str(i.href, "").trim() || own?.href || "/contact",
          })),
        },
      };
    case "benefits":
      if (!d.benefits) return d;
      return {
        ...d,
        benefits: {
          ...d.benefits,
          eyebrow: str(s.eyebrow, d.benefits.eyebrow),
          title: pair(s, d.benefits.title),
          text: str(s.text, d.benefits.text),
          image: img(s.image, d.benefits.image),
          items: items(s.items, d.benefits.items, (i, own) => ({ icon: icon(i.icon, own?.icon), title: str(i.title, ""), text: str(i.text, "") })),
          cta: button(s.button, d.benefits.cta)!,
        },
      };
    case "process":
      return {
        ...d,
        process: {
          ...d.process,
          title: str(s.titleLine1, d.process.title),
          titleAccent: d.process.layout === "cards" ? str(s.titleLine2, d.process.titleAccent ?? "") : d.process.titleAccent,
          text: str(s.text, d.process.text),
          steps: items(s.steps, d.process.steps, (st, own) => ({
            ...own,
            title: str(st.title, ""),
            text: str(st.text, ""),
            image: own?.image || d.process.layout === "cards" ? img(st.image, own?.image ?? d.process.steps[0].image!) : undefined,
          })),
        },
      };
    case "projects":
      return {
        ...d,
        projects: {
          ...d.projects,
          eyebrow: str(s.eyebrow, d.projects.eyebrow ?? "Featured Projects"),
          title: str(s.titleLine1, d.projects.title),
          titleAccent: d.projects.layout === "cards" ? str(s.titleLine2, d.projects.titleAccent ?? "") : d.projects.titleAccent,
          text: str(s.text, d.projects.text ?? ""),
          linkLabel: str(s.linkLabel, "").trim() || d.projects.linkLabel,
          items: items(s.items, d.projects.items, (i, own) => ({
            image: img(i.image, own?.image ?? d.projects.items[0].image),
            icon: own?.icon || d.projects.layout === "cards" ? icon(i.icon, own?.icon) : undefined,
            title: str(i.title, ""),
            place: str(i.place, ""),
          })),
        },
      };
    case "idealFor":
      return {
        ...d,
        idealFor: {
          ...d.idealFor,
          title: lines(s.title, d.idealFor.title),
          tiles: items(s.tiles, d.idealFor.tiles ?? [], (t, own) => ({ icon: icon(t.icon, own?.icon), label: str(t.label, "") })),
        },
      };
    case "faqs":
      return {
        ...d,
        faqHeading: { title: str(s.title, d.faqHeading?.title ?? "Quick Answers"), text: str(s.text, d.faqHeading?.text ?? "") },
        faqStyle: d.faqStyle?.image ? { ...d.faqStyle, image: img(s.image, d.faqStyle.image) } : d.faqStyle,
        faqs: applyFaqItems(d, s),
      };
    case "cta":
      return applyCta(d, s);
    default:
      return d;
  }
}

// ================================================================================================

/** The page's own content, section by section, as the admin edits it (photos are still the page's imports) */
export function toCmsSections(d: ServiceDetail): Record<string, Json> {
  const design = serviceDesign(d);
  if (design === "corporate") return corporateToCms(d, d.corporate as Corporate);
  return design === "banner" ? bannerToCms(d) : showcaseToCms(d);
}

/**
 * The page with the sections saved in the admin put in place of its own. `start`: those sections' starting content
 * (sent with them), whose photo addresses stand for the page's own photos.
 */
export function applyCmsSections(d: ServiceDetail, saved: Record<string, unknown>, start: Record<string, unknown> = {}): ServiceDetail {
  if (Object.keys(saved).length === 0) return d;
  const corporate = serviceDesign(d) === "corporate";
  const img = photos(ownPhotos(toCmsSections(d), start));
  return Object.entries(saved).reduce(
    (page, [key, content]) => (corporate ? applyCorporate(page, key, obj(content), img) : applyDetail(page, key, obj(content), img)),
    d
  );
}
