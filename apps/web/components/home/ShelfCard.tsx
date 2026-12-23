"use client";

import { MediaCard } from "@/components/media/MediaCard";

export interface ShelfCardData {
  title: string;
  subtitle?: string;
  coverUrl?: string;
  href?: string;
  onPlay?: () => void;
}

export function ShelfCard({
  title,
  subtitle,
  coverUrl,
  href,
  onPlay,
}: ShelfCardData) {
  return (
    <MediaCard
      href={href}
      imageSrc={coverUrl}
      plainImage
      title={title}
      subtitle={subtitle}
      onPlay={onPlay}
    />
  );
}
