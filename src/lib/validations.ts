import { z } from "zod";

export const photographerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  label: z.string().optional(),
  address: z.string().min(1, "Address is required"),
  latitude: z.number(),
  longitude: z.number(),
  color: z.string().optional(),
  max_distance_miles: z.number().nullable().optional(),
});

export const shootSchema = z.object({
  title: z.string().optional(),
  address: z.string().min(1, "Address is required"),
  latitude: z.number(),
  longitude: z.number(),
  shoot_date: z.string().optional(),
  notes: z.string().optional(),
});

export type PhotographerFormData = z.infer<typeof photographerSchema>;
export type ShootFormData = z.infer<typeof shootSchema>;
