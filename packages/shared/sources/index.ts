// packages/shared/sources/index.ts
export type { MusicSource, SourceItem } from "./types";
export { stableNumericId, toTrack } from "./types";
export {
  archiveSource,
  searchArchive,
  getArchiveTracks,
  getArchiveHighlights,
} from "./archive";
export {
  itunesSource,
  searchItunes,
  type ItunesEntity,
} from "./itunes";
