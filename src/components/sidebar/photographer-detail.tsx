"use client";

import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import {
  AlertTriangle,
  Camera,
  MapPin,
  Navigation,
  Pencil,
  Trash2,
} from "lucide-react";
import { distance } from "@turf/distance";
import { point } from "@turf/helpers";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { DEFAULT_PHOTOGRAPHER_COLOR } from "@/lib/constants";
import {
  listItemStagger,
  motionDuration,
  motionEase,
  withReducedMotion,
} from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { Photographer, Shoot } from "@/types";

interface PhotographerDetailProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  photographer: Photographer | null;
  shoots: Shoot[];
  onEdit: (photographer: Photographer) => void;
  onDelete: (id: string) => void;
}

interface ShootWithDistance {
  shoot: Shoot;
  distanceMiles: number;
  exceedsMax: boolean;
  withinMax: boolean;
}

function formatDate(dateStr: string | null) {
  if (!dateStr) return null;
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

export function PhotographerDetail({
  open,
  onOpenChange,
  photographer,
  shoots,
  onEdit,
  onDelete,
}: PhotographerDetailProps) {
  const prefersReducedMotion = useReducedMotion();

  const shootsWithDistance = useMemo<ShootWithDistance[]>(() => {
    if (!photographer || shoots.length === 0) return [];

    const from = point([photographer.longitude, photographer.latitude]);

    return shoots
      .map((shoot) => {
        const to = point([shoot.longitude, shoot.latitude]);
        const dist = distance(from, to, { units: "miles" });
        const distanceMiles = Math.round(dist * 100) / 100;
        const exceedsMax =
          photographer.max_distance_miles != null &&
          distanceMiles > photographer.max_distance_miles;
        const withinMax =
          photographer.max_distance_miles == null ||
          distanceMiles <= photographer.max_distance_miles;

        return { shoot, distanceMiles, exceedsMax, withinMax };
      })
      .sort((a, b) => a.distanceMiles - b.distanceMiles);
  }, [photographer, shoots]);

  const nearestDistance =
    shootsWithDistance.length > 0 ? shootsWithDistance[0].distanceMiles : null;

  const color = photographer?.color || DEFAULT_PHOTOGRAPHER_COLOR;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex flex-col gap-0 overflow-y-auto p-0 sm:max-w-sm">
        {photographer && (
          <>
            {/* Header */}
            <SheetHeader className="space-y-3 p-4 pb-0">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: `color-mix(in oklch, ${color} 15%, transparent)`,
                  }}
                >
                  <Camera className="h-5 w-5" style={{ color }} />
                </div>
                <div className="min-w-0 flex-1">
                  <SheetTitle className="truncate text-base">
                    {photographer.name}
                  </SheetTitle>
                  <div className="flex items-center gap-2">
                    {photographer.label && (
                      <Badge variant="secondary" className="text-[10px]">
                        {photographer.label}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                {photographer.address}
              </p>
              {photographer.max_distance_miles != null && (
                <p className="text-xs text-muted-foreground">
                  Map: dashed ring from home shows max travel ({photographer.max_distance_miles}{" "}
                  mi). Blue area around a selected shoot is search radius, not travel limit.
                </p>
              )}
            </SheetHeader>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-2 px-4 py-3">
              <div className="rounded-md bg-muted/50 px-2.5 py-2 text-center">
                <p className="text-lg font-semibold">{shoots.length}</p>
                <p className="text-[10px] text-muted-foreground">
                  Total Shoots
                </p>
              </div>
              <div className="rounded-md bg-muted/50 px-2.5 py-2 text-center">
                <p className="text-lg font-semibold">
                  {nearestDistance != null ? `${nearestDistance.toFixed(1)}` : "—"}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  Nearest (mi)
                </p>
              </div>
              <div className="rounded-md bg-muted/50 px-2.5 py-2 text-center">
                <p className="text-lg font-semibold">
                  {photographer.max_distance_miles != null
                    ? `${photographer.max_distance_miles}`
                    : "∞"}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  Max Travel
                </p>
              </div>
            </div>

            <Separator />

            {/* Shoot list */}
            <div className="flex-1 px-4 py-3">
              <div className="mb-2 flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  All Shoots by Distance
                </span>
              </div>

              {shootsWithDistance.length === 0 ? (
                <div className="py-6 text-center">
                  <p className="text-xs text-muted-foreground">
                    No shoots added yet
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <AnimatePresence mode="popLayout">
                    {shootsWithDistance.map((item, i) => (
                      <motion.div
                        key={item.shoot.id}
                        layout={!prefersReducedMotion}
                        variants={prefersReducedMotion ? undefined : itemVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        transition={withReducedMotion(
                          prefersReducedMotion,
                          { duration: 0 },
                          {
                            delay: i * listItemStagger,
                            duration: motionDuration.base,
                            ease: motionEase.out,
                          }
                        )}
                      >
                        <Card
                          className={cn(
                            "transition-colors",
                            item.withinMax
                              ? "border-emerald-500/30 bg-emerald-500/5"
                              : "opacity-60"
                          )}
                        >
                          <CardContent className="flex items-center gap-3 p-2.5">
                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-destructive/10">
                              <MapPin className="h-3.5 w-3.5 text-destructive-foreground" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <span className="truncate text-xs font-medium">
                                  {item.shoot.title || item.shoot.address}
                                </span>
                                {item.shoot.shoot_date && (
                                  <Badge
                                    variant="outline"
                                    className="shrink-0 text-[9px] px-1.5 py-0"
                                  >
                                    {formatDate(item.shoot.shoot_date)}
                                  </Badge>
                                )}
                                {item.exceedsMax && (
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      Exceeds max travel distance (
                                      {photographer.max_distance_miles} mi)
                                    </TooltipContent>
                                  </Tooltip>
                                )}
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-1 text-xs">
                              <Navigation className="h-3 w-3 text-muted-foreground" />
                              <span
                                className={cn(
                                  "font-mono font-medium",
                                  item.withinMax
                                    ? "text-emerald-600 dark:text-emerald-400"
                                    : "text-muted-foreground"
                                )}
                              >
                                {item.distanceMiles.toFixed(1)}
                              </span>
                              <span className="text-muted-foreground">mi</span>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            <Separator />

            {/* Actions footer */}
            <div className="flex gap-2 px-4 py-3">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 gap-1.5 text-xs"
                onClick={() => {
                  onOpenChange(false);
                  onEdit(photographer);
                }}
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex-1 gap-1.5 text-xs text-destructive-foreground hover:bg-destructive/10 hover:text-destructive-foreground"
                onClick={() => {
                  onOpenChange(false);
                  onDelete(photographer.id);
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
