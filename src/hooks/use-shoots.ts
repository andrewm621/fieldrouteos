"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Shoot } from "@/types";

export function useShoots() {
  const [shoots, setShoots] = useState<Shoot[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchShoots = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("shoots")
      .select("*")
      .order("shoot_date", { ascending: true });

    if (error) {
      console.error("Error fetching shoots:", error);
    } else {
      setShoots(data || []);
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchShoots();
  }, [fetchShoots]);

  const addShoot = async (
    shoot: Omit<Shoot, "id" | "created_at">
  ) => {
    const { data, error } = await supabase
      .from("shoots")
      .insert(shoot)
      .select()
      .single();

    if (error) throw error;
    setShoots((prev) => [...prev, data].sort((a, b) => {
      if (!a.shoot_date) return 1;
      if (!b.shoot_date) return -1;
      return new Date(a.shoot_date).getTime() - new Date(b.shoot_date).getTime();
    }));
    return data;
  };

  const updateShoot = async (
    id: string,
    updates: Partial<Omit<Shoot, "id" | "created_at">>
  ) => {
    const { data, error } = await supabase
      .from("shoots")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    setShoots((prev) =>
      prev.map((s) => (s.id === id ? data : s))
    );
    return data;
  };

  const deleteShoot = async (id: string) => {
    const { error } = await supabase
      .from("shoots")
      .delete()
      .eq("id", id);

    if (error) throw error;
    setShoots((prev) => prev.filter((s) => s.id !== id));
  };

  return {
    shoots,
    loading,
    addShoot,
    updateShoot,
    deleteShoot,
    refetch: fetchShoots,
  };
}
