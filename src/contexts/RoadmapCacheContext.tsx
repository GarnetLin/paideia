'use client';

import {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from 'react';
import { GeneratedRoadmap, roadmapService } from '../services/api';

interface RoadmapCacheContextType {
  roadmaps: GeneratedRoadmap[];
  roadmapCache: Map<number, GeneratedRoadmap>;
  isLoading: boolean;
  fetchRoadmaps: (forceRefresh?: boolean) => Promise<void>;
  getRoadmapById: (
    id: number,
    forceRefresh?: boolean
  ) => Promise<GeneratedRoadmap | null>;
  invalidateRoadmap: (id: number) => void;
  invalidateAll: () => void;
  updateRoadmapInCache: (roadmap: GeneratedRoadmap) => void;
}

const RoadmapCacheContext = createContext<RoadmapCacheContextType | undefined>(
  undefined
);

export function RoadmapCacheProvider({ children }: { children: ReactNode }) {
  const [roadmaps, setRoadmaps] = useState<GeneratedRoadmap[]>([]);
  const [roadmapCache, setRoadmapCache] = useState<
    Map<number, GeneratedRoadmap>
  >(new Map());
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  // Fetch all roadmaps
  const fetchRoadmaps = useCallback(
    async (forceRefresh = false) => {
      // If we have cached data and not forcing refresh, return early
      if (roadmaps.length > 0 && !forceRefresh && !isFetching) return;

      // If already fetching, wait for it to complete (don't start another fetch)
      if (isFetching && !forceRefresh) return;

      setIsFetching(true);
      setIsLoading(true);
      try {
        const fetchedRoadmaps = await roadmapService.getMyRoadmaps();
        setRoadmaps(fetchedRoadmaps);

        // Update individual roadmap cache
        const newCache = new Map(roadmapCache);
        fetchedRoadmaps.forEach((roadmap) => {
          if (roadmap.id) {
            newCache.set(roadmap.id, roadmap);
          }
        });
        setRoadmapCache(newCache);
      } catch (error) {
        console.error('Error fetching roadmaps:', error);
      } finally {
        setIsLoading(false);
        setIsFetching(false);
      }
    },
    [roadmaps.length, roadmapCache, isFetching]
  );

  // Get roadmap by ID (with caching)
  const getRoadmapById = useCallback(
    async (
      id: number,
      forceRefresh = false
    ): Promise<GeneratedRoadmap | null> => {
      // Check cache first
      if (!forceRefresh && roadmapCache.has(id)) {
        return roadmapCache.get(id) || null;
      }

      setIsLoading(true);
      try {
        const roadmap = await roadmapService.getRoadmapById(id);

        // Update cache
        const newCache = new Map(roadmapCache);
        newCache.set(id, roadmap);
        setRoadmapCache(newCache);

        // Update in roadmaps array if it exists
        setRoadmaps((prev) => {
          const index = prev.findIndex((r) => r.id === id);
          if (index !== -1) {
            const updated = [...prev];
            updated[index] = roadmap;
            return updated;
          }
          return prev;
        });

        return roadmap;
      } catch (error) {
        console.error('Error fetching roadmap by ID:', error);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [roadmapCache]
  );

  // Invalidate a specific roadmap from cache
  const invalidateRoadmap = useCallback(
    (id: number) => {
      const newCache = new Map(roadmapCache);
      newCache.delete(id);
      setRoadmapCache(newCache);

      setRoadmaps((prev) => prev.filter((r) => r.id !== id));
    },
    [roadmapCache]
  );

  // Invalidate all cache
  const invalidateAll = useCallback(() => {
    setRoadmapCache(new Map());
    setRoadmaps([]);
  }, []);

  // Update a roadmap in cache
  const updateRoadmapInCache = useCallback(
    (roadmap: GeneratedRoadmap) => {
      if (!roadmap.id) return;

      // Update in cache
      const newCache = new Map(roadmapCache);
      newCache.set(roadmap.id, roadmap);
      setRoadmapCache(newCache);

      // Update in roadmaps array
      setRoadmaps((prev) => {
        const index = prev.findIndex((r) => r.id === roadmap.id);
        if (index !== -1) {
          const updated = [...prev];
          updated[index] = roadmap;
          return updated;
        }
        return prev;
      });
    },
    [roadmapCache]
  );

  return (
    <RoadmapCacheContext.Provider
      value={{
        roadmaps,
        roadmapCache,
        isLoading,
        fetchRoadmaps,
        getRoadmapById,
        invalidateRoadmap,
        invalidateAll,
        updateRoadmapInCache,
      }}
    >
      {children}
    </RoadmapCacheContext.Provider>
  );
}

export function useRoadmapCache() {
  const context = useContext(RoadmapCacheContext);
  if (context === undefined) {
    throw new Error(
      'useRoadmapCache must be used within a RoadmapCacheProvider'
    );
  }
  return context;
}
