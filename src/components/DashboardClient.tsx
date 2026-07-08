"use client";

import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { formatGitStatus, stageLabels } from "@/lib/projects";
import type { ProjectRecord, ProjectStage } from "@/lib/types";

interface DashboardClientProps {
  generatedAt: string;
  projects: ProjectRecord[];
  stageCounts: Record<ProjectStage, number>;
}

const kindLabels: Record<ProjectRecord["kind"], string> = {
  "web-app": "Web / PWA",
  "local-tool": "Local Tool",
  service: "Service",
  library: "Library",
};

export default function DashboardClient({
  generatedAt,
  projects,
  stageCounts,
}: DashboardClientProps) {
  const [query, setQuery] = useState("");
  const [stageFilter, setStageFilter] = useState<"all" | ProjectStage>("all");

  const deferredQuery = useDeferredValue(query.trim().toLowerCase());
  const filteredProjects = projects.filter((project) => {
    const matchesStage = stageFilter === "all" || project.stage === stageFilter;
    const haystack = [
      project.name,
      project.summary,
      project.description ?? "",
      project.tags.join(" "),
      project.kind,
      project.sourcePathLabel,
    ]
      .join(" ")
      .toLowerCase();

    const matchesQuery = deferredQuery.length === 0 || haystack.includes(deferredQuery);
    return matchesStage && matchesQuery;
  });

  return (
    <div className="space-y-3">
      <section className="app-panel px-3 py-3 sm:px-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="label-eyebrow text-slate-500">Project Workbench</p>
            <h1 className="mt-1 text-xl font-semibold tracking-tight text-slate-950 sm:text-2xl">
              プロジェクト一覧
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              updated {new Date(generatedAt).toLocaleString("ja-JP")}
            </p>
          </div>

          <div className="grid grid-cols-4 gap-1.5 sm:min-w-80">
            <StatChip label="All" value={projects.length} />
            <StatChip label="Usable" value={stageCounts.usable} />
            <StatChip label="Dev" value={stageCounts.in_progress} />
            <StatChip label="Hold" value={stageCounts.paused} />
          </div>
        </div>
      </section>

      <section className="app-panel p-3">
        <label className="block">
          <span className="sr-only">検索</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="検索: 名前、タグ、説明、フォルダ"
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </label>

        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-0.5">
          <StageFilter
            label="すべて"
            active={stageFilter === "all"}
            onClick={() => setStageFilter("all")}
          />
          {(Object.keys(stageLabels) as ProjectStage[]).map((stage) => (
            <StageFilter
              key={stage}
              label={stageLabels[stage]}
              active={stageFilter === stage}
              onClick={() => setStageFilter(stage)}
            />
          ))}
        </div>
      </section>

      <section className="app-panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2">
          <h2 className="text-sm font-semibold text-slate-900">Projects</h2>
          <p className="text-xs text-slate-500">{filteredProjects.length}件</p>
        </div>

        <div className="hidden grid-cols-[minmax(0,1.15fr)_7rem_6.5rem_minmax(0,1.4fr)_5rem] gap-3 border-b border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500 sm:grid">
          <span>name</span>
          <span>stage</span>
          <span>type</span>
          <span>summary</span>
          <span className="text-right">git</span>
        </div>

        <div className="divide-y divide-slate-200">
          {filteredProjects.map((project) => (
            <ProjectRow key={project.id} project={project} />
          ))}
        </div>

        {filteredProjects.length === 0 && (
          <div className="px-3 py-8 text-center text-sm text-slate-500">
            条件に合うプロジェクトはありません。
          </div>
        )}
      </section>
    </div>
  );
}

function StatChip({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1.5 text-right">
      <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">{label}</p>
      <p className="text-base font-semibold tabular-nums text-slate-950">{value}</p>
    </div>
  );
}

function ProjectRow({ project }: { project: ProjectRecord }) {
  const gitStatus = formatGitStatus(project);

  return (
    <Link
      href={`/projects/${project.id}`}
      className="block px-3 py-3 transition hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
    >
      <div className="grid gap-2 sm:grid-cols-[minmax(0,1.15fr)_7rem_6.5rem_minmax(0,1.4fr)_5rem] sm:items-center sm:gap-3">
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2 sm:block">
            <h3 className="truncate text-sm font-semibold text-slate-950">{project.name}</h3>
            <span className={`status-pill status-${project.stage} shrink-0 sm:hidden`}>
              {stageLabels[project.stage]}
            </span>
          </div>
          <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-slate-600 sm:hidden">
            {project.summary}
          </p>
        </div>

        <span className={`status-pill status-${project.stage} hidden w-fit sm:inline-flex`}>
          {stageLabels[project.stage]}
        </span>

        <span className="hidden truncate text-xs text-slate-500 sm:block">
          {kindLabels[project.kind]}
        </span>

        <p className="hidden truncate text-xs text-slate-600 sm:block">{project.summary}</p>

        <span className="hidden truncate text-right text-xs text-slate-500 sm:block">{gitStatus}</span>
      </div>

      <div className="mt-1 flex items-center justify-between gap-3 text-xs text-slate-500 sm:hidden">
        <span>{kindLabels[project.kind]}</span>
        <span className="truncate text-right">{gitStatus}</span>
      </div>
    </Link>
  );
}

function StageFilter({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition ${
        active
          ? "border-slate-950 bg-slate-950 text-white"
          : "border-slate-300 bg-white text-slate-600 hover:border-slate-500 hover:text-slate-950"
      }`}
    >
      {label}
    </button>
  );
}
