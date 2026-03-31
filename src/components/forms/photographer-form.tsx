"use client";

import { useState } from "react";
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
import { AddressAutocomplete } from "@/components/map/address-autocomplete";
import { photographerSchema, type PhotographerFormData } from "@/lib/validations";
import { Loader2, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import type { Photographer } from "@/types";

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
    defaultValues: initialData
      ? {
          name: initialData.name,
          label: initialData.label || "",
          address: initialData.address,
          latitude: initialData.latitude,
          longitude: initialData.longitude,
        }
      : {
          name: "",
          label: "",
          address: "",
          latitude: 0,
          longitude: 0,
        },
  });

  const addressValue = watch("address");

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
      <SheetContent>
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

        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="mt-6 space-y-4"
        >
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              placeholder="Jane Doe"
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs text-destructive-foreground">
                {errors.name.message}
              </p>
            )}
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
            {errors.address && (
              <p className="text-xs text-destructive-foreground">
                {errors.address.message}
              </p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={submitState !== "idle"}>
            <AnimatePresence mode="wait">
              {submitState === "loading" && (
                <motion.span
                  key="loading"
                  initial={prefersReducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-2"
                >
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </motion.span>
              )}
              {submitState === "success" && (
                <motion.span
                  key="success"
                  initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-2"
                >
                  <Check className="h-4 w-4" />
                  Saved!
                </motion.span>
              )}
              {submitState === "idle" && (
                <motion.span
                  key="idle"
                  initial={prefersReducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  {initialData ? "Update" : "Add Photographer"}
                </motion.span>
              )}
            </AnimatePresence>
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
