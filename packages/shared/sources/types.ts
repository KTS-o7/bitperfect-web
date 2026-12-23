// packages/shared/sources/types.ts
//
// A source is anything the app can search and play from. The hi-fi API is one
// source; the Internet Archive is another. Each source exposes its own shape,
// the app normalises it into Track objects.

import type { Track } from "../api/types";

export interface SourceItem {
  /** Provider-native id (e.g. an Internet Archive identifier). */
  id: string;
  title: string;
  artist?: string;
  album?: string;
  coverUrl?: string;
  /** Direct audio URL when the provider can give one up front. */
  streamUrl?: string;
  /** Extra metadata worth showing in the UI. */
  meta?: Record<string, string | number>;
}

export interface MusicSource {
  id: string;
  name: string;
  kind: "catalog";
  search(
    query: string,
    options?: { limit?: number; signal?: AbortSignal }
  ): Promise<SourceItem[]>;
}

/** Stable positive numeric id so local likes/playlists keep working per track. */
export function stableNumericId(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % 2_000_000_000;
}

export function toTrack(
  item: SourceItem,
  sourceId: string,
  duration = 0
): Track {
  return {
    id: stableNumericId(`${sourceId}:${item.id}`),
    title: item.title,
    duration,
    source: sourceId,
    sourceTrackId: item.id,
    streamUrl: item.streamUrl,
    artist: item.artist ? { id: 0, name: item.artist } : undefined,
    album: item.album ? { id: 0, title: item.album } : undefined,
  };
}
