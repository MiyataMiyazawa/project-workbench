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

  const featuredProjects = projects.filter(
    (project) => project.stage === "usable" || project.stage === "in_progress"
  );

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[28px] border border-amber-200/15 bg-slate-950 px-5 py-6 text-white shadow-hero sm:px-7">
        <div className="absolute" />
        <p className="label-eyebrow text-amber-200/80">project radar</p>
        <h1 className="mt-2 text-4xl font-black tracking-tight brand-text sm:text-5xl">
          Project Workbench
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-200/80 sm:text-base">
          開発中のもの、今すぐ使えるもの、使い方を忘れがちなローカルツールをひとまとめにする
          PWA。`project-status` を更新しておけば、スマホから現在地をすぐ見返せる。
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <MetricCard label="全プロジェクト" value={String(projects.length)} />
          <MetricCard label="使える" value={String(stageCounts.usable)} />
          <MetricCard label="開発中" value={String(stageCounts.in_progress)} />
          <MetricCard label="保留" value={String(stageCounts.paused)} />
        </div>

        <p className="mt-4 text-xs text-slate-300/75">
          registry updated: {new Date(generatedAt).toLocaleString("ja-JP")}
        </p>
      </section>

      <section className="rounded-[24px] border border-white/10 bg-white/70 p-4 shadow-card backdrop-blur sm:p-5">
        <label className="block">
          <span className="label-eyebrow">search</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="名前、タグ、説明、フォルダ名で検索"
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-100"
          />
        </label>

        <div className="mt-4 flex flex-wrap gap-2">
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

      {deferredQuery.length === 0 && stageFilter === "all" && featuredProjects.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="label-eyebrow">featured</p>
              <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">
                今見たいもの
              </h2>
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {featuredProjects.slice(0, 2).map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="group rounded-[24px] border border-slate-200 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-card-hover"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="label-eyebrow">{kindLabels[project.kind]}</p>
                    <h3 className="mt-1 text-xl font-black tracking-tight text-slate-950">
                      {project.name}
                    </h3>
                  </div>
                  <span className={`status-pill status-${project.stage}`}>
                    {stageLabels[project.stage]}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-600">{project.summary}</p>
                <p className="mt-3 text-xs text-slate-500">next: {project.development.nextStep}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="label-eyebrow">projects</p>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">
              {filteredProjects.length}件
            </h2>
          </div>
          <p className="text-xs text-slate-500">source of truth: each `project-status.json`</p>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((project) => (
            <article
              key={project.id}
              className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-card"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="label-eyebrow">{kindLabels[project.kind]}</p>
                  <h3 className="mt-1 text-xl font-black tracking-tight text-slate-950">
                    {project.name}
                  </h3>
                </div>
                <span className={`status-pill status-${project.stage}`}>
                  {stageLabels[project.stage]}
                </span>
              </div>

              <p className="mt-3 text-sm leading-6 text-slate-700">{project.summary}</p>
              <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">
                {project.description ?? project.development.currentState}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {project.tags.slice(0, 5).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              <dl className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-sm">
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                    source
                  </dt>
                  <dd className="mt-1 break-all text-slate-700">{project.sourcePathLabel}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                    git
                  </dt>
                  <dd className="mt-1 text-slate-700">{formatGitStatus(project)}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                    next
                  </dt>
                  <dd className="mt-1 text-slate-700">{project.development.nextStep}</dd>
                </div>
              </dl>

              <div className="mt-5 flex items-center justify-between gap-3">
                <Link
                  href={`/projects/${project.id}`}
                  className="rounded-full bg-slate-950 px-4 py-2 text-sm font-bold text-white transition hover:bg-amber-500 hover:text-slate-950"
                >
                  詳細を見る
                </Link>
                {project.repoUrl ? (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-amber-700 hover:text-amber-900"
                  >
                    GitHub →
                  </a>
                ) : (
                  <span className="text-xs text-slate-400">local only</span>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/8 px-4 py-3">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-300">
        {label}
      </p>
      <p className="mt-2 text-3xl font-black tracking-tight">{value}</p>
    </div>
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
      className={`rounded-full border px-3 py-2 text-xs font-semibold transition ${
        active
          ? "border-amber-500 bg-amber-500 text-slate-950"
          : "border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:text-slate-950"
      }`}
    >
      {label}
    </button>
  );
}
