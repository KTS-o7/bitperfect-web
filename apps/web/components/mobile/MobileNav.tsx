"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Disc, Globe, Home, Library, Search, Settings } from "lucide-react";
import { ComponentType } from "react";

interface Tab {
  id: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  href: string;
}

const tabs: Tab[] = [
  { id: "search", label: "Search", icon: Search, href: "/" },
  { id: "archive", label: "Archive", icon: Disc, href: "/archive" },
  { id: "sites", label: "Sites", icon: Globe, href: "/sites" },
  { id: "library", label: "Library", icon: Library, href: "/library" },
  { id: "settings", label: "Settings", icon: Settings, href: "/settings" },
];

export function MobileNav() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-foreground/8 bg-background/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
      aria-label="Primary"
    >
      <div className="mx-auto flex max-w-lg items-stretch justify-between px-2 py-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = isActive(tab.href);
          return (
            <Link
              key={tab.id}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-1 flex-col items-center gap-1 rounded-lg px-1 py-1.5 transition-colors duration-200 ${
                active ? "text-foreground" : "text-muted-foreground"
              }`}
            >
              <Icon
                className={`h-[22px] w-[22px] transition-colors duration-200 ${
                  active ? "text-brand" : ""
                }`}
              />
              <span className="text-xs font-medium">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
