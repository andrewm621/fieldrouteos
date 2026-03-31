"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Photographer } from "@/types";

export function usePhotographers() {
  const [photographers, setPhotographers] = useState<Photographer[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchPhotographers = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("photographers")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching photographers:", error);
    } else {
      setPhotographers(data || []);
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchPhotographers();
  }, [fetchPhotographers]);

  const addPhotographer = async (
    photographer: Omit<Photographer, "id" | "created_at" | "updated_at">
  ) => {
    const { data, error } = await supabase
      .from("photographers")
      .insert(photographer)
      .select()
      .single();

    if (error) throw error;
    setPhotographers((prev) => [data, ...prev]);
    return data;
  };

  const updatePhotographer = async (
    id: string,
    updates: Partial<Omit<Photographer, "id" | "created_at">>
  ) => {
    const { data, error } = await supabase
      .from("photographers")
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    setPhotographers((prev) =>
      prev.map((p) => (p.id === id ? data : p))
    );
    return data;
  };

  const deletePhotographer = async (id: string) => {
    const { error } = await supabase
      .from("photographers")
      .delete()
      .eq("id", id);

    if (error) throw error;
    setPhotographers((prev) => prev.filter((p) => p.id !== id));
  };

  return {
    photographers,
    loading,
    addPhotographer,
    updatePhotographer,
    deletePhotographer,
    refetch: fetchPhotographers,
  };
}
