"use client";

import { LucideIcon, Music2, Disc, Users, ListMusic } from "lucide-react";

type SearchContentType = "tracks" | "albums" | "artists" | "playlists";

interface Tab {
  id: SearchContentType;
  label: string;
  icon: LucideIcon;
}

interface TabNavigationProps {
  tabs: Tab[];
  activeTab: SearchContentType;
  onTabChange: (tab: SearchContentType) => void;
  onPrefetch?: (tab: "tracks" | "albums" | "artists") => void;
}

export function TabNavigation({ tabs, activeTab, onTabChange, onPrefetch }: TabNavigationProps) {
  return (
    <div className="sticky top-16 z-10 -mx-4 border-b border-foreground/8 bg-background/85 px-4 backdrop-blur-xl">
      <div
        className="no-scrollbar flex items-center gap-2 overflow-x-auto py-3"
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            onMouseEnter={() => {
              if (tab.id !== "playlists" && onPrefetch) {
                onPrefetch(tab.id as "tracks" | "albums" | "artists");
              }
            }}
            className={`
              relative flex-shrink-0
              whitespace-nowrap rounded-full px-4 py-2
              text-sm font-medium
              transition-colors duration-200 outline-none
              ${activeTab === tab.id
                ? "bg-foreground/10 text-foreground"
                : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
              }
            `}
          >
            <span className="flex items-center gap-2">
              <tab.icon className="w-4 h-4 lg:w-3.5 lg:h-3.5" />
              {tab.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
