import type { Photographer, ProximityResult, Shoot } from "@/types";

function escapeCSV(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function downloadCSV(filename: string, csv: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function formatDateForFilename(): string {
  return new Date().toISOString().slice(0, 10);
}

export function exportProximityCSV(shoot: Shoot, results: ProximityResult[]) {
  const header = [
    "Photographer",
    "Label",
    "Address",
    "Distance (mi)",
    "Within Radius",
    "Max Travel (mi)",
    "Exceeds Max",
  ].join(",");

  const rows = results.map((r) => {
    const exceedsMax =
      r.photographer.max_distance_miles != null &&
      r.distanceMiles > r.photographer.max_distance_miles;

    return [
      escapeCSV(r.photographer.name),
      escapeCSV(r.photographer.label || ""),
      escapeCSV(r.photographer.address),
      r.distanceMiles.toFixed(2),
      r.isWithinRadius ? "Yes" : "No",
      r.photographer.max_distance_miles?.toString() || "",
      exceedsMax ? "Yes" : "No",
    ].join(",");
  });

  const csv = [header, ...rows].join("\n");
  const shootLabel = (shoot.title || shoot.address)
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .toLowerCase()
    .slice(0, 40);
  const filename = `proximity-${shootLabel}-${formatDateForFilename()}.csv`;
  downloadCSV(filename, csv);
}

export function exportPhotographerRosterCSV(photographers: Photographer[]) {
  const header = [
    "Name",
    "Label",
    "Address",
    "Color",
    "Max Distance (mi)",
    "Created",
  ].join(",");

  const rows = photographers.map((p) =>
    [
      escapeCSV(p.name),
      escapeCSV(p.label || ""),
      escapeCSV(p.address),
      escapeCSV(p.color || ""),
      p.max_distance_miles?.toString() || "",
      p.created_at.slice(0, 10),
    ].join(",")
  );

  const csv = [header, ...rows].join("\n");
  const filename = `photographers-${formatDateForFilename()}.csv`;
  downloadCSV(filename, csv);
}
