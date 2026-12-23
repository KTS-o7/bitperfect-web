"use client";

import {
  useAudioPlayer,
  useAudioPlayerActions,
  usePlaybackState,
  useQueue,
} from "@/contexts/AudioPlayerContext";
import { formatTime, getTrackTitle, getTrackArtists, getCoverUrl } from "@/lib/api/utils";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  ListMusic,
  Music2,
  Maximize2,
  Heart,
  Download,
  Loader2,
} from "lucide-react";
import { usePersistence } from "@/contexts/PersistenceContext";
import { useDownload } from "@/hooks/useDownload";
import React, {
  useRef,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import dynamic from "next/dynamic";

const Queue = dynamic(
  () => import("./Queue").then((mod) => ({ default: mod.Queue })),
  {
    loading: () => null,
    ssr: false,
  },
);

const FullscreenPlayer = dynamic(
  () =>
    import("./FullscreenPlayer").then((mod) => ({
      default: mod.FullscreenPlayer,
    })),
  {
    loading: () => null,
    ssr: false,
  },
);

const FullscreenLyrics = dynamic(
  () =>
    import("./FullscreenLyrics").then((mod) => ({
      default: mod.FullscreenLyrics,
    })),
  {
    loading: () => null,
    ssr: false,
  },
);

const StatsForNerds = dynamic(
  () =>
    import("./StatsForNerds").then((mod) => ({ default: mod.StatsForNerds })),
  {
    loading: () => null,
    ssr: false,
  },
);
import Image from "next/image";
import { QualityBadge } from "./QualityBadge";

export function AudioPlayer() {
  const { isPlaying, currentTime, duration, volume, isMuted } =
    usePlaybackState();
  const { currentTrack, queue, shuffleActive, repeatMode, currentQuality } =
    useQueue();

  const {
    togglePlayPause,
    playNext,
    playPrev,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    toggleRepeat,
    setIsStatsOpen,
  } = useAudioPlayerActions();

  const {
    isStatsOpen,
    lyrics,
    currentLineIndex,
    isLoadingLyrics: lyricsLoading,
    lyricsError,
    hasLyrics,
  } = useAudioPlayer();

  const { toggleLikeTrack, isLiked } = usePersistence();
  const liked = currentTrack ? isLiked(currentTrack.id) : false;
  const { downloadTrack, isDownloading, downloadingTrackId } = useDownload();
  const isCurrentDownloading = currentTrack ? isDownloading && downloadingTrackId === currentTrack.id : false;

  const progressBarRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isQueueOpen, setIsQueueOpen] = useState(false);
  const [isLyricsOpen, setIsLyricsOpen] = useState(false);
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);

  const formattedCurrentTime = useMemo(
    () => formatTime(currentTime),
    [currentTime],
  );

  const formattedDuration = useMemo(() => formatTime(duration), [duration]);

  const getCoverUrlFn = useCallback(() => {
    const coverId = currentTrack?.album?.cover;
    if (!coverId) return null;
    return getCoverUrl(coverId, "160");
  }, [currentTrack]);

  const handleProgressClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!progressBarRef.current || duration === 0) return;
      const rect = progressBarRef.current.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      seek(pct * duration);
    },
    [duration, seek],
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "i" &&
        !["INPUT", "TEXTAREA"].includes((e.target as HTMLElement).tagName)
      ) {
        setIsStatsOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [setIsStatsOpen]);

  useEffect(() => {
    if (progressFillRef.current) {
      const pct = duration > 0 ? (currentTime / duration) * 100 : 0;
      progressFillRef.current.style.width = `${pct}%`;
    }
  }, [currentTime, duration]);

  if (!currentTrack) return null;

  const coverUrl = getCoverUrlFn();

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-foreground/8 bg-background/90 backdrop-blur-xl lg:left-60">
      <div
        ref={progressBarRef}
        className="flex h-3 cursor-pointer items-center bg-background px-4"
        onClick={handleProgressClick}
      >
        <div className="relative h-1 w-full overflow-hidden rounded-full bg-foreground/15">
          <div
            ref={progressFillRef}
            className="pointer-events-none absolute inset-y-0 left-0 rounded-full bg-brand"
            style={{ width: "0%" }}
          />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between gap-6">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            {coverUrl && (
              <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg bg-foreground/5 shadow-md">
                <Image
                  src={coverUrl}
                  alt={getTrackTitle(currentTrack)}
                  fill
                  sizes="48px"
                  quality={85}
                  className="object-cover"
                  priority={true}
                />
              </div>
            )}

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <div className=" text-xs truncate text-foreground tracking-tight">
                  {getTrackTitle(currentTrack)}
                </div>
                {currentQuality && (
                  <QualityBadge
                    quality={currentQuality}
                    minimal
                    onClick={() => setIsStatsOpen(true)}
                  />
                )}
              </div>
              <div className=" text-xs text-foreground/40 truncate tracking-tight">
                {getTrackArtists(currentTrack)}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center gap-3 flex-shrink-0">
            <div className="flex items-center gap-3">
              <button
                onClick={() => toggleLikeTrack(currentTrack)}
                className="w-7 h-7 flex items-center justify-center transition-transform duration-200 active:scale-95 group/heart"
                aria-label={liked ? "Remove from Favorites" : "Add to Favorites"}
              >
                <Heart
                  className={`w-3.5 h-3.5 transition-all duration-200 ${liked ? "fill-red-500 text-red-500 scale-110" : "text-foreground/40 hover:text-foreground/70"
                    }`}
                />
              </button>

              <button
                onClick={toggleShuffle}
                className={`w-7 h-7 flex items-center justify-center transition-colors duration-200 ${shuffleActive
                  ? "text-foreground bg-foreground/10"
                  : "text-foreground/40 hover:text-foreground/70"
                  }`}
                aria-label="Shuffle"
              >
                <Shuffle className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={playPrev}
                className="w-7 h-7 flex items-center justify-center text-foreground/60 hover:text-foreground transition-colors duration-200"
                aria-label="Previous"
              >
                <SkipBack className="w-4 h-4 fill-current" />
              </button>

              <button
                onClick={togglePlayPause}
                className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-foreground text-background transition-transform duration-200 hover:scale-105"
                aria-label={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4 text-background fill-background" />
                ) : (
                  <Play className="w-4 h-4 ml-0.5 text-background fill-background" />
                )}
              </button>

              <button
                onClick={playNext}
                className="w-7 h-7 flex items-center justify-center text-foreground/60 hover:text-foreground transition-colors duration-200"
                aria-label="Next"
              >
                <SkipForward className="w-4 h-4 fill-current" />
              </button>

              <button
                onClick={toggleRepeat}
                className={`w-7 h-7 flex items-center justify-center transition-colors duration-200 ${repeatMode !== "off"
                  ? "text-foreground bg-foreground/10"
                  : "text-foreground/40 hover:text-foreground/70"
                  }`}
                aria-label="Repeat"
              >
                {repeatMode === "one" ? (
                  <Repeat1 className="w-3.5 h-3.5" />
                ) : (
                  <Repeat className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs tabular-nums text-foreground/60">
              <span>{formattedCurrentTime}</span>
              <span className="text-foreground/30">·</span>
              <span>{formattedDuration}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0 flex-1 justify-end">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsFullscreenOpen(true)}
                className="w-7 h-7 flex items-center justify-center hover:bg-foreground/10 transition-colors duration-200"
                aria-label="Fullscreen Player"
                title="Open Fullscreen Player"
              >
                <Maximize2 className="w-3.5 h-3.5 text-foreground/50 hover:text-foreground transition-colors duration-200" />
              </button>

              <button
                onClick={() => currentTrack && downloadTrack(currentTrack)}
                disabled={isCurrentDownloading}
                className="w-7 h-7 flex items-center justify-center hover:bg-foreground/10 transition-colors duration-200"
                aria-label="Download track"
                title="Download track"
              >
                {isCurrentDownloading ? (
                  <Loader2 className="w-3.5 h-3.5 text-foreground/50 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5 text-foreground/50 hover:text-foreground transition-colors duration-200" />
                )}
              </button>

              {hasLyrics && (
                <button
                  onClick={() => setIsLyricsOpen(true)}
                  className="relative w-7 h-7 flex items-center justify-center hover:bg-foreground/10 transition-colors duration-200"
                  aria-label="View Lyrics"
                  title="View Lyrics"
                >
                  <Music2 className="w-3.5 h-3.5 text-foreground/50 hover:text-foreground transition-colors duration-200" />
                  {lyrics && (
                    <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-foreground" />
                  )}
                </button>
              )}

              <button
                onClick={() => setIsQueueOpen(true)}
                className="relative w-7 h-7 flex items-center justify-center hover:bg-foreground/10 transition-colors duration-200"
                aria-label="View Queue"
                title="View Queue"
              >
                <ListMusic className="w-3.5 h-3.5 text-foreground/50 hover:text-foreground transition-colors duration-200" />
                {queue.length > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-[14px] min-w-[14px] items-center justify-center rounded-full bg-brand px-1 text-xs font-bold text-background">
                    {queue.length > 9 ? "9+" : queue.length}
                  </span>
                )}
              </button>
            </div>

            <div className="hidden md:flex items-center gap-3">
              <button
                onClick={toggleMute}
                className="w-7 h-7 flex items-center justify-center hover:bg-foreground/10 transition-colors duration-200"
                aria-label={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? (
                  <VolumeX className="w-3.5 h-3.5 text-foreground/50" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-foreground/50" />
                )}
              </button>

              <div className="w-20 flex items-center gap-[2px]">
                {Array.from({ length: 10 }).map((_, i) => {
                  const volumeLevel = Math.floor((isMuted ? 0 : volume) * 10);
                  return (
                    <button
                      key={i}
                      onClick={() => setVolume((i + 1) / 10)}
                      className={`flex-1 h-1.5 rounded-full transition-colors duration-200 ${i < volumeLevel ? "bg-foreground" : "bg-foreground/20 hover:bg-foreground/40"
                        }`}
                      style={{ minWidth: "2px" }}
                      aria-label={`Set volume to ${(i + 1) * 10}%`}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Queue Panel */}
      <Queue isOpen={isQueueOpen} onClose={() => setIsQueueOpen(false)} />

      {/* Stats for Nerds */}
      <StatsForNerds isOpen={isStatsOpen} onClose={() => setIsStatsOpen(false)} />

      {/* Fullscreen Lyrics */}
      {currentTrack && (
        <FullscreenLyrics
          isOpen={isLyricsOpen}
          onClose={() => setIsLyricsOpen(false)}
          track={currentTrack}
          lyrics={lyrics}
          currentLineIndex={currentLineIndex}
          isLoading={lyricsLoading}
          error={lyricsError}
          onSeek={seek}
        />
      )}

      {/* Fullscreen Player */}
      <FullscreenPlayer
        isOpen={isFullscreenOpen}
        onClose={() => setIsFullscreenOpen(false)}
      />
    </div>
  );
}
