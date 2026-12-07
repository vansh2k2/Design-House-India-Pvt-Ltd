/* Writes every service page's own content (src/components/services/details), in the shape the admin edits it
   (src/lib/servicePageContent.ts), to the backend: backend/src/modules/service-pages/servicePages.defaults.json.
   That is what Pages & CMS shows for a service page until its sections are saved there.

   Photos are written as "file:<path>"; then run the backend's `node scripts/upload_service_page_images.js`, which
   puts them on Cloudinary and writes their addresses in. Run both again after changing a details file:
     node scripts/service-pages/export.mjs */
import { writeFile } from "node:fs/promises";
import { register } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

register("./loader.mjs", import.meta.url);

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const OUT = path.join(ROOT, "../backend/src/modules/service-pages/servicePages.defaults.json");

const { SERVICE_DETAILS } = await import("../../src/components/services/details/index.ts");
const { toCmsSections, serviceDesign } = await import("../../src/lib/servicePageContent.ts");
const { SERVICE_ICONS } = await import("../../src/components/services/detail/serviceIcons.ts");

const pages = Object.fromEntries(
  Object.entries(SERVICE_DETAILS).map(([slug, detail]) => [
    slug,
    // ownFaqs: the page never shows the FAQs kept in the admin's FAQs screen
    { name: detail.name, design: serviceDesign(detail), ownFaqs: Boolean(detail.corporate?.ownFaqs), sections: toCmsSections(detail) },
  ])
);

// A photo becomes "file:<path from the website's folder>"
const json = JSON.stringify(
  { icons: Object.keys(SERVICE_ICONS).sort(), pages },
  (key, value) => (value && typeof value === "object" && typeof value.__file === "string" ? `file:${path.relative(ROOT, value.__file).split(path.sep).join("/")}` : value),
  2
);

await writeFile(OUT, `${json}\n`);
console.log(`Wrote ${Object.keys(pages).length} service pages to ${path.relative(process.cwd(), OUT)}`);
