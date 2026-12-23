"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { Search, X, ArrowLeft, AudioLines } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface MobileSearchHeaderProps {
  onSearch: (query: string) => void;
  isLoading?: boolean;
  initialQuery?: string;
}

export function MobileSearchHeader({
  onSearch,
  isLoading = false,
  initialQuery = "",
}: MobileSearchHeaderProps) {
  const [query, setQuery] = useState(initialQuery);
  const [isExpanded, setIsExpanded] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (query.trim()) {
        onSearch(query.trim());
        // Blur input after search on mobile
        inputRef.current?.blur();
      }
    },
    [query, onSearch]
  );

  const handleClear = useCallback(() => {
    setQuery("");
    inputRef.current?.focus();
  }, []);

  const handleExpand = useCallback(() => {
    setIsExpanded(true);
    // Focus input after animation
    setTimeout(() => inputRef.current?.focus(), 100);
  }, []);

  const handleCollapse = useCallback(() => {
    setIsExpanded(false);
    inputRef.current?.blur();
  }, []);

  // Close on escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isExpanded) {
        handleCollapse();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isExpanded, handleCollapse]);

  return (
    <header className="sticky top-0 z-30 border-b border-foreground/8 bg-background/85 backdrop-blur-xl lg:hidden">
      <div className="px-4 py-3">
        <AnimatePresence mode="wait">
          {isExpanded ? (
            <motion.form
              key="expanded"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onSubmit={handleSubmit}
              className="flex items-center gap-3"
            >
              {/* Back button */}
              <button
                type="button"
                onClick={handleCollapse}
                className="-ml-2 flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground active:bg-foreground/10"
                aria-label="Close search"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>

              {/* Input container */}
              <div className="flex-1 relative">
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="SEARCH MUSIC"
                  disabled={isLoading}
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  enterKeyHint="search"
                  className="w-full rounded-full border border-foreground/10 bg-foreground/5 py-2.5 pl-4 pr-10 text-base text-foreground placeholder:text-muted-foreground outline-none transition-colors duration-200 focus:border-foreground/25 disabled:opacity-50"
                />

                {/* Clear button */}
                {query && !isLoading && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="absolute right-0 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground"
                    aria-label="Clear search"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            </motion.form>
          ) : (
            <motion.div
              key="collapsed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="flex items-center justify-between"
            >
              {/* Logo */}
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-background">
                  <AudioLines className="h-4 w-4" />
                </span>
                <h1 className="text-sm font-semibold tracking-tight text-foreground">
                  bitperfect
                </h1>
              </div>

              {/* Search button */}
              <button
                onClick={handleExpand}
                className="flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground active:bg-foreground/10"
                aria-label="Open search"
              >
                <Search className="w-5 h-5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading indicator */}
        {isLoading && (
          <div className="absolute bottom-0 left-0 right-0 h-[2px] overflow-hidden bg-foreground/10">
            <motion.div
              className="h-full w-1/3 bg-brand"
              animate={{ x: ["-100%", "400%"] }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            />
          </div>
        )}
      </div>
    </header>
  );
}
