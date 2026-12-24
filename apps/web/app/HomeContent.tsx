"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  getArchiveHighlights,
  getArchiveTracks,
  toTrack,
  type ArchiveItem,
} from "@bitperfect/shared/sources";
import { SearchBar } from "@/components/search/SearchBar";
import { SearchResults } from "@/components/search/SearchResults";
import { MobileSearchHeader } from "@/components/mobile/MobileSearchHeader";
import { Header } from "@/components/layout/Header";
import AppLayout from "@/components/layout/AppLayout";
import { Shelf } from "@/components/home/Shelf";
import { ShelfCard } from "@/components/home/ShelfCard";
import { useSearch } from "@/hooks/useSearch";
import { usePersistence } from "@/contexts/PersistenceContext";
import { useAudioPlayerActions } from "@/contexts/AudioPlayerContext";
import { getCoverUrl } from "@/lib/api/utils";
import sitesData from "@/data/sites.json";

interface SiteEntry {
  name: string;
  url: string;
  host: string;
  category: string;
  sub: string;
  description: string;
}

export function HomeContent() {
  const {
    tracks,
    albums,
    artists,
    searchMetadata,
    isLoading,
    currentTab,
    handleSearch,
    handleTabChange,
    hasNextPage,
    isFetchingMore,
    fetchNextPage,
    prefetchTab,
  } = useSearch();

  const { savedAlbums, playlists, history } = usePersistence();
  const { setQueue } = useAudioPlayerActions();

  const [hasSearched, setHasSearched] = useState(false);
  const [highlights, setHighlights] = useState<ArchiveItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    getArchiveHighlights({ limit: 10 })
      .then((items) => {
        // Only the items with loose FLAC files can actually be played.
        if (!cancelled) setHighlights(items.filter((item) => item.playable !== false));
      })
      .catch(() => {
        // The archive is a bonus shelf: stay quiet if it is unreachable.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSearchWithTracking = (query: string) => {
    handleSearch(query);
    setHasSearched(true);
  };

  const hasResults =
    tracks.length > 0 || albums.length > 0 || artists.length > 0;
  const showResults = hasResults || isLoading;

  const recentTracks = useMemo(() => history.slice(0, 10), [history]);

  const libraryCards = useMemo(
    () => [
      ...playlists.map((playlist) => ({
        id: playlist.id,
        title: playlist.name,
        subtitle: `${playlist.trackIds?.length ?? 0} tracks`,
        coverUrl: undefined as string | undefined,
      })),
      ...savedAlbums.map((album) => ({
        id: `album-${album.id}`,
        title: album.title,
        subtitle: album.artist?.name ?? "Album",
        coverUrl: album.cover ? getCoverUrl(album.cover, "320") : undefined,
      })),
    ],
    [playlists, savedAlbums]
  );

  const siteCards = useMemo(() => {
    const sites = sitesData as SiteEntry[];
    const wanted = [
      "Lossless & FLAC",
      "Anime & Game OST",
      "Underground Radio",
      "AI Stems & Production",
    ];
    return wanted
      .map((category) => sites.find((site) => site.category === category))
      .filter((site): site is SiteEntry => Boolean(site));
  }, []);

  const playArchiveItem = async (item: ArchiveItem) => {
    try {
      const files = await getArchiveTracks(item.id);
      if (files.length === 0) return;
      await setQueue(
        files.map((file) => toTrack(file, "archive")),
        0
      );
    } catch {
      // Ignore: the player shows the previous track if loading fails.
    }
  };

  return (
    <AppLayout>
      {/* Mobile only — sticky search */}
      <div className="block lg:hidden">
        <MobileSearchHeader
          onSearch={handleSearchWithTracking}
          isLoading={isLoading}
        />
      </div>

      {/* Desktop only — top bar with the compact search */}
      {showResults && (
        <div className="hidden lg:block">
          <Header>
            <SearchBar
              onSearch={handleSearchWithTracking}
              isLoading={isLoading}
            />
          </Header>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <AnimatePresence mode="wait">
          {showResults ? (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
            >
              <SearchResults
                tracks={tracks}
                albums={albums}
                artists={artists}
                contentType={currentTab}
                isLoading={isLoading}
                totalNumberOfItems={searchMetadata?.totalNumberOfItems}
                offset={searchMetadata?.offset}
                limit={searchMetadata?.limit}
                onTabChange={handleTabChange}
                hasNextPage={hasNextPage}
                isFetchingMore={isFetchingMore}
                onLoadMore={fetchNextPage}
                prefetchTab={prefetchTab}
              />
            </motion.div>
          ) : (
            <motion.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {/* Hero */}
              <section className="pb-2 pt-10 text-center sm:pt-16">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand">
                  Hi-Fi music
                </p>
                <h1 className="mx-auto mt-3 max-w-2xl text-3xl font-bold tracking-tight sm:text-5xl">
                  Lossless sound, no paywalls.
                </h1>
                <p className="mx-auto mt-3 max-w-lg text-sm text-muted-foreground">
                  Search the hi-fi API, pull lossless releases from the Internet
                  Archive, and keep every playlist on your own device.
                </p>
                <div className="mx-auto mt-7 max-w-2xl">
                  <SearchBar
                    onSearch={handleSearchWithTracking}
                    isLoading={isLoading}
                    size="lg"
                    placeholder="What do you want to listen to?"
                  />
                </div>
              </section>

              {/* Shelves */}
              {recentTracks.length > 0 && (
                <Shelf title="Jump back in">
                  {recentTracks.map((track) => (
                    <ShelfCard
                      key={`${track.id}-${track.source ?? "api"}`}
                      title={track.title}
                      subtitle={track.artist?.name ?? "Unknown artist"}
                      coverUrl={
                        track.album?.cover
                          ? getCoverUrl(track.album.cover, "320")
                          : undefined
                      }
                      onPlay={() => setQueue([track], 0)}
                    />
                  ))}
                </Shelf>
              )}

              {libraryCards.length > 0 && (
                <Shelf title="Your library" href="/library">
                  {libraryCards.map((card) => (
                    <ShelfCard
                      key={card.id}
                      title={card.title}
                      subtitle={card.subtitle}
                      coverUrl={card.coverUrl}
                      href="/library"
                    />
                  ))}
                </Shelf>
              )}

              {highlights.length > 0 && (
                <Shelf title="Lossless on the Internet Archive" href="/archive">
                  {highlights.map((item) => (
                    <ShelfCard
                      key={item.id}
                      title={item.title}
                      subtitle={
                        item.trackCount
                          ? `${item.trackCount} FLAC tracks · ${item.artist ?? "Internet Archive"}`
                          : item.artist ?? "Internet Archive"
                      }
                      coverUrl={item.coverUrl}
                      onPlay={() => playArchiveItem(item)}
                    />
                  ))}
                </Shelf>
              )}

              <Shelf title="Sites we track" href="/sites">
                {siteCards.map((site) => (
                  <ShelfCard
                    key={site.host}
                    title={site.category}
                    subtitle={site.description}
                    href="/sites"
                  />
                ))}
              </Shelf>

              {hasSearched && (
                <p className="pb-6 pt-8 text-center text-xs text-muted-foreground">
                  No results for that search.
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}
