"use client";

import { useCallback, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { MapWithRadius } from "@/components/map/map-with-radius";
import { PhotographerList } from "@/components/sidebar/photographer-list";
import { ShootList } from "@/components/sidebar/shoot-list";
import { ProximityPanel } from "@/components/sidebar/proximity-panel";
import { PhotographerForm } from "@/components/forms/photographer-form";
import { ShootForm } from "@/components/forms/shoot-form";
import { Header } from "@/components/layout/header";
import { usePhotographers } from "@/hooks/use-photographers";
import { useShoots } from "@/hooks/use-shoots";
import { useProximitySearch } from "@/hooks/use-proximity-search";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import {
  Camera,
  MapPin,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { toast } from "sonner";
import type { Photographer, Shoot } from "@/types";
import type { PhotographerFormData, ShootFormData } from "@/lib/validations";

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
    toast.info(`${photographer.name} — ${photographer.address}`);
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
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 0.25, ease: "easeInOut" }
          }
          className="shrink-0 overflow-hidden border-r border-border bg-sidebar"
        >
          <div className="flex h-full w-[360px] flex-col">
            {/* Sidebar header */}
            <div className="flex items-center justify-between px-4 py-3">
              <h2 className="text-sm font-semibold">Directory</h2>
              <div className="flex gap-1">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => {
                        setEditingPhotographer(null);
                        setPhotographerFormOpen(true);
                      }}
                    >
                      <Camera className="h-3.5 w-3.5" />
                      <Plus className="h-2.5 w-2.5 absolute bottom-1.5 right-1.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Add photographer</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => {
                        setEditingShoot(null);
                        setShootFormOpen(true);
                      }}
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      <Plus className="h-2.5 w-2.5 absolute bottom-1.5 right-1.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Add shoot</TooltipContent>
                </Tooltip>
              </div>
            </div>

            <Separator />

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
              {/* Photographers section */}
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <Camera className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Photographers
                  </span>
                </div>
                <PhotographerList
                  photographers={photographers}
                  loading={photographersLoading}
                  onAdd={() => {
                    setEditingPhotographer(null);
                    setPhotographerFormOpen(true);
                  }}
                  onEdit={(p) => {
                    setEditingPhotographer(p);
                    setPhotographerFormOpen(true);
                  }}
                  onDelete={handleDeletePhotographer}
                />
              </div>

              <Separator />

              {/* Shoots section */}
              <div>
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
              </div>

              {/* Proximity panel */}
              {selectedShoot && (
                <>
                  <Separator />
                  <ProximityPanel
                    shoot={selectedShoot}
                    results={proximityResults}
                    radiusMiles={radiusMiles}
                    onRadiusChange={setRadiusMiles}
                  />
                </>
              )}
            </div>
          </div>
        </motion.aside>

        {/* Map area */}
        <div className="relative flex-1">
          {/* Sidebar toggle */}
          <div className="absolute left-3 top-3 z-10">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 bg-background shadow-sm"
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                >
                  {sidebarOpen ? (
                    <PanelLeftClose className="h-4 w-4" />
                  ) : (
                    <PanelLeftOpen className="h-4 w-4" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">
                {sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
              </TooltipContent>
            </Tooltip>
          </div>

          {/* Floating add buttons when sidebar is closed */}
          {!sidebarOpen && (
            <div className="absolute right-3 bottom-6 z-10 flex flex-col gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="icon"
                    className="h-10 w-10 rounded-full shadow-lg"
                    onClick={() => {
                      setEditingPhotographer(null);
                      setPhotographerFormOpen(true);
                    }}
                  >
                    <Camera className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="left">Add photographer</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="icon"
                    className="h-10 w-10 rounded-full shadow-lg"
                    onClick={() => {
                      setEditingShoot(null);
                      setShootFormOpen(true);
                    }}
                  >
                    <MapPin className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="left">Add shoot</TooltipContent>
              </Tooltip>
            </div>
          )}

          <MapWithRadius
            photographers={photographers}
            shoots={shoots}
            selectedShoot={selectedShoot}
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
    </div>
  );
}
