import { API_URL } from "./api";
import { PROJECTS, type Project } from "@/components/projects/data";

/* The Projects page's cards (Our Projects), managed in the admin (Our Projects & Portfolio) and served by
   /api/site-projects: the Published ones, in the admin's order. The page's own list until the backend answers. */
export async function fetchProjects(): Promise<Project[]> {
  try {
    const res = await fetch(`${API_URL}/api/site-projects?published=1`, { next: { revalidate: 10 } });
    const json = res.ok ? await res.json() : null;
    if (!json?.success || !Array.isArray(json.data)) return PROJECTS;
    return json.data
      .filter((p: Record<string, unknown>) => typeof p.title === "string" && typeof p.image === "string" && p.image)
      .map((p: Record<string, string>) => ({
        title: p.title,
        category: p.category || "",
        location: p.location || "",
        image: p.image,
        imageAlt: p.imageAlt || p.title,
        href: p.href || "/portfolio",
      }));
  } catch {
    return PROJECTS;
  }
}
