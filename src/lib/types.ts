export type ProjectKind = "web-app" | "local-tool" | "service" | "library";

export type ProjectStage =
  | "planned"
  | "setup"
  | "in_progress"
  | "usable"
  | "paused"
  | "archived";

export type EntryPointKind = "url" | "path";

export interface ProjectEntryPoint {
  label: string;
  kind: EntryPointKind;
  target: string;
}

export interface ProjectCommand {
  label: string;
  command: string;
}

export interface ProjectLink {
  label: string;
  kind: "path" | "doc" | "url";
  target: string;
}

export interface ProjectUsage {
  primaryMode: string;
  entrypoints: ProjectEntryPoint[];
  quickStart: string[];
  commands?: ProjectCommand[];
}

export interface ProjectDevelopment {
  currentState: string;
  nextStep: string;
}

export interface ProjectGitSnapshot {
  available: boolean;
  branch: string | null;
  dirty: boolean;
  lastCommitAt: string | null;
}

export interface ProjectRecord {
  schemaVersion: number;
  id: string;
  name: string;
  kind: ProjectKind;
  stage: ProjectStage;
  summary: string;
  description?: string;
  platforms: string[];
  tags: string[];
  usage: ProjectUsage;
  development: ProjectDevelopment;
  links?: ProjectLink[];
  sourcePathLabel: string;
  metadataUpdatedAt: string;
  hasGitHubRepo: boolean;
  repoUrl: string | null;
  visibility: "public" | "local-only";
  git: ProjectGitSnapshot;
}

export interface ProjectRegistry {
  generatedAt: string;
  projectCount: number;
  projects: ProjectRecord[];
}
