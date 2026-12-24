"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AudioLines, Disc, Globe, Home, Library, Settings } from "lucide-react";
import { ComponentType } from "react";

interface NavItem {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/", icon: Home },
  { label: "Archive", href: "/archive", icon: Disc },
  { label: "Sites", href: "/sites", icon: Globe },
  { label: "Library", href: "/library", icon: Library },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname?.startsWith(href);

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-foreground/8 bg-sidebar/70 backdrop-blur-xl lg:flex">
      <div className="px-5 pb-6 pt-7">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-background">
            <AudioLines className="h-4 w-4" />
          </span>
          <span className="text-sm font-semibold tracking-tight">bitperfect</span>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-200 ${
                active
                  ? "bg-foreground/10 text-foreground"
                  : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
              }`}
            >
              <Icon
                className={`h-5 w-5 shrink-0 ${active ? "text-brand" : ""}`}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="px-6 pb-6 pt-4">
        <p className="text-xs leading-relaxed text-muted-foreground">
          Lossless audio, ad-free.
        </p>
      </div>
    </aside>
  );
}
