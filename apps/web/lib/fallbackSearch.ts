// apps/web/lib/fallbackSearch.ts
//
// The hi-fi API mirrors are community-run and go down often. When they do,
// search still has to return something playable, so we fall back to Apple's
// public search endpoint: no key, CORS-open, and every result carries a
// 30 second preview. Results are tagged with their source so the UI can
// label them honestly.

import {
  searchItunes,
  stableNumericId,
  type ItunesEntity,
} from "@bitperfect/shared/sources";
import type { Album, Artist, Track } from "@/lib/api/types";

interface FallbackResult<T> {
  items: T[];
  total: number;
}

export async function fallbackTracks(
  query: string,
  signal?: AbortSignal
): Promise<FallbackResult<Track>> {
  const { items, total } = await searchItunes(query, {
    entity: "song",
    limit: 25,
    signal,
  });

  return {
    total,
    items: items.map((result) => {
      const id = stableNumericId(`itunes:${result.trackId ?? 0}`);
      const duration = (result.trackTimeMillis ?? 0) / 1000;
      return {
        id,
        title: result.trackName ?? "Unknown track",
        duration,
        source: "itunes",
        sourceTrackId: String(result.trackId ?? ""),
        streamUrl: result.previewUrl,
        artist: result.artistName ? { id: 0, name: result.artistName } : undefined,
        album: result.collectionName
          ? {
              id: 0,
              title: result.collectionName,
              cover: result.artworkUrl100?.replace(/100x100bb/, "300x300bb"),
            }
          : undefined,
        audioQuality: "PREVIEW",
      } as Track;
    }),
  };
}

export async function fallbackAlbums(
  query: string,
  signal?: AbortSignal
): Promise<FallbackResult<Album>> {
  const { items, total } = await searchItunes(query, {
    entity: "album",
    limit: 25,
    signal,
  });

  return {
    total,
    items: items.map((result) => ({
      id: stableNumericId(`itunes-album:${result.collectionId ?? 0}`),
      title: result.collectionName ?? "Unknown album",
      source: "itunes",
      artist: result.artistName ? { id: 0, name: result.artistName } : undefined,
      cover: result.artworkUrl100?.replace(/100x100bb/, "300x300bb"),
      releaseDate: result.releaseDate,
    })) as Album[],
  };
}

export async function fallbackArtists(
  query: string,
  signal?: AbortSignal
): Promise<FallbackResult<Artist>> {
  const { items, total } = await searchItunes(query, {
    entity: "musicArtist",
    limit: 25,
    signal,
  });

  return {
    total,
    items: items.map((result) => ({
      id: stableNumericId(`itunes-artist:${result.artistId ?? 0}`),
      name: result.artistName ?? "Unknown artist",
      picture: result.artworkUrl100?.replace(/100x100bb/, "300x300bb"),
    })) as Artist[],
  };
}

export const FALLBACK_ENTITIES: Record<string, ItunesEntity> = {
  tracks: "song",
  albums: "album",
  artists: "musicArtist",
};
