"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "Home", icon: HomeIcon },
  { href: "/about", label: "Guide", icon: GuideIcon },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-slate-950/85 backdrop-blur-xl"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="mx-auto flex max-w-lg items-center justify-around px-4 py-3">
        {items.map((item) => {
          const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-w-24 flex-col items-center gap-1 rounded-2xl px-4 py-2 text-xs font-semibold transition-all ${
                active
                  ? "bg-amber-500 text-slate-950 shadow-[0_8px_30px_rgba(245,158,11,0.35)]"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Icon />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function HomeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 3l9 7.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 9.75v9.75h13.5V9.75" />
    </svg>
  );
}

function GuideIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.75h.008v.008H12z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 10.5A1.5 1.5 0 0112 9h.75A1.5 1.5 0 0114.25 10.5a1.5 1.5 0 01-.75 1.299L12.75 12.25A1.5 1.5 0 0012 13.549V14.25" />
      <circle cx="12" cy="12" r="9" />
    </svg>
  );
}
