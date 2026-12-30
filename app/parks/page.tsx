import type { Metadata } from "next";
import dynamic from "next/dynamic";
import ParksList from "@/components/ParksList";
import unitsRaw from "@/data/nps-units.json";

export const metadata: Metadata = { title: "National Parks" };

// Loaded client-only: react-simple-maps measures its SVG on the client and
// mismatches server-rendered markup if hydrated normally.
const ParksMap = dynamic(() => import("@/components/ParksMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-64 items-center justify-center rounded-2xl border text-sm text-gray-500">
      Loading map…
    </div>
  ),
});

type Unit = {
  name: string;
  category: string;
  type: string;
  state: string;
  region: string;
  visited: boolean;
  dateVisited?: string;
  lat?: number;
  lon?: number;
};

// Order both the map's toggle row and the list's sections (sorted by type) follow.
const CATEGORY_ORDER = [
  "National Park",
  "Historic Site/Park",
  "Monument/Memorial",
  "Battlefield/Military",
  "Recreation Area/Preserve",
  "Seashore/Lakeshore",
  "Trail/River/Other",
];

export default function ParksPage() {
  const units = unitsRaw as Unit[];
  const mappable = units.filter((u) => u.lat != null && u.lon != null) as (Unit & {
    lat: number;
    lon: number;
  })[];

  const visitedCount = units.filter((u) => u.visited).length;

  return (
    <section className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold">National Parks &amp; Sites</h1>
        <p className="text-gray-600">
          Tracking a visit to every stamp in the National Park Service
          system — not just the 63 National Parks, but Historic Sites,
          Monuments, Battlefields, and more.
        </p>
        <p className="text-sm font-medium">
          {visitedCount} of {units.length} visited
        </p>
      </header>

      <div className="space-y-2">
        <p className="text-xs text-gray-500">
          Click a category below to show or hide it on the map. Only units with known
          coordinates can be pinned — every unit, mappable or not, is listed
          further down.
        </p>
        <ParksMap units={mappable} categoryOrder={CATEGORY_ORDER} />
      </div>

      <ParksList units={units} categoryOrder={CATEGORY_ORDER} />
    </section>
  );
}
