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

interface MapWithRadiusProps {
  photographers: Photographer[];
  shoots: Shoot[];
  selectedShoot: Shoot | null;
  radiusMiles: number;
  onShootSelect: (shoot: Shoot | null) => void;
  onPhotographerClick: (photographer: Photographer) => void;
  highlightedPhotographers?: Set<string>;
}

function createMarkerElement(
  icon: React.ReactNode,
  className: string,
  animate: boolean
) {
  const el = document.createElement("div");
  el.className = `${className}${animate ? " pin-drop-animation" : ""}`;
  const root = createRoot(el);
  root.render(icon);
  return el;
}

export function MapWithRadius({
  photographers,
  shoots,
  selectedShoot,
  radiusMiles,
  onShootSelect,
  onPhotographerClick,
  highlightedPhotographers,
}: MapWithRadiusProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<Map<string, mapboxgl.Marker>>(new Map());
  const [mapLoaded, setMapLoaded] = useState(false);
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
      // Add radius source and layer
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
        },
      });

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

    // Re-add radius source/layer after style change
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
          },
        });
      }
    });
  }, [resolvedTheme, mapLoaded]);

  // Update markers for photographers
  const updatePhotographerMarkers = useCallback(() => {
    if (!map.current || !mapLoaded) return;

    const currentIds = new Set(photographers.map((p) => p.id));
    const existingIds = new Set(markersRef.current.keys());

    // Remove markers that no longer exist
    for (const id of existingIds) {
      if (!currentIds.has(id) && !id.startsWith("shoot-")) {
        markersRef.current.get(id)?.remove();
        markersRef.current.delete(id);
      }
    }

    // Add/update photographer markers
    photographers.forEach((p) => {
      const markerId = p.id;
      const isHighlighted = highlightedPhotographers?.has(p.id);

      if (markersRef.current.has(markerId)) {
        // Update existing marker position and class
        const marker = markersRef.current.get(markerId)!;
        marker.setLngLat([p.longitude, p.latitude]);
        const el = marker.getElement();
        el.className = `photographer-marker${isHighlighted ? " in-radius" : ""}`;
      } else {
        // Create new marker
        const el = createMarkerElement(
          <Camera size={16} strokeWidth={2.5} />,
          `photographer-marker${isHighlighted ? " in-radius" : ""}`,
          !prefersReducedMotion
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

  // Update markers for shoots
  const updateShootMarkers = useCallback(() => {
    if (!map.current || !mapLoaded) return;

    const currentShootIds = new Set(shoots.map((s) => `shoot-${s.id}`));

    // Remove old shoot markers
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

  // Update radius circle
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    const source = map.current.getSource(
      "radius-circle"
    ) as mapboxgl.GeoJSONSource;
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
  }, [selectedShoot, radiusMiles, mapLoaded]);

  // Fly to selected shoot
  useEffect(() => {
    if (!map.current || !selectedShoot) return;

    const flyOptions: Parameters<mapboxgl.Map["flyTo"]>[0] = {
      center: [selectedShoot.longitude, selectedShoot.latitude],
      zoom: Math.max(12, 14 - Math.log2(radiusMiles)),
      essential: true,
    };

    if (prefersReducedMotion) {
      flyOptions.duration = 0;
    } else {
      flyOptions.duration = 1200;
    }

    map.current.flyTo(flyOptions);
  }, [selectedShoot, prefersReducedMotion, radiusMiles]);

  return (
    <div ref={mapContainer} className="h-full w-full" />
  );
}
