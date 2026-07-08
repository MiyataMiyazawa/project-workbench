import DashboardClient from "@/components/DashboardClient";
import { getProjects, getStageCounts, registry } from "@/lib/projects";

export default function HomePage() {
  return (
    <DashboardClient
      generatedAt={registry.generatedAt}
      projects={getProjects()}
      stageCounts={getStageCounts()}
    />
  );
}
