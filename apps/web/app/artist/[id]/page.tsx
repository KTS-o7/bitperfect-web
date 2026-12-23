import { api } from "@/lib/api";
import { ArtistClient } from "./ArtistClient";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { cache } from "react";

interface ArtistPageProps {
    params: Promise<{ id: string }>;
}

const getArtistCached = cache(async (artistId: number) => {
  return api.getArtist(artistId);
});

export default async function ArtistPage({ params }: ArtistPageProps) {
    const { id } = await params;
    const artistId = parseInt(id);

    if (isNaN(artistId)) {
        notFound();
    }

    let artistData: Awaited<ReturnType<typeof getArtistCached>> | null = null;

    try {
        artistData = await getArtistCached(artistId);
    } catch (error) {
        console.error("Failed to load artist:", error);
        notFound();
    }

    if (!artistData) {
        notFound();
    }

    return <ArtistClient artistData={artistData} />;
}

export async function generateMetadata({
    params,
}: ArtistPageProps): Promise<Metadata> {
    const { id } = await params;
    const artistId = parseInt(id);

    if (isNaN(artistId)) return { title: "Artist Not Found" };

    try {
        const artistData = await getArtistCached(artistId);
        return {
            title: `${artistData.name} - Artist`,
            description: `Listen to top tracks and albums by ${artistData.name}`,
        };
    } catch {
        return {
            title: "Artist Detail",
        };
    }
}
