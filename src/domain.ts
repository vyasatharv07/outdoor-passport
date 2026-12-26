export type LngLat = [number, number];
export type XY = [number, number];
export type Bounds = [number, number, number, number];

export interface TerrainMeta {
  width: number;
  height: number;
  bounds: Bounds;
  pixelSize: number;
  minElevation: number;
  maxElevation: number;
  verticalDatum: string;
  horizontalCrs: string;
  projection: string;
  origin: XY;
  elevationFile: string;
  imageryFile: string;
  imagerySize: number;
}
export interface TerrainGrid { meta: TerrainMeta; elevations: Float32Array }
export interface RoutePoint {
  coordinates: LngLat;
  projected: XY;
  elevation: number;
  distance: number;
}
export interface Landmark {
  id: string;
  name: string;
  shortName: string;
  coordinates: LngLat;
  osmNode: number;
  sourceElevation: number | null;
  elevation: number;
  description: string;
}
export interface Dataset {
  schemaVersion: 1;
  title: string;
  retrievedAt: string;
  terrain: TerrainMeta;
  route: {
    provenance: 'reconstructed';
    description: string;
    coordinates: LngLat[];
    osmWayIds: number[];
    oneWayDistance: number;
    roundTripDistance: number;
    duration: null;
    timestamps: null;
    points: RoutePoint[];
  };
  landmarks: Landmark[];
  checks: { name: string; status: 'pass' | 'review'; detail: string }[];
  sources: { name: string; url: string; license: string; note: string }[];
}
export type SurfaceMode = 'imagery' | 'relief' | 'mesh';
export interface SceneSettings { mode: SurfaceMode; exaggeration: number; routeVisible: boolean; labelsVisible: boolean; routeOffset: number }
export interface Inspection { coordinates: LngLat; elevation: number }
