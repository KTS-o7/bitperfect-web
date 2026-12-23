"use client";

import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import type { ReactNode } from "react";

export interface MediaCardProps {
  href?: string;
  imageSrc?: string;
  imageAlt?: string;
  /** Shown when there is no image: a short label on a gradient. */
  fallbackLabel?: string;
  title: string;
  subtitle?: string;
  badge?: ReactNode;
  onPlay?: () => void;
  playLabel?: string;
  /** When true the image is rendered with a plain <img> (external hosts). */
  plainImage?: boolean;
}

/**
 * One card primitive for every piece of artwork in the app: albums, artists,
 * playlists, shelf items and archive entries. Keeps the hover behaviour, the
 * play affordance and the metadata layout in a single place.
 */
export function MediaCard({
  href,
  imageSrc,
  imageAlt,
  fallbackLabel,
  title,
  subtitle,
  badge,
  onPlay,
  playLabel,
  plainImage,
}: MediaCardProps) {
  // The image optimizer only accepts hosts we allow-listed. Covers from other
  // sources (Apple, the Internet Archive) are rendered as plain images.
  const usePlainImage =
    plainImage || !imageSrc?.startsWith("https://resources.tidal.com");

  const cover = (
    <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-foreground/8 shadow-md transition-shadow duration-200 group-hover:shadow-xl">
      {imageSrc ? (
        usePlainImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageSrc}
            alt={imageAlt ?? title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <Image
            src={imageSrc}
            alt={imageAlt ?? title}
            fill
            sizes="(max-width: 768px) 45vw, 220px"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )
      ) : (
        <div className="flex h-full items-center justify-center bg-gradient-to-br from-brand/30 to-foreground/10 px-3">
          <span className="text-center text-xs font-medium text-muted-foreground">
            {fallbackLabel ?? title}
          </span>
        </div>
      )}

      {badge}

      {onPlay && (
        <button
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            onPlay();
          }}
          aria-label={playLabel ?? `Play ${title}`}
          className="absolute bottom-2 right-2 flex h-10 w-10 translate-y-2 items-center justify-center rounded-full bg-brand text-background opacity-0 shadow-lg transition-all duration-200 hover:scale-105 group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100"
        >
          <Play className="h-4 w-4 fill-current" />
        </button>
      )}
    </div>
  );

  const meta = (
    <>
      <p className="mt-2 truncate text-sm font-medium leading-tight">{title}</p>
      {subtitle && (
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {subtitle}
        </p>
      )}
    </>
  );

  if (href) {
    return (
      <Link href={href} className="group block min-w-0">
        {cover}
        {meta}
      </Link>
    );
  }

  return (
    <div className="group min-w-0">
      {cover}
      {meta}
    </div>
  );
}
