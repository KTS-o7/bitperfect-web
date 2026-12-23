import React, { memo } from "react";
import { Album } from "@/lib/api/types";
import { api } from "@/lib/api";
import { MediaCard } from "@/components/media/MediaCard";

interface AlbumCardProps {
  album: Album;
}

function AlbumCard({ album }: AlbumCardProps) {
  const coverUrl = album.cover
    ? api.getCoverUrl(album.cover, "750")
    : "/placeholder-album.png";

  const artistName =
    album.artist?.name || album.artists?.[0]?.name || "Unknown Artist";
  const year = album.releaseDate
    ? new Date(album.releaseDate).getFullYear()
    : null;

  return (
    <MediaCard
      href={`/album/${album.id}`}
      imageSrc={coverUrl}
      imageAlt={album.title}
      title={album.title}
      subtitle={`${year ? `${year} · ` : ""}${artistName}`}
    />
  );
}

AlbumCard.displayName = "AlbumCard";

export default memo(AlbumCard);
