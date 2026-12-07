/* Lets plain Node run the site's TypeScript data files (for export.mjs): resolves "@/…" and extensionless imports,
   strips the types, and turns an image import into { __file } (the photo's path on disk) instead of bundling it. */
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SRC = fileURLToPath(new URL("../../src/", import.meta.url));
const IMAGE = /\.(webp|png|jpe?g|gif|avif|svg)$/i;
const EXTENSIONS = [".ts", ".tsx", ".js", ".mjs"];

const probe = (base) => {
  if (IMAGE.test(base)) return existsSync(base) ? base : null;
  for (const ext of EXTENSIONS) if (existsSync(base + ext)) return base + ext;
  for (const ext of EXTENSIONS) if (existsSync(path.join(base, `index${ext}`))) return path.join(base, `index${ext}`);
  return existsSync(base) ? base : null;
};

export async function resolve(specifier, context, next) {
  let base = null;
  if (specifier.startsWith("@/")) base = path.join(SRC, specifier.slice(2));
  else if (/^\.\.?\//.test(specifier) && context.parentURL?.startsWith("file:")) {
    base = path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier);
  }
  const file = base && probe(base);
  return file ? { url: pathToFileURL(file).href, shortCircuit: true } : next(specifier, context);
}

export async function load(url, context, next) {
  if (url.startsWith("file:")) {
    const file = fileURLToPath(url);
    if (IMAGE.test(file)) return { format: "module", source: `export default { __file: ${JSON.stringify(file)} };`, shortCircuit: true };
    if (/\.tsx?$/.test(file)) return { format: "module", source: stripTypeScriptTypes(await readFile(file, "utf8")), shortCircuit: true };
  }
  return next(url, context);
}
