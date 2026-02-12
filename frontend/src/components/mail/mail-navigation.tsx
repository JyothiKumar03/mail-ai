"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, Settings, Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";

const navItems = [
  { label: "Mail", href: "/mail", icon: Mail },
  { label: "Settings", href: "/mail/settings", icon: Settings }
];

export const MailNavigation = () => {
  const pathname = usePathname();

  return (
    <aside className="flex min-h-screen flex-col items-center gap-6 border-r border-border/70 bg-white/80 px-3 py-6 text-foreground shadow-[0_0_60px_rgba(244,114,182,0.08)] backdrop-blur">
      <Link
        href="/mail"
        className="flex h-11 w-11 items-center justify-center rounded-xl bg-pink-500/10 text-pink-600"
        aria-label="Mail AI"
      >
        <Sparkles className="h-6 w-6" />
      </Link>

      <nav className="flex flex-1 flex-col items-center gap-2">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex h-12 w-12 flex-col items-center justify-center gap-1 rounded-xl border border-transparent text-[10px] font-medium transition",
                isActive
                  ? "border-pink-200 bg-pink-100/80 text-pink-600 shadow-sm"
                  : "text-muted-foreground hover:border-pink-200/70 hover:bg-pink-50/80 hover:text-pink-500"
              )}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="rounded-xl border border-pink-100 bg-pink-50/70 px-2 py-1 text-center text-[9px] uppercase tracking-[0.2em] text-pink-400">
        Mail AI
      </div>
    </aside>
  );
};
