// Inferred by React Plumber. Review token sources and habits with the design owner.
// Tokens proposed from your code were written to app/globals.css; each has a drafted reason to confirm.
// Components: 0 found in @/components/ui.
export default {
  "css": "app/globals.css",
  "decisions": {
    "radius": {
      "inferred": true,
      "from": [
        "css:app/globals.css#--radius-*" // 7 tokens; its name begins --radius-
      ]
    },
    "color": {
      "inferred": true,
      "from": [
        "css:app/globals.css#--color-*" // 33 tokens; its name begins --color-
      ]
    },
    "type": {
      "inferred": true,
      "from": [
        "css:app/globals.css#--text-*", // 10 tokens; its name begins --text-
        "css:app/globals.css#--tracking-*", // 6 tokens; its name begins --tracking-
        "css:app/globals.css#--font-*", // 8 tokens; its name begins --font-
        "css:app/globals.css#--leading-*" // 4 tokens; its name begins --leading-
      ]
    },
    "motion": {
      "inferred": true,
      "from": [
        "css:app/globals.css#--duration-*", // 4 tokens; its name begins --duration-
        "css:app/globals.css#--ease-*" // 2 tokens; its name begins --ease-
      ]
    },
    "elevation": {
      "inferred": true,
      "from": [
        "css:app/globals.css#--shadow-*" // 5 tokens; its name begins --shadow-
      ]
    },
    "z": {
      "inferred": true,
      "from": [
        "css:app/globals.css#--z-*" // 7 tokens; its name begins --z-
      ]
    }
  },
  "components": {
    "from": "@/components/ui"
  },
  "habits": [
    "hover-gate", // 2 breaks
    "focus-outline", // 2 breaks
    "transition-named", // 38 breaks
    "no-ease-in", // 0 breaks
    // "logical-inline", // 153 breaks
    // "viewport-dynamic", // 22 breaks
    // "safe-area-fallback", // 7 breaks
    // "overflow-clip", // 14 breaks
    // "overscroll-contain", // 10 breaks
    // "tracking-em", // 0 breaks
    // "composited-motion", // 0 breaks
    // "reduced-motion-fade", // 0 breaks
    // "font-metrics", // 0 breaks
    // "real-quotes", // 4 breaks
    // "color-scheme", // 1 breaks
  ]
};
