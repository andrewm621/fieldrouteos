"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { AddressAutocomplete } from "@/components/map/address-autocomplete";
import { photographerSchema, type PhotographerFormData } from "@/lib/validations";
import { PHOTOGRAPHER_COLORS } from "@/lib/constants";
import { Loader2, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import type { Photographer } from "@/types";
import { cn } from "@/lib/utils";
import { motionDuration, motionEase, withReducedMotion } from "@/lib/motion";

interface PhotographerFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: PhotographerFormData) => Promise<void>;
  initialData?: Photographer | null;
}

export function PhotographerForm({
  open,
  onOpenChange,
  onSubmit,
  initialData,
}: PhotographerFormProps) {
  const [submitState, setSubmitState] = useState<
    "idle" | "loading" | "success"
  >("idle");
  const prefersReducedMotion = useReducedMotion();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<PhotographerFormData>({
    resolver: zodResolver(photographerSchema),
    defaultValues: {
      name: "",
      label: "",
      address: "",
      latitude: 0,
      longitude: 0,
      color: undefined,
      max_distance_miles: null,
    },
  });

  useEffect(() => {
    if (open) {
      reset(
        initialData
          ? {
              name: initialData.name,
              label: initialData.label || "",
              address: initialData.address,
              latitude: initialData.latitude,
              longitude: initialData.longitude,
              color: initialData.color || undefined,
              max_distance_miles: initialData.max_distance_miles ?? null,
            }
          : {
              name: "",
              label: "",
              address: "",
              latitude: 0,
              longitude: 0,
              color: undefined,
              max_distance_miles: null,
            }
      );
    }
  }, [open, initialData, reset]);

  const addressValue = watch("address");
  const colorValue = watch("color");
  const maxDistanceValue = watch("max_distance_miles");

  const handleFormSubmit = async (data: PhotographerFormData) => {
    setSubmitState("loading");
    try {
      await onSubmit(data);
      setSubmitState("success");
      setTimeout(() => {
        setSubmitState("idle");
        reset();
        onOpenChange(false);
      }, 600);
    } catch {
      setSubmitState("idle");
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="data-[state=open]:duration-200 data-[state=closed]:duration-150">
        <SheetHeader>
          <SheetTitle>
            {initialData ? "Edit Photographer" : "Add Photographer"}
          </SheetTitle>
          <SheetDescription>
            {initialData
              ? "Update photographer details."
              : "Add a new photographer to your team."}
          </SheetDescription>
        </SheetHeader>

        <motion.form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="mt-6 space-y-4"
          initial={withReducedMotion(
            prefersReducedMotion,
            { opacity: 1, y: 0 },
            { opacity: 0, y: 6 }
          )}
          animate={{ opacity: 1, y: 0 }}
          transition={withReducedMotion(
            prefersReducedMotion,
            { duration: 0 },
            { duration: motionDuration.base, ease: motionEase.out }
          )}
        >
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              placeholder="Jane Doe"
              {...register("name")}
            />
            <AnimatePresence initial={false}>
              {errors.name && (
                <motion.p
                  initial={withReducedMotion(
                    prefersReducedMotion,
                    { opacity: 1, y: 0 },
                    { opacity: 0, y: -4 }
                  )}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={withReducedMotion(
                    prefersReducedMotion,
                    { duration: 0 },
                    { duration: motionDuration.fast, ease: motionEase.out }
                  )}
                  className="text-xs text-destructive-foreground"
                >
                  {errors.name.message}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="space-y-2">
            <Label htmlFor="label">Label / Role</Label>
            <Input
              id="label"
              placeholder="Lead, Second Shooter, etc."
              {...register("label")}
            />
          </div>

          <div className="space-y-2">
            <Label>Home Address</Label>
            <AddressAutocomplete
              value={addressValue}
              onChange={(val) => setValue("address", val)}
              onSelect={(result) => {
                setValue("address", result.address);
                setValue("latitude", result.latitude);
                setValue("longitude", result.longitude);
              }}
              placeholder="Search for an address..."
            />
            <AnimatePresence initial={false}>
              {errors.address && (
                <motion.p
                  initial={withReducedMotion(
                    prefersReducedMotion,
                    { opacity: 1, y: 0 },
                    { opacity: 0, y: -4 }
                  )}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={withReducedMotion(
                    prefersReducedMotion,
                    { duration: 0 },
                    { duration: motionDuration.fast, ease: motionEase.out }
                  )}
                  className="text-xs text-destructive-foreground"
                >
                  {errors.address.message}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="space-y-2">
            <Label>Color</Label>
            <div className="flex flex-wrap gap-2">
              {PHOTOGRAPHER_COLORS.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  aria-label={c.name}
                  aria-pressed={colorValue === c.value}
                  className={cn(
                    "h-7 w-7 rounded-full border-2 transition-transform hover:scale-110",
                    colorValue === c.value
                      ? "border-foreground scale-110"
                      : "border-transparent"
                  )}
                  style={{ background: c.value }}
                  onClick={() =>
                    setValue("color", colorValue === c.value ? undefined : c.value)
                  }
                />
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Max Travel Distance</Label>
              <span className="text-xs text-muted-foreground">
                {maxDistanceValue ? `${maxDistanceValue} mi` : "No limit"}
              </span>
            </div>
            <Slider
              value={[maxDistanceValue ?? 0]}
              onValueChange={([v]) =>
                setValue("max_distance_miles", v === 0 ? null : v)
              }
              min={0}
              max={100}
              step={5}
            />
            <div className="flex justify-between text-[10px] text-muted-foreground">
              <span>No limit</span>
              <span>100 mi</span>
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={submitState !== "idle"}>
            <AnimatePresence mode="wait">
              {submitState === "loading" && (
                <motion.span
                  key="loading"
                  initial={withReducedMotion<false | { opacity: number; y: number }>(
                    prefersReducedMotion,
                    false,
                    { opacity: 0, y: 2 }
                  )}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={withReducedMotion(
                    prefersReducedMotion,
                    { duration: 0 },
                    { duration: motionDuration.fast, ease: motionEase.out }
                  )}
                  className="flex items-center gap-2"
                >
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </motion.span>
              )}
              {submitState === "success" && (
                <motion.span
                  key="success"
                  initial={withReducedMotion<false | { opacity: number; scale: number; y: number }>(
                    prefersReducedMotion,
                    false,
                    { opacity: 0, scale: 0.95, y: 2 }
                  )}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={withReducedMotion(
                    prefersReducedMotion,
                    { duration: 0 },
                    { duration: motionDuration.fast, ease: motionEase.out }
                  )}
                  className="flex items-center gap-2"
                >
                  <Check className="h-4 w-4" />
                  Saved!
                </motion.span>
              )}
              {submitState === "idle" && (
                <motion.span
                  key="idle"
                  initial={withReducedMotion<false | { opacity: number; y: number }>(
                    prefersReducedMotion,
                    false,
                    { opacity: 0, y: 2 }
                  )}
                  animate={{ opacity: 1 }}
                  transition={withReducedMotion(
                    prefersReducedMotion,
                    { duration: 0 },
                    { duration: motionDuration.fast, ease: motionEase.out }
                  )}
                >
                  {initialData ? "Update" : "Add Photographer"}
                </motion.span>
              )}
            </AnimatePresence>
          </Button>
        </motion.form>
      </SheetContent>
    </Sheet>
  );
}
