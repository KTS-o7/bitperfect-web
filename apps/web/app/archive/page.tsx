"use client";

import { useState } from "react";
import { Play, Search } from "lucide-react";
import {
  getArchiveTracks,
  searchArchive,
  toTrack,
  type SourceItem,
} from "@bitperfect/shared/sources";
import { useAudioPlayerActions } from "@/contexts/AudioPlayerContext";
import { Header } from "@/components/layout/Header";
import AppLayout from "@/components/layout/AppLayout";

export default function ArchivePage() {
  const { setQueue } = useAudioPlayerActions();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SourceItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingItem, setLoadingItem] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    setLoading(true);
    setError(null);
    setSearched(true);
    try {
      const items = await searchArchive(trimmed, { limit: 24 });
      setResults(items);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not reach the Internet Archive"
      );
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePlay = async (item: SourceItem) => {
    setLoadingItem(item.id);
    setError(null);
    try {
      const files = await getArchiveTracks(item.id);
      if (files.length === 0) {
        setError(`"${item.title}" has no directly streamable FLAC files.`);
        return;
      }
      const tracks = files.map((file) => toTrack(file, "archive"));
      await setQueue(tracks, 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load that item");
    } finally {
      setLoadingItem(null);
    }
  };

  return (
    <AppLayout>
      <div className="min-h-screen bg-background text-foreground">
        <Header showBack />

        <div className="max-w-6xl mx-auto px-6 py-8">
          <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-foreground/40">
            Second source
          </p>
          <h1 className="mt-2 text-3xl font-medium">Internet Archive</h1>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-foreground/50">
            A second source that does not depend on the hi-fi API mirrors being
            online. Archive items with real FLAC files stream straight from
            archive.org. No account, no key.
          </p>

          <form onSubmit={handleSearch} className="relative mt-6 w-full md:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Album, artist or track"
              className="w-full border border-foreground/15 bg-foreground/[0.02] py-2.5 pl-10 pr-4 text-sm outline-none transition-colors focus:border-foreground/40"
            />
          </form>

          {error && (
            <p className="mt-4 border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-400">
              {error}
            </p>
          )}

          {loading && (
            <p className="mt-6 text-[10px] font-mono uppercase tracking-[0.2em] text-foreground/40">
              Searching…
            </p>
          )}

          {searched && !loading && results.length === 0 && !error && (
            <p className="mt-6 text-xs text-foreground/40">
              No FLAC items matched that search.
            </p>
          )}

          <div className="mt-6 space-y-2">
            {results.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-4 border border-foreground/10 bg-foreground/[0.02] p-3 transition-colors hover:border-foreground/30"
              >
                <img
                  src={item.coverUrl}
                  alt=""
                  className="h-14 w-14 shrink-0 object-cover"
                  loading="lazy"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.title}</p>
                  <p className="mt-0.5 truncate text-[11px] text-foreground/50">
                    {item.artist ?? "Unknown creator"}
                    {item.meta?.year ? ` · ${item.meta.year}` : ""}
                  </p>
                </div>
                <button
                  onClick={() => handlePlay(item)}
                  disabled={loadingItem === item.id}
                  className="flex shrink-0 items-center gap-2 border border-foreground/20 px-4 py-2 text-[10px] font-mono uppercase tracking-[0.15em] transition-colors hover:bg-foreground hover:text-background disabled:opacity-50"
                >
                  <Play className="h-3.5 w-3.5" />
                  {loadingItem === item.id ? "Loading" : "Play"}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
