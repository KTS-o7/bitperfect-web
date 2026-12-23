"use client";

import React from "react";

export function TableHeader() {
  return (
    <div className="sticky top-0 z-20 border-b border-foreground/8 bg-background/85 backdrop-blur-xl">
      <div className="grid grid-cols-[50px_40px_1fr_180px_120px_80px_100px] lg:grid-cols-[50px_40px_1fr_180px_120px_80px_100px] md:grid-cols-[40px_40px_1fr_60px] gap-4 px-6 py-3">
        {/* Track Number */}
        <div className="text-center">
          <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            #
          </span>
        </div>

        {/* Cover Art - Empty header */}
        <div></div>

        {/* Title */}
        <div>
          <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            TITLE
          </span>
        </div>

        {/* Album (Desktop only) */}
        <div className="hidden lg:block">
          <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            ALBUM
          </span>
        </div>

        {/* Quality (Desktop only) */}
        <div className="hidden lg:block">
          <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            QUALITY
          </span>
        </div>

        {/* Duration */}
        <div className="text-right">
          <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            TIME
          </span>
        </div>

        {/* Actions */}
        <div></div>
      </div>
    </div>
  );
}
