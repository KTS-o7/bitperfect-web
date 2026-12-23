"use client";

import { ReactNode, useState } from "react";
import dynamic from "next/dynamic";
import { MiniPlayer } from "@/components/mobile/MiniPlayer";
import { InstallPrompt } from "@/components/mobile/InstallPrompt";
import { MobileNav } from "@/components/mobile/MobileNav";
import { OfflineIndicator } from "@/components/OfflineIndicator";
import { Sidebar } from "@/components/layout/Sidebar";
import { useQueue } from "@/contexts/AudioPlayerContext";
import { useIsHydrated } from "@/hooks/useIsHydrated";

// Dynamic import for desktop audio player
const AudioPlayer = dynamic(
  () =>
    import("@/components/player/AudioPlayer").then((mod) => ({
      default: mod.AudioPlayer,
    })),
  { ssr: false },
);

// Dynamic import for fullscreen player (used by MiniPlayer expand)
const FullscreenPlayer = dynamic(
  () =>
    import("@/components/player/FullscreenPlayer").then((mod) => ({
      default: mod.FullscreenPlayer,
    })),
  { ssr: false },
);

interface AppLayoutProps {
  children: ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);
  const { currentTrack } = useQueue();
  const hasHydrated = useIsHydrated();

  const handleExpandPlayer = () => {
    setIsFullscreenOpen(true);
  };

  const showMiniPlayer = hasHydrated && !!currentTrack;

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      <Sidebar />
      <OfflineIndicator />

      <div className="lg:pl-60">
        <main
          className="min-h-screen pb-32 lg:pb-28"
          style={{
            paddingBottom: showMiniPlayer
              ? "calc(8rem + env(safe-area-inset-bottom))"
              : "calc(2rem + env(safe-area-inset-bottom))",
          }}
        >
          {children}
        </main>
      </div>

      {/* Desktop Audio Player - hidden on mobile */}
      <div className="hidden lg:block">
        <AudioPlayer />
      </div>

      {/* Mobile Mini Player - positioned above the bottom nav */}
      {showMiniPlayer && (
        <div className="fixed inset-x-0 bottom-16 z-40 lg:hidden">
          <MiniPlayer onExpand={handleExpandPlayer} />
        </div>
      )}

      <MobileNav />

      {/* PWA Install Prompt */}
      <InstallPrompt />

      {/* Fullscreen Player - used by both desktop and mobile */}
      <FullscreenPlayer
        isOpen={isFullscreenOpen}
        onClose={() => setIsFullscreenOpen(false)}
      />
    </div>
  );
}
