"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, Search } from "lucide-react";
import sitesData from "@/data/sites.json";
import { Header } from "@/components/layout/Header";
import AppLayout from "@/components/layout/AppLayout";

interface Site {
  name: string;
  url: string;
  host: string;
  category: string;
  sub: string;
  description: string;
  tags: string[];
}

const sites = sitesData as Site[];

const CATEGORIES = Array.from(new Set(sites.map((s) => s.category))).sort();

export default function SitesPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [visibleCount, setVisibleCount] = useState(36);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sites.filter((site) => {
      if (category !== "All" && site.category !== category) return false;
      if (!q) return true;
      return `${site.name} ${site.host} ${site.category} ${site.sub} ${site.description} ${site.tags.join(" ")}`
        .toLowerCase()
        .includes(q);
    });
  }, [query, category]);

  const visible = filtered.slice(0, visibleCount);

  const resetPaging = () => setVisibleCount(36);

  return (
    <AppLayout>
      <div className="min-h-screen bg-background text-foreground">
        <Header showBack />

        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand">
                Directory
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight">Sites</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {sites.length} lossless, OST, radio and audio-tool links in one place.
              </p>
            </div>

            <div className="relative w-full md:w-80">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  resetPaging();
                }}
                placeholder="FLAC, Soulseek, OST, radio..."
                className="w-full rounded-full border border-foreground/10 bg-foreground/5 py-2.5 pl-10 pr-4 text-sm outline-none transition-colors duration-200 placeholder:text-muted-foreground focus:border-foreground/25 focus:bg-foreground/[0.08]"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {["All", ...CATEGORIES].map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setCategory(cat);
                  resetPaging();
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors duration-200 ${
                  category === cat
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
                }`}
              >
                {cat}
                <span className="ml-2 opacity-60">
                  {cat === "All"
                    ? sites.length
                    : sites.filter((s) => s.category === cat).length}
                </span>
              </button>
            ))}
          </div>

          <p className="mt-4 text-xs text-muted-foreground">
            Showing {filtered.length} of {sites.length}
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((site) => (
              <a
                key={site.url + site.name}
                href={site.url}
                target="_blank"
                rel="noreferrer noopener"
                className="group flex flex-col rounded-lg bg-foreground/[0.03] p-4 transition-colors duration-200 hover:bg-foreground/[0.07]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-semibold">{site.name}</h2>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {site.host}
                    </p>
                  </div>
                  <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground/50 transition-colors duration-200 group-hover:text-foreground" />
                </div>

                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {site.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {Array.from(new Set([site.sub, ...site.tags.slice(0, 2)])).map(
                    (tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-foreground/[0.07] px-2 py-0.5 text-xs text-muted-foreground"
                      >
                        {tag}
                      </span>
                    )
                  )}
                </div>
              </a>
            ))}
          </div>

          {visibleCount < filtered.length && (
            <div className="mt-8 flex justify-center">
              <button
                onClick={() => setVisibleCount((count) => count + 36)}
                className="border border-foreground/25 px-6 py-3 text-xs font-mono uppercase tracking-[0.2em] transition-colors duration-200 hover:bg-foreground hover:text-background"
              >
                Load more ({filtered.length - visibleCount} remaining)
              </button>
            </div>
          )}

          {filtered.length === 0 && (
            <p className="py-16 text-center text-sm text-muted-foreground">
              Nothing matches that search.
            </p>
          )}

          <p className="mt-10 border-t border-foreground/8 pt-6 text-xs leading-relaxed text-muted-foreground/70">
            Directory links are provided as-is. Some require an account, some are
            unofficial. Check the terms of each site before you use it.
          </p>
        </div>
      </div>
    </AppLayout>
  );
}
