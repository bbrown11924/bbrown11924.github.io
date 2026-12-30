"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ComposableMap, Geographies, Geography, Marker } from "react-simple-maps";
import statesTopo from "us-atlas/states-10m.json";
import { formatDate } from "@/lib/dates";

export type MappableUnit = {
  name: string;
  category: string;
  state: string;
  lat: number;
  lon: number;
  visited: boolean;
  dateVisited?: string;
};

// How far from a pin (in screen pixels) a click or tap still selects it. Pins
// are only a few pixels wide on a phone.
const HIT_RADIUS = 18;

const CATEGORY_COLOR: Record<string, string> = {
  "National Park": "#16a34a",
  "Historic Site/Park": "#2563eb",
  "Monument/Memorial": "#9333ea",
  "Battlefield/Military": "#b91c1c",
  "Recreation Area/Preserve": "#0d9488",
  "Seashore/Lakeshore": "#0ea5e9",
  "Trail/River/Other": "#a16207",
};

// Toggle label shorter than the full category name, for a compact control row.
const TOGGLE_LABEL: Record<string, string> = {
  "National Park": "National Parks",
  "Historic Site/Park": "Historic Sites",
  "Monument/Memorial": "Monuments",
  "Battlefield/Military": "Battlefields",
  "Recreation Area/Preserve": "Rec. Areas",
  "Seashore/Lakeshore": "Seashores",
  "Trail/River/Other": "Trails & Rivers",
};

// react-simple-maps renders to an SVG whose layout depends on client
// measurement, and mismatches server-rendered markup — this component is
// loaded with `next/dynamic(..., { ssr: false })` from app/parks/page.tsx
// specifically to avoid that hydration error, so it never runs on the server.
export default function ParksMap({
  units,
  categoryOrder,
}: {
  units: MappableUnit[];
  categoryOrder: string[];
}) {
  const [enabled, setEnabled] = useState<Set<string>>(() => new Set(categoryOrder));
  const [hovered, setHovered] = useState<string | null>(null);
  // The clicked pin, with its position as a fraction of the map's size so the
  // popup stays attached when the map resizes.
  const [selected, setSelected] = useState<{ name: string; x: number; y: number } | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  const visible = useMemo(
    // Visited last, so their filled pins draw on top where pins overlap.
    () =>
      units
        .filter((u) => enabled.has(u.category))
        .sort((a, b) => Number(a.visited) - Number(b.visited)),
    [units, enabled]
  );

  const popup = selected && visible.find((u) => u.name === selected.name);

  useEffect(() => {
    if (!selected) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!mapRef.current?.contains(e.target as Node)) setSelected(null);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [selected]);

  function select(pin: Element) {
    const map = mapRef.current!.getBoundingClientRect();
    const box = pin.getBoundingClientRect();
    setSelected({
      name: pin.getAttribute("data-unit")!,
      x: (box.left + box.width / 2 - map.left) / map.width,
      y: (box.top + box.height / 2 - map.top) / map.height,
    });
  }

  // Select the pin nearest the click, or close the popup if none is close.
  function handleMapClick(e: React.MouseEvent) {
    let nearest: Element | null = null;
    let best = HIT_RADIUS;
    mapRef.current!.querySelectorAll("[data-unit]").forEach((pin) => {
      const box = pin.getBoundingClientRect();
      const distance = Math.hypot(
        box.left + box.width / 2 - e.clientX,
        box.top + box.height / 2 - e.clientY
      );
      // <= so that of two pins at the same spot, the one drawn on top wins.
      if (distance <= best) {
        best = distance;
        nearest = pin;
      }
    });
    if (nearest) select(nearest);
    else setSelected(null);
  }

  function toggle(category: string) {
    setEnabled((prev) => {
      const next = new Set(prev);
      if (next.has(category)) next.delete(category);
      else next.add(category);
      return next;
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {categoryOrder.map((category) => {
          const on = enabled.has(category);
          return (
            <button
              key={category}
              type="button"
              onClick={() => toggle(category)}
              className={
                "flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition " +
                (on ? "border-transparent text-white" : "text-gray-500 hover:bg-gray-50")
              }
              style={on ? { backgroundColor: CATEGORY_COLOR[category] } : undefined}
              aria-pressed={on}
            >
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: on ? "white" : CATEGORY_COLOR[category] }}
              />
              {TOGGLE_LABEL[category] ?? category}
            </button>
          );
        })}
      </div>

      <div ref={mapRef} className="relative rounded-2xl border p-2" onClick={handleMapClick}>
        <ComposableMap projection="geoAlbersUsa" className="w-full h-auto">
          <Geographies geography={statesTopo as unknown as string}>
            {({ geographies }) =>
              geographies.map((geo) => (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill="#f3f4f6"
                  stroke="#d1d5db"
                  strokeWidth={0.5}
                  // The library makes states focusable, which draws a box
                  // around a clicked one. They're only a backdrop here.
                  tabIndex={-1}
                  className="pointer-events-none outline-none"
                />
              ))
            }
          </Geographies>
          {visible.map((u) => (
            <Marker
              key={u.name}
              coordinates={[u.lon, u.lat]}
              role="button"
              tabIndex={0}
              aria-label={`${u.name}, ${u.state}${u.visited ? " (visited)" : ""}`}
              onFocus={() => setHovered(u.name)}
              onBlur={() => setHovered(null)}
              onKeyDown={(e: React.KeyboardEvent<SVGPathElement>) => {
                if (e.key !== "Enter" && e.key !== " ") return;
                e.preventDefault();
                select(e.currentTarget.querySelector("[data-unit]")!);
              }}
              className="cursor-pointer outline-none"
            >
              <circle
                data-unit={u.name}
                r={hovered === u.name || popup?.name === u.name ? 5.5 : 3.5}
                fill={u.visited ? CATEGORY_COLOR[u.category] : "#ffffff"}
                stroke={CATEGORY_COLOR[u.category]}
                strokeWidth={1.25}
                onMouseEnter={() => setHovered(u.name)}
                onMouseLeave={() => setHovered(null)}
              />
            </Marker>
          ))}
        </ComposableMap>

        {popup && (
          <div
            role="status"
            onClick={(e) => {
              e.stopPropagation();
              setSelected(null);
            }}
            className="absolute z-10 w-max max-w-[min(16rem,60%)] rounded-xl border bg-white px-3 py-2 text-sm shadow-lg"
            style={{
              left: `${selected.x * 100}%`,
              top: `${selected.y * 100}%`,
              // Shift sideways with the pin's position so the popup never runs
              // off the map, and open downward for pins in the top half.
              transform: `translate(${-selected.x * 100}%, ${
                selected.y < 0.5 ? "12px" : "calc(-100% - 12px)"
              })`,
            }}
          >
            <p className="font-medium leading-snug">{popup.name}</p>
            <p className="mt-0.5 text-xs text-gray-500">{popup.state}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-gray-500">
              <span
                className="inline-block h-2 w-2 shrink-0 rounded-full border"
                style={{
                  borderColor: CATEGORY_COLOR[popup.category],
                  backgroundColor: popup.visited ? CATEGORY_COLOR[popup.category] : "white",
                }}
              />
              {popup.visited
                ? `Visited${popup.dateVisited ? ` ${formatDate(popup.dateVisited)}` : ""}`
                : "Not visited yet"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
