export interface Photographer {
  id: string;
  name: string;
  label: string | null;
  address: string;
  latitude: number;
  longitude: number;
  color: string | null;
  max_distance_miles: number | null;
  created_at: string;
  updated_at: string;
}

export interface Shoot {
  id: string;
  title: string | null;
  address: string;
  latitude: number;
  longitude: number;
  shoot_date: string | null;
  notes: string | null;
  created_at: string;
}

export interface ProximityResult {
  photographer: Photographer;
  distanceMiles: number;
  isWithinRadius: boolean;
}
