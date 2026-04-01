"use client";

import { useCallback, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { MapWithRadius } from "@/components/map/map-with-radius";
import { PhotographerList } from "@/components/sidebar/photographer-list";
import { ShootList } from "@/components/sidebar/shoot-list";
import { ProximityPanel } from "@/components/sidebar/proximity-panel";
import { PhotographerDetail } from "@/components/sidebar/photographer-detail";
import { PhotographerForm } from "@/components/forms/photographer-form";
import { ShootForm } from "@/components/forms/shoot-form";
import { Header } from "@/components/layout/header";
import { usePhotographers } from "@/hooks/use-photographers";
import { useShoots } from "@/hooks/use-shoots";
import { useProximitySearch } from "@/hooks/use-proximity-search";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import {
  Camera,
  Download,
  MapPin,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { toast } from "sonner";
import type { Photographer, Shoot } from "@/types";
import type { PhotographerFormData, ShootFormData } from "@/lib/validations";
import { motionDuration, motionEase, withReducedMotion } from "@/lib/motion";
import { exportPhotographerRosterCSV } from "@/lib/export";

export function Dashboard() {
  const {
    photographers,
    loading: photographersLoading,
    addPhotographer,
    updatePhotographer,
    deletePhotographer,
  } = usePhotographers();

  const {
    shoots,
    loading: shootsLoading,
    addShoot,
    updateShoot,
    deleteShoot,
  } = useShoots();

  const [selectedShoot, setSelectedShoot] = useState<Shoot | null>(null);
  const [radiusMiles, setRadiusMiles] = useState(5);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Form states
  const [photographerFormOpen, setPhotographerFormOpen] = useState(false);
  const [shootFormOpen, setShootFormOpen] = useState(false);
  const [editingPhotographer, setEditingPhotographer] =
    useState<Photographer | null>(null);
  const [editingShoot, setEditingShoot] = useState<Shoot | null>(null);
  const [detailPhotographer, setDetailPhotographer] =
    useState<Photographer | null>(null);

  const prefersReducedMotion = useReducedMotion();

  const shootCenter = selectedShoot
    ? { lng: selectedShoot.longitude, lat: selectedShoot.latitude }
    : null;

  const proximityResults = useProximitySearch(
    shootCenter,
    radiusMiles,
    photographers
  );

  const highlightedPhotographers = useMemo(() => {
    return new Set(
      proximityResults
        .filter((r) => r.isWithinRadius)
        .map((r) => r.photographer.id)
    );
  }, [proximityResults]);

  // Handlers
  const handleAddPhotographer = async (data: PhotographerFormData) => {
    try {
      await addPhotographer({
        name: data.name,
        label: data.label || null,
        address: data.address,
        latitude: data.latitude,
        longitude: data.longitude,
        color: data.color || null,
        max_distance_miles: data.max_distance_miles ?? null,
      });
      toast.success("Photographer added");
    } catch {
      toast.error("Failed to add photographer");
      throw new Error("Failed");
    }
  };

  const handleUpdatePhotographer = async (data: PhotographerFormData) => {
    if (!editingPhotographer) return;
    try {
      await updatePhotographer(editingPhotographer.id, {
        name: data.name,
        label: data.label || null,
        address: data.address,
        latitude: data.latitude,
        longitude: data.longitude,
        color: data.color || null,
        max_distance_miles: data.max_distance_miles ?? null,
      });
      toast.success("Photographer updated");
      setEditingPhotographer(null);
    } catch {
      toast.error("Failed to update photographer");
      throw new Error("Failed");
    }
  };

  const handleDeletePhotographer = async (id: string) => {
    try {
      await deletePhotographer(id);
      toast.success("Photographer removed");
    } catch {
      toast.error("Failed to delete photographer");
    }
  };

  const handleAddShoot = async (data: ShootFormData) => {
    try {
      await addShoot({
        title: data.title || null,
        address: data.address,
        latitude: data.latitude,
        longitude: data.longitude,
        shoot_date: data.shoot_date || null,
        notes: data.notes || null,
      });
      toast.success("Shoot added");
    } catch {
      toast.error("Failed to add shoot");
      throw new Error("Failed");
    }
  };

  const handleUpdateShoot = async (data: ShootFormData) => {
    if (!editingShoot) return;
    try {
      await updateShoot(editingShoot.id, {
        title: data.title || null,
        address: data.address,
        latitude: data.latitude,
        longitude: data.longitude,
        shoot_date: data.shoot_date || null,
        notes: data.notes || null,
      });
      toast.success("Shoot updated");
      setEditingShoot(null);
    } catch {
      toast.error("Failed to update shoot");
      throw new Error("Failed");
    }
  };

  const handleDeleteShoot = async (id: string) => {
    try {
      if (selectedShoot?.id === id) setSelectedShoot(null);
      await deleteShoot(id);
      toast.success("Shoot removed");
    } catch {
      toast.error("Failed to delete shoot");
    }
  };

  const handlePhotographerClick = useCallback((photographer: Photographer) => {
    setDetailPhotographer(photographer);
  }, []);

  return (
    <div className="flex h-screen flex-col">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <motion.aside
          initial={false}
          animate={{
            width: sidebarOpen ? 360 : 0,
            opacity: sidebarOpen ? 1 : 0,
          }}
          transition={withReducedMotion(
            prefersReducedMotion,
            { duration: 0 },
            {
              width: {
                duration: motionDuration.slow + 0.06,
                ease: motionEase.out,
              },
              opacity: {
                duration: motionDuration.base,
                ease: motionEase.inOut,
              },
            }
          )}
          className="shrink-0 overflow-hidden border-r border-border bg-sidebar"
        >
          <div className="flex h-full w-[360px] flex-col">
            {/* Sidebar header */}
            <div className="flex items-center justify-between px-4 py-3">
              <h2 className="text-sm font-semibold">Directory</h2>
              <div className="flex gap-1.5">
                {photographers.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 gap-1 px-2 text-xs"
                    onClick={() => {
                      exportPhotographerRosterCSV(photographers);
                      toast.success("Exported photographer roster");
                    }}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export
                  </Button>
                )}
                <Button
                  size="sm"
                  className="h-7 gap-1 px-2.5 text-xs"
                  onClick={() => {
                    setEditingShoot(null);
                    setShootFormOpen(true);
                  }}
                >
                  <MapPin className="h-3.5 w-3.5" />
                  Add Shoot
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  className="h-7 gap-1 px-2.5 text-xs"
                  onClick={() => {
                    setEditingPhotographer(null);
                    setPhotographerFormOpen(true);
                  }}
                >
                  <Camera className="h-3.5 w-3.5" />
                  Add Photographer
                </Button>
              </div>
            </div>

            <Separator />

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
              {/* Photographers section */}
              <motion.div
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
                <div className="mb-2 flex items-center gap-2">
                  <Camera className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Photographers
                  </span>
                </div>
                <PhotographerList
                  photographers={photographers}
                  loading={photographersLoading}
                  selectedPhotographerId={detailPhotographer?.id}
                  onAdd={() => {
                    setEditingPhotographer(null);
                    setPhotographerFormOpen(true);
                  }}
                  onEdit={(p) => {
                    setEditingPhotographer(p);
                    setPhotographerFormOpen(true);
                  }}
                  onDelete={handleDeletePhotographer}
                  onSelect={handlePhotographerClick}
                />
              </motion.div>

              <Separator />

              {/* Shoots section */}
              <motion.div
                initial={withReducedMotion(
                  prefersReducedMotion,
                  { opacity: 1, y: 0 },
                  { opacity: 0, y: 6 }
                )}
                animate={{ opacity: 1, y: 0 }}
                transition={withReducedMotion(
                  prefersReducedMotion,
                  { duration: 0 },
                  { duration: motionDuration.base, ease: motionEase.out, delay: 0.03 }
                )}
              >
                <div className="mb-2 flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Shoots
                  </span>
                </div>
                <ShootList
                  shoots={shoots}
                  loading={shootsLoading}
                  selectedShootId={selectedShoot?.id || null}
                  onAdd={() => {
                    setEditingShoot(null);
                    setShootFormOpen(true);
                  }}
                  onEdit={(s) => {
                    setEditingShoot(s);
                    setShootFormOpen(true);
                  }}
                  onDelete={handleDeleteShoot}
                  onSelect={setSelectedShoot}
                />
              </motion.div>

              {/* Proximity panel */}
              {selectedShoot && (
                <>
                  <Separator />
                  <motion.div
                    initial={withReducedMotion(
                      prefersReducedMotion,
                      { opacity: 1, y: 0 },
                      { opacity: 0, y: 6 }
                    )}
                    animate={{ opacity: 1, y: 0 }}
                    transition={withReducedMotion(
                      prefersReducedMotion,
                      { duration: 0 },
                      { duration: motionDuration.base, ease: motionEase.out, delay: 0.05 }
                    )}
                  >
                    <ProximityPanel
                      shoot={selectedShoot}
                      results={proximityResults}
                      radiusMiles={radiusMiles}
                      onRadiusChange={setRadiusMiles}
                    />
                  </motion.div>
                </>
              )}
            </div>
          </div>
        </motion.aside>

        {/* Map area */}
        <div className="relative flex-1">
          {/* Sidebar toggle */}
          <div className="absolute left-3 top-3 z-10">
            <Button
              variant="outline"
              size="sm"
              className="h-8 gap-1.5 bg-background px-2.5 shadow-sm text-xs"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? (
                <>
                  <PanelLeftClose className="h-4 w-4" />
                  Hide
                </>
              ) : (
                <>
                  <PanelLeftOpen className="h-4 w-4" />
                  Show
                </>
              )}
            </Button>
          </div>

          {/* Floating add buttons when sidebar is closed */}
          {!sidebarOpen && (
            <div className="absolute right-3 bottom-6 z-10 flex flex-col gap-2">
              <Button
                size="sm"
                className="gap-1.5 rounded-full px-3 shadow-lg"
                onClick={() => {
                  setEditingShoot(null);
                  setShootFormOpen(true);
                }}
              >
                <MapPin className="h-4 w-4" />
                Add Shoot
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="gap-1.5 rounded-full px-3 shadow-lg"
                onClick={() => {
                  setEditingPhotographer(null);
                  setPhotographerFormOpen(true);
                }}
              >
                <Camera className="h-4 w-4" />
                Add Photographer
              </Button>
            </div>
          )}

          <MapWithRadius
            photographers={photographers}
            shoots={shoots}
            selectedShoot={selectedShoot}
            selectedPhotographer={detailPhotographer}
            radiusMiles={radiusMiles}
            onShootSelect={setSelectedShoot}
            onPhotographerClick={handlePhotographerClick}
            highlightedPhotographers={highlightedPhotographers}
          />
        </div>
      </div>

      {/* Forms */}
      <PhotographerForm
        open={photographerFormOpen}
        onOpenChange={(open) => {
          setPhotographerFormOpen(open);
          if (!open) setEditingPhotographer(null);
        }}
        onSubmit={
          editingPhotographer
            ? handleUpdatePhotographer
            : handleAddPhotographer
        }
        initialData={editingPhotographer}
      />

      <ShootForm
        open={shootFormOpen}
        onOpenChange={(open) => {
          setShootFormOpen(open);
          if (!open) setEditingShoot(null);
        }}
        onSubmit={editingShoot ? handleUpdateShoot : handleAddShoot}
        initialData={editingShoot}
      />

      <PhotographerDetail
        open={detailPhotographer !== null}
        onOpenChange={(open) => {
          if (!open) setDetailPhotographer(null);
        }}
        photographer={detailPhotographer}
        shoots={shoots}
        onEdit={(p) => {
          setEditingPhotographer(p);
          setPhotographerFormOpen(true);
        }}
        onDelete={handleDeletePhotographer}
      />
    </div>
  );
}
