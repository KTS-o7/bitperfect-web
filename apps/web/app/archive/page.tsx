"use client";

import { useState } from "react";
import { Play, Search } from "lucide-react";
import {
  getArchiveTracks,
  searchArchive,
  toTrack,
  type ArchiveItem,
} from "@bitperfect/shared/sources";
import { useAudioPlayerActions } from "@/contexts/AudioPlayerContext";
import { Header } from "@/components/layout/Header";
import AppLayout from "@/components/layout/AppLayout";

export default function ArchivePage() {
  const { setQueue } = useAudioPlayerActions();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ArchiveItem[]>([]);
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

  const handlePlay = async (item: ArchiveItem) => {
    setLoadingItem(item.id);
    setError(null);
    try {
      const files = await getArchiveTracks(item.id);
      if (files.length === 0) {
        setError(
          `"${item.title}" has no loose FLAC files — the audio is packed in a zip, so it cannot be streamed.`
        );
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
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand">
            Second source
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Internet Archive
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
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
              className="w-full rounded-full border border-foreground/10 bg-foreground/5 py-2.5 pl-10 pr-4 text-sm outline-none transition-colors duration-200 placeholder:text-muted-foreground focus:border-foreground/25 focus:bg-foreground/[0.08]"
            />
          </form>

          {error && (
            <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {error}
            </p>
          )}

          {loading && (
            <p className="mt-6 text-sm text-muted-foreground">Searching…</p>
          )}

          {searched && !loading && results.length === 0 && !error && (
            <p className="mt-6 text-sm text-muted-foreground">
              No FLAC items matched that search.
            </p>
          )}

          <div className="mt-6 space-y-2">
            {results.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-4 rounded-lg bg-foreground/[0.03] p-3 transition-colors duration-200 hover:bg-foreground/[0.07]"
              >
                <img
                  src={item.coverUrl}
                  alt=""
                  className="h-14 w-14 shrink-0 rounded-md object-cover"
                  loading="lazy"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{item.title}</p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {item.artist ?? "Unknown creator"}
                    {item.meta?.year ? ` · ${item.meta.year}` : ""}
                    {item.trackCount
                      ? ` · ${item.trackCount} FLAC ${item.trackCount === 1 ? "track" : "tracks"}`
                      : ""}
                  </p>
                  {item.playable === false && (
                    <p className="mt-1 text-xs text-warning/90">
                      Packed in a zip — not streamable
                    </p>
                  )}
                </div>
                <button
                  onClick={() => handlePlay(item)}
                  disabled={loadingItem === item.id || item.playable === false}
                  className="flex shrink-0 items-center gap-2 rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-background transition-transform duration-200 hover:scale-105 disabled:opacity-50"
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
