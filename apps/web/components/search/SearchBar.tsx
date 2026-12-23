"use client";

import { useState, useCallback } from "react";
import { Loader2, Search, X } from "lucide-react";

interface SearchBarProps {
  onSearch: (query: string) => void;
  isLoading?: boolean;
  size?: "sm" | "lg";
  placeholder?: string;
}

export function SearchBar({
  onSearch,
  isLoading = false,
  size = "sm",
  placeholder = "Songs, albums or artists",
}: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (query.trim()) {
        onSearch(query.trim());
      }
    },
    [query, onSearch],
  );

  const handleClear = useCallback(() => {
    setQuery("");
  }, []);

  const large = size === "lg";

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="relative">
        <Search
          className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors duration-200 ${
            isFocused ? "text-foreground" : ""
          } ${large ? "h-5 w-5" : "h-4 w-4"}`}
        />

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          disabled={isLoading}
          className={`w-full rounded-full border bg-foreground/5 pl-11 pr-28 text-foreground placeholder:text-muted-foreground outline-none transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${
            large
              ? "py-4 text-base focus:bg-foreground/[0.08]"
              : "py-2.5 text-sm focus:bg-foreground/[0.08]"
          } ${
            isFocused
              ? "border-foreground/25"
              : "border-foreground/10 hover:border-foreground/20"
          }`}
        />

        {query && !isLoading && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="absolute right-[6.5rem] top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground transition-colors duration-200 hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        <button
          type="submit"
          disabled={isLoading || !query.trim()}
          aria-label="Search"
          className="absolute right-1.5 top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full bg-foreground px-4 font-semibold text-background transition-opacity duration-200 hover:opacity-85 disabled:opacity-30"
          style={{ height: large ? 40 : 34 }}
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <span className={large ? "text-sm" : "text-xs"}>Search</span>
          )}
        </button>
      </div>
    </form>
  );
}
