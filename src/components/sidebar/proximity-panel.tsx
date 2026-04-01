"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence, useSpring, useTransform } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { AlertTriangle, Camera, Download, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { DEFAULT_PHOTOGRAPHER_COLOR } from "@/lib/constants";
import type { ProximityResult, Shoot } from "@/types";
import { cn } from "@/lib/utils";
import { exportProximityCSV } from "@/lib/export";
import { toast } from "sonner";

interface ProximityPanelProps {
  shoot: Shoot;
  results: ProximityResult[];
  radiusMiles: number;
  onRadiusChange: (value: number) => void;
}

function AnimatedDistance({ value }: { value: number }) {
  const prefersReducedMotion = useReducedMotion();
  const spring = useSpring(0, { stiffness: 100, damping: 20 });
  const display = useTransform(spring, (v) => v.toFixed(1));
  const [displayValue, setDisplayValue] = useState("0.0");

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayValue(value.toFixed(1));
    } else {
      spring.set(value);
    }
  }, [value, spring, prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const unsubscribe = display.on("change", (v) => setDisplayValue(v));
    return unsubscribe;
  }, [display, prefersReducedMotion]);

  return <span>{displayValue}</span>;
}

export function ProximityPanel({
  shoot,
  results,
  radiusMiles,
  onRadiusChange,
}: ProximityPanelProps) {
  const prefersReducedMotion = useReducedMotion();
  const withinRadius = results.filter((r) => r.isWithinRadius);

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.2 }}
      className="space-y-3"
    >
      <div className="space-y-1">
        <h3 className="text-sm font-semibold">Proximity Search</h3>
        <p className="text-xs text-muted-foreground truncate">
          {shoot.title || shoot.address}
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Radius</span>
          <span className="text-xs font-medium">{radiusMiles} mi</span>
        </div>
        <Slider
          value={[radiusMiles]}
          onValueChange={([v]) => onRadiusChange(v)}
          min={0.5}
          max={25}
          step={0.5}
        />
        <div className="flex justify-between text-[10px] text-muted-foreground">
          <span>0.5 mi</span>
          <span>25 mi</span>
        </div>
      </div>

      <Separator />

      <div className="flex items-center justify-between">
        <span className="text-xs font-medium">
          {withinRadius.length} photographer{withinRadius.length !== 1 ? "s" : ""} in range
        </span>
        <div className="flex items-center gap-1.5">
          {results.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 gap-1 px-1.5 text-[10px]"
              onClick={() => {
                exportProximityCSV(shoot, results);
                toast.success("Exported proximity report");
              }}
            >
              <Download className="h-3 w-3" />
              Export
            </Button>
          )}
          <Badge variant="secondary" className="text-[10px]">
            {results.length} total
          </Badge>
        </div>
      </div>

      {results.length === 0 ? (
        <div className="py-6 text-center">
          <p className="text-xs text-muted-foreground">
            No photographers added yet
          </p>
        </div>
      ) : (
        <div className="space-y-1.5">
          <AnimatePresence mode="popLayout">
            {results.map((result, i) => (
              <motion.div
                key={result.photographer.id}
                layout={!prefersReducedMotion}
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, y: 10 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ delay: i * 0.05, duration: 0.15 }}
              >
                <Card
                  className={cn(
                    "transition-colors",
                    result.isWithinRadius
                      ? "border-emerald-500/30 bg-emerald-500/5"
                      : "opacity-60"
                  )}
                >
                  <CardContent className="flex items-center gap-3 p-2.5">
                    <div
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                      style={{
                        backgroundColor: result.isWithinRadius
                          ? `color-mix(in oklch, ${result.photographer.color || DEFAULT_PHOTOGRAPHER_COLOR} 15%, transparent)`
                          : undefined,
                      }}
                    >
                      <Camera
                        className={cn(
                          "h-3.5 w-3.5",
                          !result.isWithinRadius && "text-muted-foreground"
                        )}
                        style={
                          result.isWithinRadius
                            ? { color: result.photographer.color || DEFAULT_PHOTOGRAPHER_COLOR }
                            : undefined
                        }
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-medium">
                          {result.photographer.name}
                        </span>
                        {result.photographer.label && (
                          <Badge
                            variant="secondary"
                            className="shrink-0 text-[9px] px-1.5 py-0"
                          >
                            {result.photographer.label}
                          </Badge>
                        )}
                        {result.photographer.max_distance_miles != null &&
                          result.distanceMiles > result.photographer.max_distance_miles && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                              </TooltipTrigger>
                              <TooltipContent>
                                Exceeds max travel distance ({result.photographer.max_distance_miles} mi)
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
                          result.isWithinRadius
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-muted-foreground"
                        )}
                      >
                        <AnimatedDistance value={result.distanceMiles} />
                      </span>
                      <span className="text-muted-foreground">mi</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>

          {withinRadius.length === 0 && results.length > 0 && (
            <p className="py-2 text-center text-xs text-muted-foreground">
              No photographers within {radiusMiles} mi — try increasing the
              radius
            </p>
          )}
        </div>
      )}
    </motion.div>
  );
}
