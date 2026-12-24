// apps/web/app/library/LibraryClient.tsx
"use client";

import { usePersistence } from "@/contexts/PersistenceContext";
import {
    useAudioPlayerActions,
    usePlaybackState,
    useQueue,
} from "@/contexts/AudioPlayerContext";
import { Track } from "@bitperfect/shared/api";
import { Play, Pause, Heart, History, Music2, ListMusic } from "lucide-react";
import { getTrackTitle, getTrackArtists, formatTime } from "@/lib/api/utils";
import { Header } from "@/components/layout/Header";
import { useState } from "react";
import { PlaylistList } from "@/components/playlists/PlaylistList";
import { CreatePlaylistModal } from "@/components/playlists/CreatePlaylistModal";

type LibraryTab = "liked" | "history" | "playlists";

export function LibraryClient() {
    const { likedTracks, history, toggleLikeTrack, isLiked } = usePersistence();
    const { isPlaying } = usePlaybackState();
    const { currentTrack } = useQueue();
    const { setQueue, togglePlayPause } = useAudioPlayerActions();

    const [activeTab, setActiveTab] = useState<LibraryTab>("liked");
    const [showCreateModal, setShowCreateModal] = useState(false);

    const handlePlayTrack = (track: Track, tracks: Track[], index: number) => {
        if (currentTrack?.id === track.id) {
            togglePlayPause();
        } else {
            setQueue(tracks, index);
        }
    };

    const displayedTracks = activeTab === "liked" ? likedTracks : history;

    return (
        <div className="min-h-screen">
            <Header />

            <div className="max-w-6xl mx-auto px-6 py-8">
                <h1 className="text-3xl font-medium tracking-tight mb-8">Library</h1>

                {/* Library Tabs */}
                <div className="flex items-center gap-8 border-b border-foreground/10 mb-8">
                    <button
                        onClick={() => setActiveTab("liked")}
                        className={`flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium transition-colors duration-200 ${activeTab === "liked" ? "bg-foreground/10 text-foreground" : "text-foreground/40 hover:text-foreground/70"
                            }`}
                    >
                        <Heart className={`w-3.5 h-3.5 ${activeTab === "liked" ? "fill-current" : ""}`} />
                        Liked Tracks ({likedTracks.length})
                    </button>
                    <button
                        onClick={() => setActiveTab("history")}
                        className={`flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium transition-colors duration-200 ${activeTab === "history" ? "bg-foreground/10 text-foreground" : "text-foreground/40 hover:text-foreground/70"
                            }`}
                    >
                        <History className="w-3.5 h-3.5" />
                        History ({history.length})
                    </button>
                    <button
                        onClick={() => setActiveTab("playlists")}
                        className={`flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium transition-colors duration-200 ${activeTab === "playlists" ? "bg-foreground/10 text-foreground" : "text-foreground/40 hover:text-foreground/70"
                            }`}
                    >
                        <ListMusic className="w-3.5 h-3.5" />
                        Playlists
                    </button>
                </div>

                {/* Content */}
                {activeTab === "playlists" ? (
                    <PlaylistList onCreateClick={() => setShowCreateModal(true)} />
                ) : displayedTracks.length > 0 ? (
                    <div className="border border-foreground/10">
                        {/* Header */}
                        <div className="flex gap-4 border-b border-foreground/8 px-6 py-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            <span className="w-8 text-center">#</span>
                            <span className="flex-1">Title</span>
                            <span className="hidden lg:block w-48">Artists</span>
                            <span className="hidden lg:block w-20 text-right">Time</span>
                            <span className="w-16 text-right"></span>
                        </div>
                        {/* Rows */}
                        <div>
                            {displayedTracks.map((track, index) => {
                                const isCurrent = currentTrack?.id === track.id;
                                return (
                                    <div
                                        key={`${track.id}-${index}`}
                                        onClick={() => handlePlayTrack(track, displayedTracks, index)}
                                        className={`flex gap-4 items-center px-6 py-3 border-b border-foreground/10 last:border-0 cursor-pointer transition-all duration-200 hover:bg-foreground/[0.02] ${isCurrent ? "border-l-4 border-l-foreground pl-[21px]" : "border-l-4 border-l-transparent"
                                            }`}
                                    >
                                        <div className="w-8 text-center font-mono text-xs text-foreground/40">
                                            {String(index + 1).padStart(2, "0")}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-sm font-medium truncate">{getTrackTitle(track)}</div>
                                            <div className="text-xs text-foreground/50 truncate lg:hidden">{getTrackArtists(track)}</div>
                                        </div>
                                        <div className="hidden lg:block w-48 text-xs text-foreground/40 truncate">
                                            {getTrackArtists(track)}
                                        </div>
                                        <div className="hidden lg:block w-20 text-right font-mono text-xs text-foreground/40 tabular-nums">
                                            {formatTime(track.duration)}
                                        </div>
                                        <div className="w-16 text-right">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    toggleLikeTrack(track);
                                                }}
                                                className="p-2 transition-transform duration-200 active:scale-95 group/heart"
                                                aria-label={isLiked(track.id) ? "Remove from Favorites" : "Add to Favorites"}
                                            >
                                                <Heart
                                                    className={`w-3.5 h-3.5 transition-all duration-200 ${isLiked(track.id)
                                                        ? "fill-red-500 text-red-500 scale-110"
                                                        : "text-foreground/20 group-hover/heart:text-foreground/40 group-hover/heart:scale-110"
                                                        }`}
                                                />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center rounded-xl bg-foreground/[0.03] py-20 text-foreground/20">
                        <Music2 className="w-12 h-12 mb-4" />
                        <p className="text-sm font-medium">No tracks found</p>
                    </div>
                )}
            </div>

            <CreatePlaylistModal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
            />
        </div>
    );
}
