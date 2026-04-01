"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { circle } from "@turf/circle";
import type { Photographer, Shoot } from "@/types";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { Camera, MapPin } from "lucide-react";
import { createRoot } from "react-dom/client";
import { useTheme } from "next-themes";
import { DEFAULT_PHOTOGRAPHER_COLOR } from "@/lib/constants";
import { motionDuration } from "@/lib/motion";
import { cssColorToRgba } from "@/lib/map-colors";

interface MapWithRadiusProps {
  photographers: Photographer[];
  shoots: Shoot[];
  selectedShoot: Shoot | null;
  selectedPhotographer: Photographer | null;
  radiusMiles: number;
  onShootSelect: (shoot: Shoot | null) => void;
  onPhotographerClick: (photographer: Photographer) => void;
  highlightedPhotographers?: Set<string>;
}

function createMarkerElement(
  icon: React.ReactNode,
  className: string,
  animate: boolean,
  borderColor?: string
) {
  const el = document.createElement("div");
  el.className = `${className}${animate ? " pin-drop-animation" : ""}`;
  if (borderColor) {
    el.style.borderColor = borderColor;
  }
  const root = createRoot(el);
  root.render(icon);
  return el;
}

function extendBoundsFromRing(
  bounds: mapboxgl.LngLatBounds,
  ring: number[][]
) {
  for (const coord of ring) {
    const lng = coord[0];
    const lat = coord[1];
    bounds.extend([lng, lat]);
  }
}

function addPhotographerTravelLayers(
  m: mapboxgl.Map,
  resolvedTheme: string | undefined,
  photographerColor: string
) {
  const fillRgb = cssColorToRgba(photographerColor, 0.1);
  const lineRgb = cssColorToRgba(photographerColor, 0.85);

  m.addSource("photographer-travel-circle", {
    type: "geojson",
    data: { type: "FeatureCollection", features: [] },
  });

  m.addLayer({
    id: "photographer-travel-fill",
    type: "fill",
    source: "photographer-travel-circle",
    paint: {
      "fill-color": fillRgb,
      "fill-opacity": 1,
      "fill-opacity-transition": { duration: 180, delay: 0 },
    },
  });

  m.addLayer({
    id: "photographer-travel-border",
    type: "line",
    source: "photographer-travel-circle",
    paint: {
      "line-color": lineRgb,
      "line-width": 2,
      "line-dasharray": [2, 3],
      "line-opacity-transition": { duration: 180, delay: 0 },
    },
  });

  m.addSource("photographer-shoot-line", {
    type: "geojson",
    data: { type: "FeatureCollection", features: [] },
  });

  const lineMuted =
    resolvedTheme === "dark"
      ? "rgba(148, 163, 184, 0.55)"
      : "rgba(100, 116, 139, 0.55)";

  m.addLayer({
    id: "photographer-shoot-line",
    type: "line",
    source: "photographer-shoot-line",
    paint: {
      "line-color": lineMuted,
      "line-width": 2,
      "line-dasharray": [4, 4],
      "line-opacity": 0.9,
    },
  });
}

export function MapWithRadius({
  photographers,
  shoots,
  selectedShoot,
  selectedPhotographer,
  radiusMiles,
  onShootSelect,
  onPhotographerClick,
  highlightedPhotographers,
}: MapWithRadiusProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<Map<string, mapboxgl.Marker>>(new Map());
  const [mapLoaded, setMapLoaded] = useState(false);
  /** Increment after theme `style.load` so overlay sources exist before setData. */
  const [styleEpoch, setStyleEpoch] = useState(0);
  const prefersReducedMotion = useReducedMotion();
  const { resolvedTheme } = useTheme();

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";

    const m = new mapboxgl.Map({
      container: mapContainer.current,
      style:
        resolvedTheme === "dark"
          ? "mapbox://styles/mapbox/dark-v11"
          : "mapbox://styles/mapbox/light-v11",
      center: [-82.394, 34.852], // Greenville, SC default
      zoom: 10,
    });

    m.addControl(new mapboxgl.NavigationControl(), "top-right");

    m.on("load", () => {
      m.addSource("radius-circle", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });

      m.addLayer({
        id: "radius-fill",
        type: "fill",
        source: "radius-circle",
        paint: {
          "fill-color":
            resolvedTheme === "dark"
              ? "rgba(96, 165, 250, 0.12)"
              : "rgba(59, 130, 246, 0.1)",
          "fill-opacity": 1,
          "fill-opacity-transition": { duration: 180, delay: 0 },
        },
      });

      m.addLayer({
        id: "radius-border",
        type: "line",
        source: "radius-circle",
        paint: {
          "line-color":
            resolvedTheme === "dark"
              ? "rgba(96, 165, 250, 0.5)"
              : "rgba(59, 130, 246, 0.4)",
          "line-width": 2,
          "line-dasharray": [3, 2],
          "line-opacity-transition": { duration: 180, delay: 0 },
        },
      });

      addPhotographerTravelLayers(
        m,
        resolvedTheme,
        DEFAULT_PHOTOGRAPHER_COLOR
      );

      setMapLoaded(true);
    });

    map.current = m;

    return () => {
      m.remove();
      map.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update map style on theme change
  useEffect(() => {
    if (!map.current || !mapLoaded) return;
    const style =
      resolvedTheme === "dark"
        ? "mapbox://styles/mapbox/dark-v11"
        : "mapbox://styles/mapbox/light-v11";
    map.current.setStyle(style);

    map.current.once("style.load", () => {
      const m = map.current!;
      if (!m.getSource("radius-circle")) {
        m.addSource("radius-circle", {
          type: "geojson",
          data: { type: "FeatureCollection", features: [] },
        });
        m.addLayer({
          id: "radius-fill",
          type: "fill",
          source: "radius-circle",
          paint: {
            "fill-color":
              resolvedTheme === "dark"
                ? "rgba(96, 165, 250, 0.12)"
                : "rgba(59, 130, 246, 0.1)",
            "fill-opacity": 1,
            "fill-opacity-transition": { duration: 180, delay: 0 },
          },
        });
        m.addLayer({
          id: "radius-border",
          type: "line",
          source: "radius-circle",
          paint: {
            "line-color":
              resolvedTheme === "dark"
                ? "rgba(96, 165, 250, 0.5)"
                : "rgba(59, 130, 246, 0.4)",
            "line-width": 2,
            "line-dasharray": [3, 2],
            "line-opacity-transition": { duration: 180, delay: 0 },
          },
        });
      }

      if (!m.getSource("photographer-travel-circle")) {
        addPhotographerTravelLayers(
          m,
          resolvedTheme,
          DEFAULT_PHOTOGRAPHER_COLOR
        );
      }
      setStyleEpoch((n) => n + 1);
    });
  }, [resolvedTheme, mapLoaded]);

  // Update markers for photographers
  const updatePhotographerMarkers = useCallback(() => {
    if (!map.current || !mapLoaded) return;

    const currentIds = new Set(photographers.map((p) => p.id));
    const existingIds = new Set(markersRef.current.keys());

    for (const id of existingIds) {
      if (!currentIds.has(id) && !id.startsWith("shoot-")) {
        markersRef.current.get(id)?.remove();
        markersRef.current.delete(id);
      }
    }

    photographers.forEach((p) => {
      const markerId = p.id;
      const isHighlighted = highlightedPhotographers?.has(p.id);
      const markerColor = p.color || DEFAULT_PHOTOGRAPHER_COLOR;

      if (markersRef.current.has(markerId)) {
        const marker = markersRef.current.get(markerId)!;
        marker.setLngLat([p.longitude, p.latitude]);
        const el = marker.getElement();
        el.className = `photographer-marker${isHighlighted ? " in-radius" : ""}`;
        if (!isHighlighted) {
          el.style.borderColor = markerColor;
        } else {
          el.style.borderColor = "";
        }
      } else {
        const el = createMarkerElement(
          <Camera size={16} strokeWidth={2.5} />,
          `photographer-marker${isHighlighted ? " in-radius" : ""}`,
          !prefersReducedMotion,
          isHighlighted ? undefined : markerColor
        );

        el.addEventListener("click", (e) => {
          e.stopPropagation();
          onPhotographerClick(p);
        });

        const marker = new mapboxgl.Marker({ element: el })
          .setLngLat([p.longitude, p.latitude])
          .addTo(map.current!);

        markersRef.current.set(markerId, marker);
      }
    });
  }, [
    photographers,
    mapLoaded,
    highlightedPhotographers,
    prefersReducedMotion,
    onPhotographerClick,
  ]);

  const updateShootMarkers = useCallback(() => {
    if (!map.current || !mapLoaded) return;

    const currentShootIds = new Set(shoots.map((s) => `shoot-${s.id}`));

    for (const [id, marker] of markersRef.current) {
      if (id.startsWith("shoot-") && !currentShootIds.has(id)) {
        marker.remove();
        markersRef.current.delete(id);
      }
    }

    shoots.forEach((s) => {
      const markerId = `shoot-${s.id}`;
      const isSelected = selectedShoot?.id === s.id;

      if (markersRef.current.has(markerId)) {
        const marker = markersRef.current.get(markerId)!;
        marker.setLngLat([s.longitude, s.latitude]);
        const el = marker.getElement();
        el.className = `shoot-marker${isSelected ? " selected" : ""}`;
      } else {
        const el = createMarkerElement(
          <MapPin size={18} strokeWidth={2.5} />,
          `shoot-marker${isSelected ? " selected" : ""}`,
          !prefersReducedMotion
        );

        el.addEventListener("click", (e) => {
          e.stopPropagation();
          onShootSelect(isSelected ? null : s);
        });

        const marker = new mapboxgl.Marker({ element: el })
          .setLngLat([s.longitude, s.latitude])
          .addTo(map.current!);

        markersRef.current.set(markerId, marker);
      }
    });
  }, [shoots, mapLoaded, selectedShoot, prefersReducedMotion, onShootSelect]);

  useEffect(() => {
    updatePhotographerMarkers();
  }, [updatePhotographerMarkers]);

  useEffect(() => {
    updateShootMarkers();
  }, [updateShootMarkers]);

  // Shoot search radius (selected shoot)
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    const source = map.current.getSource(
      "radius-circle"
    ) as mapboxgl.GeoJSONSource | undefined;
    if (!source) return;

    if (selectedShoot) {
      const radiusCircle = circle(
        [selectedShoot.longitude, selectedShoot.latitude],
        radiusMiles,
        { steps: 64, units: "miles" }
      );
      source.setData(radiusCircle);
    } else {
      source.setData({ type: "FeatureCollection", features: [] });
    }
  }, [selectedShoot, radiusMiles, mapLoaded, resolvedTheme, styleEpoch]);

  // Photographer max travel ring (home + max_distance_miles)
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    const source = map.current.getSource(
      "photographer-travel-circle"
    ) as mapboxgl.GeoJSONSource | undefined;
    if (!source) return;

    const color =
      selectedPhotographer?.color || DEFAULT_PHOTOGRAPHER_COLOR;
    const max = selectedPhotographer?.max_distance_miles;

    if (selectedPhotographer && max != null && max > 0) {
      const travelCircle = circle(
        [selectedPhotographer.longitude, selectedPhotographer.latitude],
        max,
        { steps: 64, units: "miles" }
      );
      source.setData(travelCircle);

      const fillRgb = cssColorToRgba(color, 0.12);
      const lineRgb = cssColorToRgba(color, 0.88);
      if (map.current.getLayer("photographer-travel-fill")) {
        map.current.setPaintProperty(
          "photographer-travel-fill",
          "fill-color",
          fillRgb
        );
        map.current.setPaintProperty(
          "photographer-travel-border",
          "line-color",
          lineRgb
        );
      }
    } else {
      source.setData({ type: "FeatureCollection", features: [] });
    }
  }, [selectedPhotographer, mapLoaded, resolvedTheme, styleEpoch]);

  // Line from photographer home to selected shoot
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    const source = map.current.getSource(
      "photographer-shoot-line"
    ) as mapboxgl.GeoJSONSource | undefined;
    if (!source) return;

    if (selectedPhotographer && selectedShoot) {
      source.setData({
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: {},
            geometry: {
              type: "LineString",
              coordinates: [
                [selectedPhotographer.longitude, selectedPhotographer.latitude],
                [selectedShoot.longitude, selectedShoot.latitude],
              ],
            },
          },
        ],
      });
    } else {
      source.setData({ type: "FeatureCollection", features: [] });
    }
  }, [selectedPhotographer, selectedShoot, mapLoaded, resolvedTheme, styleEpoch]);

  // Camera: fit both overlays when photographer has travel limit; else fly to shoot only
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    const hasTravel =
      selectedPhotographer != null &&
      selectedPhotographer.max_distance_miles != null &&
      selectedPhotographer.max_distance_miles > 0;

    if (hasTravel) {
      const bounds = new mapboxgl.LngLatBounds();

      const travelPoly = circle(
        [
          selectedPhotographer!.longitude,
          selectedPhotographer!.latitude,
        ],
        selectedPhotographer!.max_distance_miles!,
        { steps: 64, units: "miles" }
      );
      extendBoundsFromRing(
        bounds,
        travelPoly.geometry.coordinates[0] as number[][]
      );

      if (selectedShoot) {
        const shootPoly = circle(
          [selectedShoot.longitude, selectedShoot.latitude],
          radiusMiles,
          { steps: 64, units: "miles" }
        );
        extendBoundsFromRing(
          bounds,
          shootPoly.geometry.coordinates[0] as number[][]
        );
        bounds.extend([selectedShoot.longitude, selectedShoot.latitude]);
      }

      bounds.extend([
        selectedPhotographer!.longitude,
        selectedPhotographer!.latitude,
      ]);

      map.current.fitBounds(bounds, {
        padding: 72,
        duration: prefersReducedMotion ? 0 : motionDuration.mapFly * 1000,
        maxZoom: 12,
        essential: true,
      });
      return;
    }

    if (selectedShoot) {
      const flyOptions: Parameters<mapboxgl.Map["flyTo"]>[0] = {
        center: [selectedShoot.longitude, selectedShoot.latitude],
        zoom: Math.max(12, 14 - Math.log2(radiusMiles)),
        essential: true,
      };

      if (prefersReducedMotion) {
        flyOptions.duration = 0;
      } else {
        flyOptions.duration = motionDuration.mapFly * 1000;
      }

      map.current.flyTo(flyOptions);
    }
  }, [
    selectedShoot,
    selectedPhotographer,
    radiusMiles,
    mapLoaded,
    prefersReducedMotion,
    styleEpoch,
  ]);

  return <div ref={mapContainer} className="h-full w-full" />;
}
