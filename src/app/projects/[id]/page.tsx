import Link from "next/link";
import { notFound } from "next/navigation";
import { formatGitStatus, getProjectById, getProjectIds, stageLabels } from "@/lib/projects";

export function generateStaticParams() {
  return getProjectIds();
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = getProjectById(id);

  if (!project) {
    notFound();
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-card hover:border-amber-300 hover:text-slate-950"
        >
          ← 一覧へ戻る
        </Link>
        <span className={`status-pill status-${project.stage}`}>
          {stageLabels[project.stage]}
        </span>
      </div>

      <section className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-card sm:p-6">
        <p className="label-eyebrow text-amber-700">
          {project.kind === "web-app" ? "Web / PWA" : "Local Tool"}
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
          {project.name}
        </h1>
        <p className="mt-3 text-base leading-7 text-slate-700">{project.summary}</p>
        <p className="mt-3 text-sm leading-7 text-slate-500">
          {project.description ?? project.development.currentState}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600"
            >
              #{tag}
            </span>
          ))}
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-card">
          <p className="label-eyebrow text-slate-500">How To Use</p>
          <p className="mt-2 text-sm leading-7 text-slate-700">{project.usage.primaryMode}</p>
          <ol className="mt-4 space-y-2 pl-5 text-sm leading-7 text-slate-700">
            {project.usage.quickStart.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>

        <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-card">
          <p className="label-eyebrow text-slate-500">Current State</p>
          <p className="mt-2 text-sm leading-7 text-slate-700">{project.development.currentState}</p>
          <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
            Next Step
          </p>
          <p className="mt-2 text-sm leading-7 text-slate-700">{project.development.nextStep}</p>
        </section>

        <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-card">
          <p className="label-eyebrow text-slate-500">Entrypoints</p>
          <ul className="mt-3 space-y-3">
            {project.usage.entrypoints.map((entryPoint) => (
              <li key={`${entryPoint.kind}:${entryPoint.target}`} className="rounded-2xl bg-card-soft p-3">
                <p className="text-sm font-bold text-slate-900">{entryPoint.label}</p>
                <p className="mt-1 break-all font-mono text-xs text-slate-600">{entryPoint.target}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-card">
          <p className="label-eyebrow text-slate-500">Commands</p>
          <ul className="mt-3 space-y-3">
            {(project.usage.commands ?? []).map((command) => (
              <li key={command.command} className="rounded-2xl bg-slate-950 p-3 text-white">
                <p className="text-sm font-bold">{command.label}</p>
                <p className="mt-1 break-all font-mono text-xs text-slate-300">{command.command}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-card">
          <p className="label-eyebrow text-slate-500">Registry Metadata</p>
          <dl className="mt-3 space-y-3 text-sm">
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                source
              </dt>
              <dd className="mt-1 break-all text-slate-700">{project.sourcePathLabel}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                visibility
              </dt>
              <dd className="mt-1 text-slate-700">{project.visibility}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                git
              </dt>
              <dd className="mt-1 text-slate-700">{formatGitStatus(project)}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                metadata updated
              </dt>
              <dd className="mt-1 text-slate-700">
                {new Date(project.metadataUpdatedAt).toLocaleString("ja-JP")}
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-card">
          <p className="label-eyebrow text-slate-500">Links</p>
          <ul className="mt-3 space-y-3">
            {project.repoUrl && (
              <li className="rounded-2xl border border-amber-200 bg-amber-50 p-3">
                <p className="text-sm font-bold text-slate-900">GitHub Repository</p>
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-block break-all text-xs font-semibold text-amber-700 hover:text-amber-900"
                >
                  {project.repoUrl}
                </a>
              </li>
            )}

            {(project.links ?? []).map((link) => (
              <li key={`${link.kind}:${link.target}`} className="rounded-2xl bg-card-soft p-3">
                <p className="text-sm font-bold text-slate-900">{link.label}</p>
                <p className="mt-1 break-all font-mono text-xs text-slate-600">{link.target}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
