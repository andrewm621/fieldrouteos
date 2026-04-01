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
import { Textarea } from "@/components/ui/textarea";
import { AddressAutocomplete } from "@/components/map/address-autocomplete";
import { shootSchema, type ShootFormData } from "@/lib/validations";
import { Loader2, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import type { Shoot } from "@/types";
import { motionDuration, motionEase, withReducedMotion } from "@/lib/motion";

interface ShootFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: ShootFormData) => Promise<void>;
  initialData?: Shoot | null;
}

export function ShootForm({
  open,
  onOpenChange,
  onSubmit,
  initialData,
}: ShootFormProps) {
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
  } = useForm<ShootFormData>({
    resolver: zodResolver(shootSchema),
    defaultValues: {
      title: "",
      address: "",
      latitude: 0,
      longitude: 0,
      shoot_date: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (open) {
      reset(
        initialData
          ? {
              title: initialData.title || "",
              address: initialData.address,
              latitude: initialData.latitude,
              longitude: initialData.longitude,
              shoot_date: initialData.shoot_date || "",
              notes: initialData.notes || "",
            }
          : {
              title: "",
              address: "",
              latitude: 0,
              longitude: 0,
              shoot_date: "",
              notes: "",
            }
      );
    }
  }, [open, initialData, reset]);

  const addressValue = watch("address");

  const handleFormSubmit = async (data: ShootFormData) => {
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
            {initialData ? "Edit Shoot" : "Add Shoot"}
          </SheetTitle>
          <SheetDescription>
            {initialData
              ? "Update shoot details."
              : "Add a new shoot location."}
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
            <Label htmlFor="title">Title (optional)</Label>
            <Input
              id="title"
              placeholder="Wedding at Falls Park"
              {...register("title")}
            />
          </div>

          <div className="space-y-2">
            <Label>Location</Label>
            <AddressAutocomplete
              value={addressValue}
              onChange={(val) => setValue("address", val)}
              onSelect={(result) => {
                setValue("address", result.address);
                setValue("latitude", result.latitude);
                setValue("longitude", result.longitude);
              }}
              placeholder="Search for a location..."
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
            <Label htmlFor="shoot_date">Date</Label>
            <Input
              id="shoot_date"
              type="date"
              {...register("shoot_date")}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              placeholder="Any additional details..."
              rows={3}
              {...register("notes")}
            />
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
                  {initialData ? "Update" : "Add Shoot"}
                </motion.span>
              )}
            </AnimatePresence>
          </Button>
        </motion.form>
      </SheetContent>
    </Sheet>
  );
}
