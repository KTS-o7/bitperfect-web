// packages/shared/sources/archive.ts
//
// Internet Archive as a music source. The public JSON endpoints need no key
// and send `Access-Control-Allow-Origin: *`, so the browser can call them
// directly. Items with real FLAC files stream straight from
// https://archive.org/download/<identifier>/<file>.

import type { MusicSource, SourceItem } from "./types";

export interface ArchiveItem extends SourceItem {
  /** How many FLAC files the item holds. */
  trackCount?: number;
  /** False when the files are packed in a zip and cannot be streamed directly. */
  playable?: boolean;
}

const ADVANCED_SEARCH = "https://archive.org/advancedsearch.php";
const METADATA = "https://archive.org/metadata";

async function getJson(url: string, signal?: AbortSignal): Promise<any> {
  const res = await fetch(url, {
    signal,
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`Internet Archive request failed (${res.status})`);
  }
  return res.json();
}

export async function searchArchive(
  query: string,
  options: { limit?: number; signal?: AbortSignal } = {}
): Promise<ArchiveItem[]> {
  const { limit = 20, signal } = options;
  const trimmed = query.trim();
  if (!trimmed) return [];

  const params = new URLSearchParams();
  params.set(
    "q",
    `(mediatype:audio AND format:FLAC) AND (title:(${trimmed}) OR creator:(${trimmed}))`
  );
  params.append("fl[]", "identifier");
  params.append("fl[]", "title");
  params.append("fl[]", "creator");
  params.append("fl[]", "year");
  params.append("fl[]", "downloads");
  params.set("rows", String(limit));
  params.set("page", "1");
  params.set("output", "json");
  params.append("sort[]", "downloads desc");

  const data = await getJson(`${ADVANCED_SEARCH}?${params.toString()}`, signal);
  const docs: any[] = data?.response?.docs ?? [];

  return docs.map((doc) => ({
    id: doc.identifier,
    title: doc.title ?? doc.identifier,
    artist: Array.isArray(doc.creator) ? doc.creator[0] : doc.creator,
    coverUrl: `https://archive.org/services/img/${doc.identifier}`,
    meta: {
      year: doc.year ?? "",
      downloads: doc.downloads ?? 0,
    },
  }));
}

/** Look up one item and count the FLAC files it can stream. */
export async function getArchiveItem(
  identifier: string,
  options: { signal?: AbortSignal } = {}
): Promise<ArchiveItem> {
  const { signal } = options;
  const data = await getJson(`${METADATA}/${encodeURIComponent(identifier)}`, signal);
  const files: any[] = data?.files ?? [];
  const loose = files.filter(
    (file) =>
      file?.name &&
      /\.flac$/i.test(file.name) &&
      /flac/i.test(String(file.format ?? ""))
  );

  return {
    id: identifier,
    title: data?.metadata?.title ?? identifier,
    artist: Array.isArray(data?.metadata?.creator)
      ? data.metadata.creator[0]
      : data?.metadata?.creator,
    coverUrl: `https://archive.org/services/img/${identifier}`,
    trackCount: loose.length,
    playable: loose.length > 0,
  };
}

/** Annotate the first `limit` results with their track count, in parallel. */
export async function annotateArchiveItems(
  items: ArchiveItem[],
  options: { limit?: number; signal?: AbortSignal } = {}
): Promise<ArchiveItem[]> {
  const { limit = 12, signal } = options;
  const head = items.slice(0, limit);
  const rest = items.slice(limit);

  const annotated = await Promise.all(
    head.map(async (item) => {
      try {
        const detail = await getArchiveItem(item.id, { signal });
        return { ...item, trackCount: detail.trackCount, playable: detail.playable };
      } catch {
        return { ...item, playable: false };
      }
    })
  );

  return [...annotated, ...rest];
}

/** Every directly streamable FLAC file of one item. */
export async function getArchiveTracks(
  identifier: string,
  options: { signal?: AbortSignal } = {}
): Promise<SourceItem[]> {
  const { signal } = options;
  const data = await getJson(
    `${METADATA}/${encodeURIComponent(identifier)}`,
    signal
  );

  const files: any[] = data?.files ?? [];
  const artist = Array.isArray(data?.metadata?.creator)
    ? data.metadata.creator[0]
    : data?.metadata?.creator;

  return files
    .filter(
      (file) =>
        file?.name &&
        /\.flac$/i.test(file.name) &&
        /flac/i.test(String(file.format ?? ""))
    )
    .map((file) => ({
      id: `${identifier}/${file.name}`,
      title: file.title ?? file.name.replace(/\.flac$/i, ""),
      artist,
      album: data?.metadata?.title,
      coverUrl: `https://archive.org/services/img/${identifier}`,
      streamUrl: `https://archive.org/download/${encodeURIComponent(
        identifier
      )}/${encodeURIComponent(file.name)}`,
      meta: { size: file.size ?? "" },
    }));
}

/** Most downloaded FLAC items — used for the home shelves. */
export async function getArchiveHighlights(
  options: { limit?: number; signal?: AbortSignal } = {}
): Promise<ArchiveItem[]> {
  const { limit = 10, signal } = options;

  const params = new URLSearchParams();
  params.set("q", "mediatype:audio AND format:FLAC");
  params.append("fl[]", "identifier");
  params.append("fl[]", "title");
  params.append("fl[]", "creator");
  params.append("fl[]", "year");
  params.append("fl[]", "downloads");
  params.set("rows", String(limit));
  params.set("page", "1");
  params.set("output", "json");
  params.append("sort[]", "downloads desc");

  const data = await getJson(`${ADVANCED_SEARCH}?${params.toString()}`, signal);
  const docs: any[] = data?.response?.docs ?? [];

  const items: ArchiveItem[] = docs.map((doc) => ({
    id: doc.identifier,
    title: doc.title ?? doc.identifier,
    artist: Array.isArray(doc.creator) ? doc.creator[0] : doc.creator,
    coverUrl: `https://archive.org/services/img/${doc.identifier}`,
    meta: { year: doc.year ?? "", downloads: doc.downloads ?? 0 },
  }));

  // Which of these can actually be played: the count of loose FLAC files.
  return annotateArchiveItems(items, { limit, signal });
}

export const archiveSource: MusicSource = {
  id: "archive",
  name: "Internet Archive",
  kind: "catalog",
  search: (query, options) => searchArchive(query, options),
};
