"use client";

import { useMemo } from "react";
import { distance } from "@turf/distance";
import { point } from "@turf/helpers";
import type { Photographer, ProximityResult } from "@/types";

export function useProximitySearch(
  center: { lng: number; lat: number } | null,
  radiusMiles: number,
  photographers: Photographer[]
): ProximityResult[] {
  return useMemo(() => {
    if (!center || photographers.length === 0) return [];

    const from = point([center.lng, center.lat]);

    return photographers
      .map((photographer) => {
        const to = point([photographer.longitude, photographer.latitude]);
        const dist = distance(from, to, { units: "miles" });
        return {
          photographer,
          distanceMiles: Math.round(dist * 100) / 100,
          isWithinRadius: dist <= radiusMiles,
        };
      })
      .sort((a, b) => a.distanceMiles - b.distanceMiles);
  }, [center, radiusMiles, photographers]);
}
