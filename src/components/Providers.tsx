"use client";

import { RoadmapCacheProvider } from "../contexts/RoadmapCacheContext";
import { ThemeProvider } from "../contexts/ThemeContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <RoadmapCacheProvider>{children}</RoadmapCacheProvider>
    </ThemeProvider>
  );
}

