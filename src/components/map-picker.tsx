"use client";

import type { Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { regionCenters, type Region } from "@/lib/regions";
import { ErrorText } from "./form";

type Position = { lat: number; lng: number };

/** The pin stays in the middle and the map moves, so arrow keys work too. */
export function MapPicker({
  initial,
  region,
  invalid,
}: {
  initial?: Position;
  region?: Region;
  invalid: boolean;
}) {
  const t = useTranslations();
  const container = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(initial);

  useEffect(() => {
    let map: LeafletMap | undefined;
    let removed = false;
    import("leaflet").then(({ map: createMap, tileLayer }) => {
      if (removed || !container.current) return;
      const created = createMap(container.current, {
        scrollWheelZoom: "center",
      });
      if (initial) created.setView(initial, 15);
      else if (region) created.setView(regionCenters[region], 12);
      else created.setView([42.1, 43.6], 7);
      tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(created);
      const save = () => {
        const { lat, lng } = created.getCenter();
        setPosition({ lat: +lat.toFixed(6), lng: +lng.toFixed(6) });
      };
      // Only the owner's own movement sets the pin, not a change of region.
      created.on("dragend keydown", () => created.once("moveend", save));
      created.on("click", ({ latlng }) => {
        created.setView(latlng, undefined, { animate: false });
        save();
      });
      map = created;
    });
    return () => {
      removed = true;
      map?.remove();
    };
    // The form remounts the map when the region changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <p className="font-semibold">{t("fields.location")}</p>
      <p className="mt-1 mb-3 text-sm text-ink-soft">{t("hints.location")}</p>
      <div className="relative isolate">
        <div
          ref={container}
          role="application"
          aria-label={t("upload.pin")}
          aria-invalid={invalid && !position}
          tabIndex={0}
          className="h-96 rounded-md bg-lichen"
        />
        <svg
          viewBox="0 0 32 42"
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2 z-[1000] h-11 -translate-x-1/2 -translate-y-full"
        >
          <path
            d="M16 41C10 31 2 24 2 15a14 14 0 1 1 28 0c0 9-8 16-14 26Z"
            fill={position ? "#12302a" : "#7d9184"}
            stroke="#fff"
            strokeWidth="2"
          />
          <circle cx="16" cy="15" r="5" fill="#eeb252" />
        </svg>
      </div>
      <input type="hidden" name="lat" value={position?.lat ?? ""} />
      <input type="hidden" name="lng" value={position?.lng ?? ""} />
      <p aria-live="polite" className="mt-1.5 text-sm text-ink-soft">
        {position &&
          t("upload.pinSet", {
            lat: position.lat.toFixed(5),
            lng: position.lng.toFixed(5),
          })}
      </p>
      {invalid && !position && <ErrorText name="location" />}
    </div>
  );
}
