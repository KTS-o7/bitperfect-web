"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { WifiOff, Wifi } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

function subscribeToConnection(callback: () => void) {
    window.addEventListener("online", callback);
    window.addEventListener("offline", callback);
    return () => {
        window.removeEventListener("online", callback);
        window.removeEventListener("offline", callback);
    };
}

function getConnectionSnapshot() {
    return !navigator.onLine;
}

function getServerConnectionSnapshot() {
    return false;
}

export function OfflineIndicator() {
    const isOffline = useSyncExternalStore(
        subscribeToConnection,
        getConnectionSnapshot,
        getServerConnectionSnapshot
    );
    const [showReconnected, setShowReconnected] = useState(false);
    const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        const handleOnline = () => {
            setShowReconnected(true);
            if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
            toastTimerRef.current = setTimeout(() => setShowReconnected(false), 3000);
        };

        window.addEventListener("online", handleOnline);

        return () => {
            window.removeEventListener("online", handleOnline);
            if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        };
    }, []);

    return (
        <AnimatePresence>
            {isOffline && (
                <motion.div
                    initial={{ y: -50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -50, opacity: 0 }}
                    className="fixed top-0 left-0 right-0 z-[100] bg-red-500 text-white py-2 px-4 flex items-center justify-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] font-bold"
                >
                    <WifiOff className="w-3.5 h-3.5" />
                    Offline Mode — Local library only
                </motion.div>
            )}
            {showReconnected && (
                <motion.div
                    initial={{ y: -50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -50, opacity: 0 }}
                    className="fixed top-0 left-0 right-0 z-[100] bg-green-500 text-white py-2 px-4 flex items-center justify-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] font-bold"
                >
                    <Wifi className="w-3.5 h-3.5" />
                    Connection Restored
                </motion.div>
            )}
        </AnimatePresence>
    );
}
