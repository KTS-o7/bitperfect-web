import React, { memo } from "react";
import { api } from "@/lib/api";
import { MediaCard } from "@/components/media/MediaCard";

interface Artist {
  id: number;
  name: string;
  picture?: string;
  type?: string;
  popularity?: number;
  bio?: string;
}

interface ArtistCardProps {
  artist: Artist;
}

function ArtistCard({ artist }: ArtistCardProps) {
  const pictureUrl = artist.picture
    ? api.getCoverUrl(artist.picture, "750")
    : "/placeholder-artist.svg";

  return (
    <MediaCard
      href={`/artist/${artist.id}`}
      imageSrc={pictureUrl}
      imageAlt={artist.name}
      title={artist.name}
      subtitle={artist.type ? artist.type.toLowerCase() : undefined}
    />
  );
}

ArtistCard.displayName = "ArtistCard";

export default memo(ArtistCard);
