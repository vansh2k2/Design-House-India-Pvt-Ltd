import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Globe } from "lucide-react";

import { HERO_ACCENT_SHADOW, HERO_BANNER_CSS, HERO_DESC_SHADOW, HERO_TITLE_SHADOW } from "@/components/common/heroBannerEffects";
import StatsStrip from "../detail/StatsStrip";
import type { ServiceDetail } from "../detail/types";
import type { CorporateDesign } from "./types";

type Hero = ServiceDetail["hero"];

type Banner = CorporateDesign["banner"];

/* Full-width navy banner: a background photo that already fades to navy on the left, the text over that navy
   part, and the strip of figures underneath (StatsStrip). Part of CorporatePage.
   With compactText (Restaurant Interiors) the tagline and text are a little smaller and the text a little wider,
   so a longer text keeps the banner at the same height.
   */
const CorporateBanner = ({ hero, banner }: { hero: Hero; banner: Banner }) => {
  const compact = banner.compactText;
  // A link to another website (e.g. ENSIS's own) opens in a new tab, with a globe and an outward arrow
  const external = hero.secondaryCtaLink?.href.startsWith("http");
  return (
  <section className="hero-banner relative w-full bg-[#0B1F3F] pt-[56px] sm:pt-[68px]">
    <style>{HERO_BANNER_CSS}</style>
    {/* Banner */}
    <div className={`relative overflow-hidden ${banner.short ? "lg:min-h-[30vw]" : "lg:min-h-[33.3vw]"}`}>
      {banner.photoRight ? (
        <>
          {/* A photo with no navy of its own: on large screens it fills the part right of the text and fades into
              the navy panel on its left edge */}
          <div className="absolute inset-0 lg:left-[36%]">
            <Image
              src={banner.background}
              alt={banner.imageAlt}
              fill
              priority
              placeholder="blur"
              sizes="(min-width: 1024px) 64vw, 100vw"
              className="object-cover object-[78%_center] lg:object-center"
            />
            <div aria-hidden="true" className="absolute inset-y-0 left-0 hidden w-[22%] bg-gradient-to-r from-[#0B1F3F] via-[#0B1F3F]/60 to-transparent lg:block" />
          </div>
          {/* Thin gold arcs at the panel's left edge */}
          <svg aria-hidden="true" viewBox="0 0 60 400" fill="none" className="pointer-events-none absolute left-0 top-[6%] hidden aspect-[60/400] h-[64%] w-auto lg:block">
            {[170, 180, 190, 200].map((r) => (
              <circle key={r} cx={-150} cy={200} r={r} stroke="#F5A23A" strokeOpacity={0.85} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
        </>
      ) : (
        // Anchored left on large screens, so the navy part stays behind the text when the banner grows taller
        <Image
          src={banner.background}
          alt={banner.imageAlt}
          fill
          priority
          placeholder="blur"
          sizes="100vw"
          className="object-cover object-[78%_center] lg:object-left"
        />
      )}
      {/* Keeps the text readable where the photo sits behind it on small screens */}
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[#0B1F3F] via-[#0B1F3F]/90 to-[#0B1F3F]/55 lg:hidden" />
      {/* On wide screens, when asked: the navy runs further onto the photo, so the text over it stays readable */}
      {banner.textShade && (
        <div aria-hidden="true" className="absolute inset-y-0 left-0 hidden w-[58%] bg-gradient-to-r from-[#0B1F3F]/90 from-25% via-[#0B1F3F]/65 via-55% to-transparent lg:block" />
      )}

      {/* With alignText the text starts where the home page's sections do (a 1400px wide row, 2rem in) */}
      <div
        className={`relative px-4 py-10 sm:px-6 sm:py-12 lg:pr-0 ${
          banner.alignText
            ? "lg:w-[calc(max(2rem,calc((100vw-1400px)/2+2rem))+36.7vw)] lg:pl-[max(2rem,calc((100vw-1400px)/2+2rem))]"
            : "lg:w-[43%] lg:pl-[6.3vw]"
        } ${banner.short ? (banner.tightText ? "lg:py-[0.6vw]" : "lg:py-[1.5vw]") : compact ? "lg:py-[1.92vw] 2xl:py-[2.06vw]" : "lg:py-[1.8vw]"}`}
      >
        {/* Text colours, shadows and entrance effects as on the About Us banner */}
        {banner.eyebrowLine ? (
          <div className="hb-blur-in flex items-center gap-3" style={{ animationDelay: "0.15s" }}>
            <span className="h-[3px] w-[40px] rounded-full bg-[#fd6e15]" />
            <p className="text-[12px] sm:text-[13px] font-semibold uppercase tracking-[0.25em] text-[#fd6e15]">{hero.eyebrow}</p>
          </div>
        ) : (
          <>
            <p className="hb-blur-in text-[12px] sm:text-[13px] font-semibold uppercase tracking-[0.25em] text-white" style={{ animationDelay: "0.15s" }}>
              {hero.eyebrow}
            </p>
            <span className="hb-blur-in mt-2.5 block h-[3px] w-[86px] rounded-full bg-[#fd6e15]" style={{ animationDelay: "0.2s" }} />
          </>
        )}

        <h1
          className="mt-4 lg:mt-2.5 font-serif text-[38px] sm:text-[46px] lg:text-[clamp(36px,3.5vw,58px)] font-medium leading-[1.05] tracking-tight text-white [perspective:800px]"
          style={{ textShadow: HERO_TITLE_SHADOW }}
        >
          <span className="block overflow-hidden">
            <span className="hb-title-line" style={{ animationDelay: "0.25s" }}>
              {hero.title[0]}
            </span>
          </span>
          {/* A line break in the second part starts a new line, each coming in after the one before */}
          {hero.title[1].split("\n").map((line, i) => (
            <span key={line} className="block overflow-hidden">
              <span className="hb-title-line text-[#fd6e15]" style={{ animationDelay: `${0.4 + i * 0.12}s`, textShadow: HERO_ACCENT_SHADOW }}>
                {line}
              </span>
            </span>
          ))}
        </h1>

        {hero.tagline && (
          <p
            className={`hb-blur-in mt-3 lg:mt-2 text-[16px] font-semibold leading-snug text-white ${compact ? "sm:text-[17px] 2xl:text-[18px]" : "sm:text-[18px] 2xl:text-[20px]"}`}
            style={{ animationDelay: "0.5s", textShadow: HERO_DESC_SHADOW }}
          >
            {hero.tagline}
          </p>
        )}

        <p
          className={`hb-desc-in mt-2 max-w-[470px] leading-[1.5] text-white/90 lg:whitespace-pre-line ${compact ? "text-[12.5px] lg:max-w-[38vw] 2xl:text-[14px]" : "text-[13px] lg:max-w-[34vw] 2xl:text-[15px]"}`}
          style={{ animationDelay: "0.6s", textShadow: HERO_DESC_SHADOW }}
        >
          {hero.text}
        </p>

        {/* The first column is wider, so "End-to-end workspace" fits on one line. Pulled a little left on large
            screens, so the first item's text lines up closer with the text above. With alignText the row starts at
            the text's own edge and is only as wide as its items, so it sits under the text */}
        <ul
          className={`mt-5 lg:mt-4 grid grid-cols-2 gap-y-5 sm:grid-cols-4 2xl:mt-6 ${
            banner.alignText ? "lg:w-fit lg:grid-cols-[repeat(4,auto)]" : "lg:-ml-3 lg:max-w-[38vw] lg:grid-cols-[1.3fr_1fr_1fr_1.15fr]"
          }`}
        >
          {hero.features.map(({ icon: Icon, label, text }, i) => (
            // When asked (lastFeatureShade), a soft navy shade behind the last feature, where it sits over the photo
            <li
              key={label}
              className={`relative text-center ${banner.alignText ? "px-1.5 lg:px-2.5 lg:first:pl-0" : "px-1.5"} ${i % 2 ? "border-l border-white/20" : ""} ${i > 0 ? "sm:border-l sm:border-white/20" : ""} ${
                banner.lastFeatureShade && i === hero.features.length - 1
                  ? "isolate lg:before:absolute lg:before:-inset-x-1 lg:before:-inset-y-2 lg:before:-z-10 lg:before:rounded-xl lg:before:bg-[#0B1F3F]/75 lg:before:blur-md"
                  : ""
              }`}
            >
              <span className={`mx-auto flex h-[44px] w-[44px] items-center justify-center rounded-full 2xl:h-[52px] 2xl:w-[52px] ${banner.plainIcons ? "" : "ring-1 ring-[#F5A23A]/80"}`}>
                <Icon
                  className={`text-[#F5A23A] ${banner.plainIcons ? "h-[32px] w-[32px] 2xl:h-[36px] 2xl:w-[36px]" : "h-[24px] w-[24px] 2xl:h-[28px] 2xl:w-[28px]"}`}
                  strokeWidth={1.4}
                />
              </span>
              {/* A line break in the label is kept, each line whole */}
              <p className="mt-2 text-[12px] xl:whitespace-nowrap xl:text-[11.5px] 2xl:text-[13px] font-bold leading-tight text-white">
                {label.split("\n").map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </p>
              {/* Text with a line break keeps each of its lines whole */}
              {text && (
                <p className="mt-1 text-[11px] 2xl:text-[12px] leading-[1.35] text-white/75 [text-wrap:balance]">
                  {text.includes("\n")
                    ? text.split("\n").map((line) => (
                        <span key={line} className="block whitespace-nowrap">
                          {line}
                        </span>
                      ))
                    : text}
                </p>
              )}
            </li>
          ))}
        </ul>

        <div className="mt-6 lg:mt-5 flex gap-3 2xl:mt-6 2xl:gap-4">
          <Link
            href={hero.primaryCta?.href ?? "/contact"}
            className={`group inline-flex flex-1 items-center justify-center gap-2 rounded-[4px] bg-[#fd6e15] font-semibold uppercase tracking-[0.04em] text-white transition-colors hover:bg-[#e05d0e] h-[40px] text-[11.5px] sm:min-w-[150px] sm:flex-none sm:px-4 2xl:h-[44px] 2xl:min-w-[170px] 2xl:text-[12.5px]`}
          >
            {hero.primaryCta?.label ?? "Enquire Now"}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            href={hero.secondaryCtaLink?.href ?? "/portfolio"}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className={`group inline-flex flex-1 items-center justify-center gap-2 rounded-[4px] border border-white/80 font-semibold uppercase tracking-[0.04em] text-white transition-colors hover:bg-white hover:text-[#0B1F3F] h-[40px] text-[11.5px] sm:min-w-[150px] sm:flex-none sm:px-4 2xl:h-[44px] 2xl:min-w-[170px] 2xl:text-[12.5px]`}
          >
            {external && <Globe className="h-4 w-4" />}
            {hero.secondaryCtaLink?.label ?? "View Projects"}
            {external ? (
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            ) : (
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            )}
          </Link>
        </div>
      </div>
    </div>

    {/* Figures, as on every service page */}
    <StatsStrip stats={banner.stats} />
  </section>
  );
};

export default CorporateBanner;
