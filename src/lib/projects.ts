import registryData from "../../registry/projects.json";
import type { ProjectRecord, ProjectRegistry, ProjectStage } from "@/lib/types";

export const registry = registryData as ProjectRegistry;

export const stageLabels: Record<ProjectStage, string> = {
  planned: "構想",
  setup: "セットアップ中",
  in_progress: "開発中",
  usable: "使える",
  paused: "保留",
  archived: "保管",
};

export function getProjects() {
  return registry.projects;
}

export function getProjectById(id: string) {
  return registry.projects.find((project) => project.id === id) ?? null;
}

export function getProjectIds() {
  return registry.projects.map((project) => ({ id: project.id }));
}

export function getStageCounts() {
  return registry.projects.reduce<Record<ProjectStage, number>>(
    (counts, project) => {
      counts[project.stage] += 1;
      return counts;
    },
    {
      planned: 0,
      setup: 0,
      in_progress: 0,
      usable: 0,
      paused: 0,
      archived: 0,
    }
  );
}

export function getFeaturedProjects() {
  return registry.projects.filter((project) => project.stage === "usable" || project.stage === "in_progress");
}

export function formatGitStatus(project: ProjectRecord) {
  if (!project.git.available) {
    return "repo なし";
  }

  if (project.git.branch) {
    return `${project.git.branch}${project.git.dirty ? " / dirty" : ""}`;
  }

  return project.git.dirty ? "dirty" : "clean";
}
