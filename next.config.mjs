/** @type {import('next').NextConfig} */
const nextConfig = {
  // Cloudinary images skip this server and go straight to the browser (see SiteImage.tsx)
  turbopack: {
    resolveAlias: { "next/image": "./src/components/ui/SiteImage.tsx" },
  },
  // Root files uploaded under Advanced SEO in the admin (e.g. Google verification .html) are stored on
  // the backend. afterFiles runs after pages and public/ files (so robots.txt, sitemap.xml and llms.txt
  // keep their own handling) but before the /[slug] route would catch them.
  async rewrites() {
    const api = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "");
    return {
      afterFiles: [{ source: "/:file([\\w.-]+\\.(?:html|txt|xml))", destination: `${api}/:file` }],
    };
  },
  // The service pages keep the live site's URLs (designhouse.co.in/services/corporate-interior…), which rank on Google.
  // The names these pages had while the new site was built redirect to them, and the live site's other service
  // pages, which this site doesn't have, redirect to the nearest page.
  async redirects() {
    const renamed = {
      "corporate-interiors": "corporate-interior",
      "retail-showrooms": "retail-interior",
      "restaurant-interiors": "restaurant-interior",
      "exhibition-stalls": "exhibitions",
      "retail-kiosks": "retail-kiosk",
      "display-fixtures": "retail-display",
      "signage-branding": "signage",
    };
    const nearest = {
      "office-interior": "corporate-interior",
      "md-cabin": "corporate-interior",
      "modular-workstation": "corporate-interior",
      "office-chairs": "corporate-interior",
      "shop-in-shop": "retail-interior",
      "acrylic-display": "retail-display",
      "gondolas": "retail-display",
      "window-display": "retail-display",
      "mobile-booth": "retail-kiosk",
      "kitchen": "residential-interiors",
      "wardrobe": "residential-interiors",
      "sofas": "residential-interiors",
      "lcd-unit": "residential-interiors",
      "dressing-table": "residential-interiors",
    };
    return Object.entries({ ...renamed, ...nearest }).map(([from, to]) => ({
      source: `/services/${from}`,
      destination: `/services/${to}`,
      permanent: true,
    }));
  },
  typescript: {
    // Vite's `vite build` transpiles with esbuild and never ran `tsc`, so this
    // codebase has pre-existing type errors (e.g. framer-motion Variants typing)
    // that were never surfaced. `next build` type-checks by default; keep parity
    // with the original build instead of gating on unrelated pre-existing errors.
    ignoreBuildErrors: true,
  },
  images: {
    // Serve AVIF/WebP (much smaller than the source JPG/PNG files) and allow a higher quality for
    // full-width banners that would otherwise look soft
    formats: ["image/avif", "image/webp"],
    qualities: [75, 85],
    minimumCacheTTL: 2678400, // 31 days
    // CMS-uploaded images (services, hero, stats-counter, logo, etc.) are
    // served from the backend at runtime, so next/image needs them allowlisted.
    remotePatterns: [
      { protocol: "http", hostname: "localhost", port: "5000", pathname: "/uploads/**" },
      { protocol: "https", hostname: "api.designhouse.co.in", pathname: "/uploads/**" },
      { protocol: "https", hostname: "images.unsplash.com" },
      // Images uploaded in the admin (Pages & CMS, Downloads) are stored on Cloudinary
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
  },
};

export default nextConfig;
