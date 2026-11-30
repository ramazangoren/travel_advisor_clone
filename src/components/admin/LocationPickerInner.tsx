"use client";

import L from "leaflet";
import { MapContainer, Marker, TileLayer, useMapEvents } from "react-leaflet";

const icon = L.divIcon({
  className: "place-pin",
  iconSize: [28, 36],
  iconAnchor: [14, 36],
  html: '<svg viewBox="0 0 24 30" width="28" height="36"><path d="M12 0C5.4 0 0 5.2 0 11.6 0 20.3 12 30 12 30s12-9.7 12-18.4C24 5.2 18.6 0 12 0z" fill="#111827"/><circle cx="12" cy="11.5" r="4.5" fill="#fff"/></svg>',
});

function Clicks({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) });
  return null;
}

export default function LocationPickerInner({
  lat,
  lng,
  center,
  onPick,
}: {
  lat: number | null;
  lng: number | null;
  center: { lat: number; lng: number };
  onPick: (lat: number, lng: number) => void;
}) {
  return (
    <MapContainer center={lat !== null && lng !== null ? [lat, lng] : [center.lat, center.lng]} zoom={14} className="h-full w-full">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        subdomains="abcd"
      />
      <Clicks onPick={onPick} />
      {lat !== null && lng !== null && (
        <Marker
          position={[lat, lng]}
          icon={icon}
          draggable
          eventHandlers={{
            dragend: (e) => {
              const p = (e.target as L.Marker).getLatLng();
              onPick(p.lat, p.lng);
            },
          }}
        />
      )}
    </MapContainer>
  );
}
