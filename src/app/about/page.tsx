import { registry } from "@/lib/projects";

export default function AboutPage() {
  return (
    <div className="space-y-5">
      <section className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-card sm:p-6">
        <p className="label-eyebrow text-amber-700">Guide</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950">
          どう運用するか
        </h1>
        <p className="mt-3 text-sm leading-7 text-slate-700">
          `project-workbench` は、各プロジェクト直下に置いた `project-status.json` を
          ローカルで集約し、その結果だけを GitHub / Vercel に載せる。Vercel 上のPWAは
          `registry/projects.json` を読むだけなので、ローカルPCの絶対パスや秘密情報を直接公開しない。
        </p>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <article className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-card">
          <p className="label-eyebrow text-slate-500">Sync Flow</p>
          <ol className="mt-3 space-y-2 pl-5 text-sm leading-7 text-slate-700">
            <li>各プロジェクトで `project-status.json` を更新する</li>
            <li>`project-workbench` で `npm run sync:projects` を実行する</li>
            <li>`registry/projects.json` の差分を確認して commit / push する</li>
            <li>Vercel が本番を更新し、スマホから最新状態を見られる</li>
          </ol>
        </article>

        <article className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-card">
          <p className="label-eyebrow text-slate-500">Current Registry</p>
          <dl className="mt-3 space-y-3 text-sm">
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                project count
              </dt>
              <dd className="mt-1 text-slate-700">{registry.projectCount}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                generated at
              </dt>
              <dd className="mt-1 text-slate-700">
                {new Date(registry.generatedAt).toLocaleString("ja-JP")}
              </dd>
            </div>
          </dl>
        </article>

        <article className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-card xl:col-span-2">
          <p className="label-eyebrow text-slate-500">Recommended Commands</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {[
              "npm install",
              "npm run sync:projects",
              "npm run dev",
              "npm run build",
            ].map((command) => (
              <div key={command} className="rounded-2xl bg-slate-950 p-3 text-white">
                <p className="break-all font-mono text-sm">{command}</p>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}
