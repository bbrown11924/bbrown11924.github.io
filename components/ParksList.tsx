"use client";
import { useMemo, useState } from "react";
import Select from "@/components/Select";

export type ListedUnit = {
  name: string;
  category: string;
  state: string;
  region: string;
  visited: boolean;
  dateVisited?: string;
};

type SortKey = "type" | "region" | "state";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "type", label: "Type" },
  { value: "region", label: "Region" },
  { value: "state", label: "State" },
];

// Fixed locale: this renders on both server and client, and a visitor's own
// locale would format dates differently from the prerendered HTML.
function formatDate(iso?: string) {
  if (!iso) return null;
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// A unit spanning several states or regions ("Maryland, Virginia") is listed
// under each of them.
function groupsFor(u: ListedUnit, sort: SortKey) {
  return sort === "type" ? [u.category] : u[sort].split(", ");
}

export default function ParksList({
  units,
  categoryOrder,
}: {
  units: ListedUnit[];
  categoryOrder: string[];
}) {
  const [sort, setSort] = useState<SortKey>("type");

  const groups = useMemo(() => {
    const byGroup = new Map<string, ListedUnit[]>();
    for (const u of units.slice().sort((a, b) => a.name.localeCompare(b.name, "en"))) {
      for (const g of groupsFor(u, sort)) {
        byGroup.set(g, [...(byGroup.get(g) ?? []), u]);
      }
    }
    const order =
      sort === "type"
        ? categoryOrder.filter((c) => byGroup.has(c))
        : Array.from(byGroup.keys()).sort((a, b) => a.localeCompare(b, "en"));
    return order.map((label) => ({ label, units: byGroup.get(label)! }));
  }, [units, categoryOrder, sort]);

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <div className="max-w-xs">
          <Select
            value={sort}
            onChange={(v) => setSort(v as SortKey)}
            options={SORT_OPTIONS}
            label="Sort by"
          />
        </div>
        {sort !== "type" && (
          <p className="text-xs text-gray-500">
            Units in more than one {sort} are listed under each.
          </p>
        )}
      </div>

      {groups.map((group) => (
        <div key={group.label} className="space-y-2">
          <h2 className="flex items-baseline gap-2 border-b pb-1 text-lg font-semibold">
            {group.label}
            <span className="text-sm font-normal text-gray-500">
              {group.units.filter((u) => u.visited).length} of {group.units.length} visited
            </span>
          </h2>
          <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
            {group.units.map((u) => {
              const date = formatDate(u.dateVisited);
              return (
                <div key={u.name} className="flex items-baseline gap-2 text-sm">
                  <span className={u.visited ? "text-green-600" : "text-gray-300"} aria-hidden>
                    ●
                  </span>
                  <span className={u.visited ? "" : "text-gray-500"}>{u.name}</span>
                  <span className="text-xs text-gray-400">
                    {u.state}
                    {date ? ` · ${date}` : ""}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
