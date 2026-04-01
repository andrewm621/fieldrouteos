"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Camera, Pencil, Trash2, Plus } from "lucide-react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { DEFAULT_PHOTOGRAPHER_COLOR } from "@/lib/constants";
import { cn } from "@/lib/utils";
import {
  listItemOffset,
  listItemStagger,
  motionDuration,
  motionEase,
  withReducedMotion,
} from "@/lib/motion";
import type { Photographer } from "@/types";

interface PhotographerListProps {
  photographers: Photographer[];
  loading: boolean;
  selectedPhotographerId?: string | null;
  onAdd: () => void;
  onEdit: (photographer: Photographer) => void;
  onDelete: (id: string) => void;
  onSelect?: (photographer: Photographer) => void;
}

const itemVariants = {
  hidden: { opacity: 0, x: -listItemOffset },
  visible: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -listItemOffset },
};

export function PhotographerList({
  photographers,
  loading,
  selectedPhotographerId,
  onAdd,
  onEdit,
  onDelete,
  onSelect,
}: PhotographerListProps) {
  const prefersReducedMotion = useReducedMotion();

  if (loading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    );
  }

  if (photographers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <div className="breathing-animation mb-3 rounded-full bg-muted p-4">
          <Camera className="h-6 w-6 text-muted-foreground" />
        </div>
        <p className="text-sm font-medium">No photographers yet</p>
        <p className="mb-3 text-xs text-muted-foreground">
          Add your first photographer to get started
        </p>
        <Button size="sm" onClick={onAdd}>
          <Plus className="mr-1 h-3.5 w-3.5" />
          Add Photographer
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <AnimatePresence mode="popLayout">
        {photographers.map((photographer, i) => (
          <motion.div
            key={photographer.id}
            layout={!prefersReducedMotion}
            variants={prefersReducedMotion ? undefined : itemVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={withReducedMotion(
              prefersReducedMotion,
              { duration: 0 },
              { delay: i * listItemStagger, duration: motionDuration.base, ease: motionEase.out }
            )}
          >
            <Card
              data-clickable={onSelect ? true : undefined}
              className={cn(
                "group transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm",
                onSelect && "hover:bg-accent/50",
                selectedPhotographerId === photographer.id &&
                  "border-primary bg-accent/30 shadow-sm"
              )}
              onClick={() => onSelect?.(photographer)}
            >
              <CardContent className="flex items-center gap-3 p-3">
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-transform duration-200 group-hover:scale-105"
                  style={{
                    backgroundColor: `color-mix(in oklch, ${photographer.color || DEFAULT_PHOTOGRAPHER_COLOR} 15%, transparent)`,
                  }}
                >
                  <Camera
                    className="h-4 w-4"
                    style={{ color: photographer.color || DEFAULT_PHOTOGRAPHER_COLOR }}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-medium">
                      {photographer.name}
                    </span>
                    {photographer.label && (
                      <Badge variant="secondary" className="shrink-0 text-[10px]">
                        {photographer.label}
                      </Badge>
                    )}
                  </div>
                  <p className="truncate text-xs text-muted-foreground">
                    {photographer.address}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 gap-1 px-1.5 text-xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(photographer);
                    }}
                  >
                    <Pencil className="h-3 w-3" />
                    <span className="sr-only sm:not-sr-only">Edit</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 gap-1 px-1.5 text-xs text-destructive-foreground hover:text-destructive-foreground"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(photographer.id);
                    }}
                  >
                    <Trash2 className="h-3 w-3" />
                    <span className="sr-only sm:not-sr-only">Del</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
