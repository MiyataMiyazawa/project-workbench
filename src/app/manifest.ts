import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Project Workbench",
    short_name: "Workbench",
    description: "開発中プロジェクトとローカルツールの進捗、使い方、入口をスマホから確認するためのPWA",
    start_url: "/",
    display: "standalone",
    background_color: "#fffaf4",
    theme_color: "#f59e0b",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
