import { cache } from "react";
import { api } from "@/lib/api";
import { PlaylistClient } from "./PlaylistClient";
import { PlaylistClient as LocalPlaylistClient } from "./PlaylistClientLocal";
import { notFound } from "next/navigation";
import { Metadata } from "next";

interface PlaylistPageProps {
    params: Promise<{ id: string }>;
}

const getPlaylistCached = cache((playlistId: string) =>
    api.getPlaylist(playlistId)
);

export default async function PlaylistPage({ params }: PlaylistPageProps) {
    const { id } = await params;
    const playlistId = decodeURIComponent(id);

    if (playlistId.startsWith("playlist-")) {
        // key forces a remount when the playlist id changes, so the client
        // component can read the playlist once instead of syncing it in an effect.
        return <LocalPlaylistClient key={playlistId} playlistId={playlistId} />;
    }

    let playlistData: Awaited<ReturnType<typeof getPlaylistCached>> | null = null;

    try {
        playlistData = await getPlaylistCached(playlistId);
    } catch (error) {
        console.error("Failed to load playlist:", error);
        notFound();
    }

    if (!playlistData) {
        notFound();
    }

    return <PlaylistClient playlistData={playlistData} />;
}

export async function generateMetadata({
    params,
}: PlaylistPageProps): Promise<Metadata> {
    const { id } = await params;
    const playlistId = decodeURIComponent(id);

    if (playlistId.startsWith("playlist-")) {
        return { title: "My Playlist" };
    }

    try {
        const playlistData = await getPlaylistCached(playlistId);
        return {
            title: `${playlistData.playlist.title} - Playlist`,
            description: `Listen to ${playlistData.playlist.title}`,
        };
    } catch {
        return { title: "Playlist Detail" };
    }
}
