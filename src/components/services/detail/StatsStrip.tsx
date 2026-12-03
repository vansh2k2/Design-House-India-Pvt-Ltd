import Image from "next/image";
import localFont from "next/font/local";
import type { LucideIcon } from "lucide-react";

import CountUp from "@/components/home/strengths/CountUp";
import curveLeft from "@/assets/icon/oc.png";
import curveRight from "@/assets/icon/oc1.png";

// Poppins semibold, for the figures
const poppins = localFont({
  src: "../../../../node_modules/@fontsource/poppins/files/poppins-latin-600-normal.woff2",
  weight: "600",
  display: "swap",
});

// A figure that starts with a number ("21+ Years", "500+") counts up to it when the strip comes into view;
// the others ("End-to-End") show as they are
const counted = (value: string) => {
  const match = value.match(/^(\d[\d,]*)(.*)$/);
  return match ? <CountUp end={Number(match[1].replace(/,/g, ""))} suffix={match[2]} duration={2000} /> : value;
};

/* The strip of figures under a service page's banner, the same on every service page: capitals in Poppins, each
   figure in white with its label in orange below, the icon in a glassy ring, and orange curves in the two corners.
   On hover an item grows a little and its ring fills white. `navy` is the banner's own navy, so the strip runs on
   from it without a seam. */
const StatsStrip = ({ stats, navy = "#0B1F3F" }: { stats: { icon: LucideIcon; value: string; label: string }[]; navy?: string }) => (
  <div className="relative overflow-hidden border-t border-white/25" style={{ backgroundColor: navy }}>
    {/* The gold corner curves, turned the site's orange */}
    <Image
      src={curveLeft}
      alt=""
      aria-hidden="true"
      sizes="260px"
      className="pointer-events-none absolute bottom-0 left-0 h-full w-auto max-w-none opacity-80 [filter:hue-rotate(-22deg)_saturate(1.5)] sm:opacity-100"
    />
    <Image
      src={curveRight}
      alt=""
      aria-hidden="true"
      sizes="260px"
      className="pointer-events-none absolute bottom-0 right-0 h-full w-auto max-w-none opacity-80 [filter:hue-rotate(-22deg)_saturate(1.5)] sm:opacity-100"
    />

    <ul className={`relative mx-auto grid max-w-[1200px] grid-cols-2 gap-y-5 px-4 py-5 sm:px-6 lg:grid-cols-4 lg:gap-y-0 lg:py-4 2xl:py-5 ${poppins.className}`}>
      {stats.map(({ icon: Icon, value, label }, i) => (
        <li
          key={value + label}
          className={`group flex items-center justify-center gap-3 transition-transform duration-300 hover:scale-105 2xl:gap-3.5 ${i > 0 ? "lg:border-l lg:border-white/20" : ""}`}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#fd6e15]/40 bg-white/10 shadow-md backdrop-blur-sm transition-colors duration-300 group-hover:bg-white 2xl:h-11 2xl:w-11">
            <Icon className="h-5 w-5 text-[#fd6e15] transition-colors duration-300 group-hover:text-[#0B1F3F] 2xl:h-[22px] 2xl:w-[22px]" strokeWidth={1.8} />
          </span>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold uppercase leading-[1.15] tracking-wide tabular-nums text-white 2xl:text-[14.5px]" style={{ textShadow: "1px 1px 2px rgba(0,0,0,0.4)" }}>
              {counted(value)}
            </p>
            <p className="mt-0.5 text-[11.5px] font-semibold uppercase leading-[1.15] tracking-wider text-[#fd6e15] 2xl:text-[13px]" style={{ textShadow: "1px 1px 2px rgba(0,0,0,0.3)" }}>
              {label}
            </p>
          </div>
        </li>
      ))}
    </ul>
  </div>
);

export default StatsStrip;
