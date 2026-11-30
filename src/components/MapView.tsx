"use client";

import { useEffect, useMemo } from "react";
import L from "leaflet";
import { TILES } from "@/lib/tiles";
import { MapContainer, Marker, TileLayer, Tooltip, useMap, useMapEvents } from "react-leaflet";
import type { Bounds, Place, PlaceType } from "@/lib/types";

const GLYPH: Record<PlaceType, string> = {
  restaurants: '<path d="M7 2v8a2 2 0 0 0 2 2v10h2V12a2 2 0 0 0 2-2V2h-1.5v6h-1V2h-1v6h-1V2H7zm10 0c-1.7 0-3 2-3 5v6h2v9h2V2h-1z"/>',
  hotels: '<path d="M3 6v14h2v-3h14v3h2v-8a3 3 0 0 0-3-3h-7v6H5V6H3zm5 1a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/>',
  attractions: '<path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7L12 2z"/>',
};

function pin(place: Place, active: boolean) {
  const bg = active ? "#111827" : "#0f8a5f";
  const label = place.num_reviews ? Number(place.rating).toFixed(1) : "New";
  return L.divIcon({
    className: "place-pin",
    iconSize: [64, 30],
    iconAnchor: [32, 30],
    html: `<div style="display:flex;align-items:center;gap:4px;height:28px;padding:0 9px 0 7px;border-radius:999px;background:${bg};color:#fff;font:600 12px/1 var(--font-geist-sans),system-ui;box-shadow:0 2px 8px rgba(0,0,0,.25);transform:scale(${active ? 1.12 : 1});transition:transform .15s;white-space:nowrap;width:max-content;margin:0 auto">
      <svg viewBox="0 0 24 24" width="14" height="14" fill="#fff">${GLYPH[place.type]}</svg>${label}</div>`,
  });
}

function Events({ onBounds }: { onBounds: (b: Bounds, center: { lat: number; lng: number }) => void }) {
  const map = useMapEvents({
    moveend: () => report(),
  });
  function report() {
    const b = map.getBounds();
    onBounds({ south: b.getSouth(), west: b.getWest(), north: b.getNorth(), east: b.getEast() }, map.getCenter());
  }
  useEffect(() => {
    report();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

function FlyTo({ target }: { target: { lat: number; lng: number; zoom?: number; key: number } | null }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo([target.lat, target.lng], target.zoom ?? 14, { duration: 0.8 });
  }, [target, map]);
  return null;
}

export default function MapView({
  center,
  places,
  activeId,
  onSelect,
  onBounds,
  flyTo,
}: {
  center: { lat: number; lng: number };
  places: Place[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onBounds: (b: Bounds, center: { lat: number; lng: number }) => void;
  flyTo: { lat: number; lng: number; zoom?: number; key: number } | null;
}) {
  const icons = useMemo(() => new Map(places.map((p) => [p.id, { normal: pin(p, false), active: pin(p, true) }])), [places]);

  return (
    <MapContainer center={[center.lat, center.lng]} zoom={14} className="h-full w-full" zoomControl={false} scrollWheelZoom>
      <TileLayer url={TILES.url} attribution={TILES.attribution} maxZoom={TILES.maxZoom} />
      <Events onBounds={onBounds} />
      <FlyTo target={flyTo} />
      {places.map((p) => {
        const icon = icons.get(p.id);
        return (
          <Marker
            key={p.id}
            position={[p.latitude, p.longitude]}
            icon={p.id === activeId ? icon?.active : icon?.normal}
            zIndexOffset={p.id === activeId ? 1000 : 0}
            eventHandlers={{ click: () => onSelect(p.id) }}
            title={p.name}
          >
            <Tooltip direction="top" offset={[0, -30]}>{p.name}</Tooltip>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
