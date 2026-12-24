"use client";

import React, { memo, useMemo } from "react";
import { Track } from "@/lib/api/types";
import { getTrackTitle, formatTime } from "@/lib/api/utils";
import { api } from "@/lib/api";
import Image from "next/image";
import { Disc, Heart, Download, Loader2, ListMusic } from "lucide-react";
import { usePersistence } from "@/contexts/PersistenceContext";
import { useDownload } from "@/hooks/useDownload";
import { useAddToPlaylist } from "@/contexts/AddToPlaylistContext";

interface TrackRowProps {
  track: Track;
  index: number;
  isCurrentTrack: boolean;
  isPlaying: boolean;
  isLoading: boolean;
  onClick: () => void;
}

function TrackRow({
  track,
  index,
  isCurrentTrack,
  isPlaying,
  isLoading,
  onClick,
}: TrackRowProps) {
  // Memoize cover URL computation
  const coverUrl = useMemo(() => {
    const coverId = track.album?.cover;
    return coverId ? api.getCoverUrl(coverId, "80") : undefined;
  }, [track.album?.cover]);

  // Memoize artist display computation
  const displayArtist = useMemo(() => {
    const allArtists = track.artists || (track.artist ? [track.artist] : []);
    const mainArtists = allArtists.filter((a) => a.type === "MAIN");
    return mainArtists.length > 0
      ? mainArtists.map((a) => a.name).join(", ")
      : track.artist?.name || "Unknown Artist";
  }, [track.artists, track.artist]);

  const isExplicit = track.explicit;

  // Memoize quality tags computation
  const qualityInfo = useMemo(() => {
    const qualityTags = track.mediaMetadata?.tags || [];
    return {
      hasHiRes: qualityTags.includes("HIRES_LOSSLESS"),
      hasLossless: qualityTags.includes("LOSSLESS"),
      hasDolbyAtmos: qualityTags.includes("DOLBY_ATMOS"),
    };
  }, [track.mediaMetadata?.tags]);

  const { hasHiRes, hasLossless, hasDolbyAtmos } = qualityInfo;

  const { toggleLikeTrack, isLiked } = usePersistence();
  const liked = isLiked(track.id);
  const { downloadTrack, isDownloading, downloadingTrackId } = useDownload();
  const isThisDownloading = isDownloading && downloadingTrackId === track.id;
  const { open: openAddToPlaylist } = useAddToPlaylist();

  return (
    <div
      onClick={onClick}
      className={`
        group relative grid grid-cols-[28px_40px_1fr_56px] lg:grid-cols-[40px_48px_1fr_180px_120px_70px_100px]
        gap-2 lg:gap-4 items-center
        rounded-lg px-2 py-2 lg:px-3 cursor-pointer
        transition-colors duration-150
        ${isCurrentTrack ? "bg-foreground/[0.06]" : "hover:bg-foreground/[0.04]"}
        ${isLoading ? "opacity-50 pointer-events-none" : ""}
      `}
    >
      {/* Track Number / Playing Indicator */}
      <div className="text-center">
        {isCurrentTrack && isPlaying ? (
          <div className="flex items-end justify-center gap-[3px] h-5">
            <div
              className="w-1 rounded-full bg-brand animate-[wave1_0.6s_ease-in-out_infinite]"
              style={{ height: "40%" }}
            />
            <div
              className="w-1 rounded-full bg-brand animate-[wave2_0.6s_ease-in-out_infinite]"
              style={{ height: "100%", animationDelay: "0.1s" }}
            />
            <div
              className="w-1 rounded-full bg-brand animate-[wave3_0.6s_ease-in-out_infinite]"
              style={{ height: "60%", animationDelay: "0.2s" }}
            />
          </div>
        ) : (
          <span
            className={`text-sm tabular-nums transition-colors duration-200 ${isCurrentTrack ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"
              }`}
          >
            {index + 1}
          </span>
        )}
      </div>

      {/* Cover Art - Square */}
      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-md bg-foreground/5">
        {coverUrl ? (
          coverUrl.startsWith("https://resources.tidal.com") ? (
            <Image
              src={coverUrl}
              alt={track.album?.title || "Album cover"}
              width={40}
              height={40}
              className="h-full w-full object-cover"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverUrl}
              alt={track.album?.title || "Album cover"}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          )
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Disc className="w-4 h-4 text-foreground/20" />
          </div>
        )}
      </div>

      {/* Title + Artist */}
      <div className="min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h3
            className={`truncate text-sm font-medium tracking-[-0.01em] transition-colors duration-200 ${isCurrentTrack ? "text-brand" : "text-foreground group-hover:text-brand"
              }`}
          >
            {getTrackTitle(track)}
          </h3>
          {track.source === "itunes" && (
            <span className="shrink-0 rounded-full border border-foreground/20 px-1.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Preview
            </span>
          )}
          {track.source === "archive" && (
            <span className="shrink-0 rounded-full border border-brand/40 px-1.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-brand">
              FLAC
            </span>
          )}
          {isExplicit && (
            <span className="shrink-0 rounded-full border border-foreground/20 px-1.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              E
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm md:text-xs text-foreground/50 group-hover:text-foreground/70 transition-colors duration-200 truncate">
            {displayArtist}
          </span>
          {/* Quality Badges on Mobile */}
          <div className="flex items-center gap-1.5 lg:hidden">
            {track.source === "itunes" && (
              <span className="rounded-full border border-foreground/20 px-1.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Preview
              </span>
            )}
            {hasDolbyAtmos && (
              <span className="rounded-full border border-foreground/20 px-1.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                ATMOS
              </span>
            )}
            {hasHiRes && (
              <span className="rounded-full border border-foreground/20 px-1.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                HI-RES
              </span>
            )}
          </div>
        </div>
        {/* Album name on mobile - shown under artist */}
        <div className="lg:hidden mt-0.5">
          <span className="text-xs text-foreground/30 italic truncate block">
            {track.album?.title}
          </span>
        </div>
      </div>

      {/* Album (Hidden on mobile, shown on desktop) */}
      <div className="hidden lg:block min-w-0">
        <span className="block truncate text-sm italic text-muted-foreground/70 transition-colors duration-200 group-hover:text-foreground/90">
          {track.album?.title}
        </span>
      </div>

      {/* Quality Badges (Desktop only) */}
      <div className="hidden lg:flex items-center gap-1.5">
        {hasDolbyAtmos && (
          <span className="text-xs font-bold font-mono px-1.5 py-0.5 border border-foreground/20 text-foreground/60 uppercase tracking-wider">
            ATMOS
          </span>
        )}

        {track.audioQuality && (
          <span className="text-xs font-bold font-mono px-1.5 py-0.5 border border-foreground/20 text-foreground/60 uppercase tracking-wider">
            {track.audioQuality}
          </span>
        )}
      </div>

      {/* Duration (Hidden on mobile) */}
      <div className="hidden lg:block text-right">
        <span className="text-xs tabular-nums text-muted-foreground transition-colors duration-200 group-hover:text-foreground/80">
          {formatTime(track.duration)}
        </span>
      </div>

      {/* Like & Download Buttons */}
      <div className="flex items-center justify-end gap-0 md:gap-1">
        <button
          onClick={(e) => {
            e.stopPropagation();
            openAddToPlaylist(track);
          }}
          className="rounded-full p-2 transition-transform duration-200 hover:bg-foreground/10 active:scale-95 group/playlist"
          aria-label="Add to Playlist"
        >
          <ListMusic
            className="h-3 w-3 text-muted-foreground/60 transition-all duration-200 group-hover/playlist:scale-110 md:h-4 md:w-4"
          />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleLikeTrack(track);
          }}
          className="rounded-full p-2 transition-transform duration-200 hover:bg-foreground/10 active:scale-95 group/heart"
          aria-label={liked ? "Remove from Favorites" : "Add to Favorites"}
        >
          <Heart
            className={`w-3 h-3 md:w-4 md:h-4 transition-all duration-200 ${liked
              ? "scale-110 fill-red-500 text-red-500"
              : "text-muted-foreground/60 transition-all duration-200 group-hover/heart:scale-110"
              }`}
          />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            downloadTrack(track);
          }}
          disabled={isThisDownloading}
          className="rounded-full p-2 transition-transform duration-200 hover:bg-foreground/10 active:scale-95 group/dl"
          aria-label="Download track"
        >
          {isThisDownloading ? (
            <Loader2 className="w-3 h-3 md:w-4 md:h-4 text-foreground/40 animate-spin" />
          ) : (
            <Download
              className="h-3 w-3 text-muted-foreground/60 transition-all duration-200 group-hover/dl:scale-110 md:h-4 md:w-4"
            />
          )}
        </button>
      </div>
    </div>
  );
}

TrackRow.displayName = "TrackRow";

export default memo(TrackRow);
