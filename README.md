# Project Workbench

開発中プロジェクトとローカルツールの進捗、使い方、入口をスマホから確認するための PWA。

## Stack

- Next.js 16.2.3
- React 19.2.4
- Tailwind CSS v4
- `@ducanh2912/next-pwa`
- Vercel 想定

## What it does

- 各プロジェクト直下の `project-status.json` を source of truth として扱う
- ローカルの sync script で `registry/projects.json` を生成する
- Vercel 上の PWA は registry を読むだけにして、安全にスマホ公開する
- 一覧、詳細、タグ/状態検索、使い方、入口、GitHub repo 導線をまとめて表示する

## Local workflow

```powershell
npm install
npm run sync:projects
npm run dev
```

LAN でスマホ確認するとき:

```powershell
npm run dev:lan
```

## Registry sync

`project-workbench.config.json` に走査対象ルートと除外フォルダを定義している。

```powershell
npm run sync:projects
```

これで:

- `C:\Users\USER`
- `C:\Users\USER\Downloads`

配下の `project-status.json / yaml` を集めて、`registry/projects.json` を更新する。

## Deploy flow

1. GitHub repo `project-workbench` を作成
2. このディレクトリを push
3. Vercel に接続
4. `registry/projects.json` を更新して push するたびに本番更新

## Commands

```powershell
npm run lint
npm run build
npm run start
```
