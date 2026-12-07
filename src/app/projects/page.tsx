import type { Metadata } from "next";
import { fetchPageSeo, buildMetadata, AdvancedSeoTags } from "@/lib/seo";
import ProjectsView from "@/components/pages/Projects";
import { fetchProjects } from "@/lib/projects";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await fetchPageSeo("/projects");
  return buildMetadata(seo);
}

export default async function Page() {
  const [seo, projects] = await Promise.all([fetchPageSeo("/projects"), fetchProjects()]);
  return (
    <>
      <AdvancedSeoTags seo={seo} />
      <ProjectsView projects={projects} />
    </>
  );
}
