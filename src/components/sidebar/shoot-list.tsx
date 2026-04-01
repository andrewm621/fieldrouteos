"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Pencil, Trash2, Plus } from "lucide-react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import type { Shoot } from "@/types";
import { cn } from "@/lib/utils";
import {
  listItemOffset,
  listItemStagger,
  motionDuration,
  motionEase,
  withReducedMotion,
} from "@/lib/motion";

interface ShootListProps {
  shoots: Shoot[];
  loading: boolean;
  selectedShootId: string | null;
  onAdd: () => void;
  onEdit: (shoot: Shoot) => void;
  onDelete: (id: string) => void;
  onSelect: (shoot: Shoot | null) => void;
}

const itemVariants = {
  hidden: { opacity: 0, x: -listItemOffset },
  visible: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -listItemOffset },
};

function formatDate(dateStr: string | null) {
  if (!dateStr) return null;
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function ShootList({
  shoots,
  loading,
  selectedShootId,
  onAdd,
  onEdit,
  onDelete,
  onSelect,
}: ShootListProps) {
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

  if (shoots.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <div className="breathing-animation mb-3 rounded-full bg-muted p-4">
          <MapPin className="h-6 w-6 text-muted-foreground" />
        </div>
        <p className="text-sm font-medium">No shoots yet</p>
        <p className="mb-3 text-xs text-muted-foreground">
          Drop a pin or enter an address to get started
        </p>
        <Button size="sm" onClick={onAdd}>
          <Plus className="mr-1 h-3.5 w-3.5" />
          Add Shoot
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <AnimatePresence mode="popLayout">
        {shoots.map((shoot, i) => (
          <motion.div
            key={shoot.id}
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
              data-clickable
              className={cn(
                "transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent/50 hover:shadow-sm",
                selectedShootId === shoot.id &&
                  "border-primary bg-accent/30 shadow-sm"
              )}
              onClick={() =>
                onSelect(selectedShootId === shoot.id ? null : shoot)
              }
            >
              <CardContent className="group flex items-center gap-3 p-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-destructive/10 transition-transform duration-200 group-hover:scale-105">
                  <MapPin className="h-4 w-4 text-destructive-foreground" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-medium">
                      {shoot.title || shoot.address}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <p className="truncate text-xs text-muted-foreground">
                      {shoot.title ? shoot.address : ""}
                    </p>
                    {shoot.shoot_date && (
                      <Badge variant="outline" className="shrink-0 text-[10px]">
                        {formatDate(shoot.shoot_date)}
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="flex shrink-0 gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 gap-1 px-1.5 text-xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(shoot);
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
                      onDelete(shoot.id);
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
