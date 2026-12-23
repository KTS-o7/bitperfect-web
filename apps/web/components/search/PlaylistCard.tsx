import React, { memo } from "react";
import { api } from "@/lib/api";
import { MediaCard } from "@/components/media/MediaCard";

interface Playlist {
  uuid: string;
  title: string;
  description?: string;
  image?: string;
  squareImage?: string;
  numberOfTracks?: number;
  duration?: number;
  creator?: {
    id: number;
    name: string;
  };
  type?: string;
  publicPlaylist?: boolean;
}

interface PlaylistCardProps {
  playlist: Playlist;
}

function PlaylistCard({ playlist }: PlaylistCardProps) {
  const coverImage = playlist.squareImage || playlist.image;
  const coverUrl = coverImage
    ? api.getCoverUrl(coverImage, "750")
    : "/placeholder-playlist.png";

  return (
    <MediaCard
      href={`/playlist/${playlist.uuid}`}
      imageSrc={coverUrl}
      imageAlt={playlist.title}
      title={playlist.title}
      subtitle={
        playlist.creator?.name
          ? `By ${playlist.creator.name}`
          : playlist.numberOfTracks
            ? `${playlist.numberOfTracks} tracks`
            : "Playlist"
      }
    />
  );
}

PlaylistCard.displayName = "PlaylistCard";

export default memo(PlaylistCard);
