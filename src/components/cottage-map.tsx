"use client";

import type { Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { areaRadius } from "@/lib/regions";

type Place = { lat: number; lng: number };
export type MapCottage = { title: string; price: string; href: string };

/** Shows approximate areas. Cottages in the same area share one label. */
export function CottageMap({
  areas,
  className,
}: {
  areas: { place: Place; cottages: MapCottage[] }[];
  className: string;
}) {
  const t = useTranslations("cottage");
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: LeafletMap | undefined;
    let removed = false;
    import("leaflet").then((leaflet) => {
      if (removed || !container.current) return;
      map = leaflet.map(container.current, { scrollWheelZoom: false });
      map.fitBounds(
        leaflet.latLngBounds(areas.map(({ place }) => place)).pad(0.2),
        { maxZoom: 12 },
      );
      leaflet
        .tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        })
        .addTo(map);
      for (const { place, cottages } of areas) {
        leaflet
          .circle(place, {
            radius: areaRadius,
            color: "#0f3d4c",
            weight: 2,
            fillColor: "#ff9a76",
            fillOpacity: 0.35,
            interactive: false,
          })
          .addTo(map);
        if (!cottages.length) continue;

        // Owners write the titles, so they are added as text and never as HTML.
        const label = document.createElement("span");
        label.className = "map-label";
        label.textContent =
          cottages.length > 1 ? String(cottages.length) : cottages[0].price;
        const list = document.createElement("div");
        list.className = "grid gap-2 font-sans text-base";
        for (const { title, price, href } of cottages) {
          const link = document.createElement("a");
          link.href = href;
          link.textContent = `${title}, ${price}`;
          list.append(link);
        }
        leaflet
          .marker(place, {
            icon: leaflet.divIcon({ html: label, className: "", iconSize: [0, 0] }),
            title: cottages.map(({ title }) => title).join(", "),
          })
          .bindPopup(list)
          .addTo(map);
      }
    });
    return () => {
      removed = true;
      map?.remove();
    };
  }, [areas]);

  return (
    <div className="isolate">
      <div
        ref={container}
        role="application"
        aria-label={t("map")}
        className={`rounded-lg bg-[#c8dbe0] ${className}`}
      />
      <p className="mt-2 text-sm text-ink-soft">{t("approximate")}</p>
    </div>
  );
}
