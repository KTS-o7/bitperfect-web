// packages/shared/sources/itunes.ts
//
// Apple's public search endpoint. No key, no account, and it sends
// `Access-Control-Allow-Origin: *`, so the browser can call it directly.
//
// It is a *preview* source: every result carries a 30 second MP3 preview,
// not a lossless stream. Used as a fallback when the hi-fi API mirrors are
// down, and marked as such in the UI.

import type { MusicSource, SourceItem } from "./types";

const SEARCH_URL = "https://itunes.apple.com/search";

export type ItunesEntity = "song" | "album" | "musicArtist";

interface ItunesResult {
  trackId?: number;
  collectionId?: number;
  artistId?: number;
  trackName?: string;
  collectionName?: string;
  artistName?: string;
  artworkUrl100?: string;
  previewUrl?: string;
  trackTimeMillis?: number;
  releaseDate?: string;
  primaryGenreName?: string;
  trackExplicitness?: string;
  artistLinkUrl?: string;
}

function artwork(url?: string, size = 300): string | undefined {
  if (!url) return undefined;
  return url.replace(/\/\d+x\d+bb\.(jpg|png)$/, `/${size}x${size}bb.$1`);
}

export async function searchItunes(
  query: string,
  options: {
    entity?: ItunesEntity;
    limit?: number;
    signal?: AbortSignal;
  } = {}
): Promise<{ items: ItunesResult[]; total: number }> {
  const { entity = "song", limit = 25, signal } = options;
  const trimmed = query.trim();
  if (!trimmed) return { items: [], total: 0 };

  const params = new URLSearchParams({
    term: trimmed,
    entity,
    limit: String(limit),
    media: "music",
  });

  const res = await fetch(`${SEARCH_URL}?${params.toString()}`, { signal });
  if (!res.ok) {
    throw new Error(`Apple search failed (${res.status})`);
  }
  const data = await res.json();
  return { items: data?.results ?? [], total: data?.resultCount ?? 0 };
}

function toItem(result: ItunesResult, entity: ItunesEntity): SourceItem {
  const id =
    result.trackId ?? result.collectionId ?? result.artistId ?? 0;

  if (entity === "album") {
    return {
      id: `album-${id}`,
      title: result.collectionName ?? "Unknown album",
      artist: result.artistName,
      coverUrl: artwork(result.artworkUrl100),
      meta: {
        year: result.releaseDate?.slice(0, 4) ?? "",
        genre: result.primaryGenreName ?? "",
        tracks: "",
      },
    };
  }

  if (entity === "musicArtist") {
    return {
      id: `artist-${id}`,
      title: result.artistName ?? "Unknown artist",
      coverUrl: artwork(result.artworkUrl100),
      meta: { genre: result.primaryGenreName ?? "" },
    };
  }

  return {
    id: `track-${id}`,
    title: result.trackName ?? "Unknown track",
    artist: result.artistName,
    album: result.collectionName,
    coverUrl: artwork(result.artworkUrl100),
    streamUrl: result.previewUrl,
    meta: {
      duration: result.trackTimeMillis ?? 0,
      year: result.releaseDate?.slice(0, 4) ?? "",
      genre: result.primaryGenreName ?? "",
    },
  };
}

export const itunesSource: MusicSource = {
  id: "itunes",
  name: "Apple Music previews",
  kind: "catalog",
  async search(query, options) {
    const { items } = await searchItunes(query, options);
    return items.map((result) => toItem(result, "song"));
  },
};
