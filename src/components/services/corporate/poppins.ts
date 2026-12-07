import localFont from "next/font/local";

/* Poppins, for the sections set as in the design given for the Signage & Branding page (`poppins` on "What We
   Offer" and "Why Choose Us"): bold headings and medium texts. Self-hosted, as the site's other fonts. */
export const poppins = localFont({
  src: [
    { path: "../../../../node_modules/@fontsource/poppins/files/poppins-latin-400-normal.woff2", weight: "400" },
    { path: "../../../../node_modules/@fontsource/poppins/files/poppins-latin-500-normal.woff2", weight: "500" },
    { path: "../../../../node_modules/@fontsource/poppins/files/poppins-latin-600-normal.woff2", weight: "600" },
    { path: "../../../../node_modules/@fontsource/poppins/files/poppins-latin-700-normal.woff2", weight: "700" },
  ],
  display: "swap",
});
