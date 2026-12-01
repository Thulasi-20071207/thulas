import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, CircleMarker, Circle, Popup, useMap } from 'react-leaflet';
import type { Severity } from '@/lib/types';

const COLOR: Record<Severity, string> = {
  critical: '#ef4444',
  high: '#f97316',
  moderate: '#fbbf24',
  low: '#10b981',
};

const TILE_URL = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';

function FitBounds({ points }: { points: { lat: number; lng: number }[] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length === 0) return;
    if (points.length === 1) {
      map.setView([points[0].lat, points[0].lng], 13);
      return;
    }
    map.fitBounds(
      points.map((p) => [p.lat, p.lng]),
      { padding: [44, 44] }
    );
  }, [points, map]);
  return null;
}

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  label: string;
  severity: Severity;
  detail?: string;
  radiusKm?: number;
}

function CircleGroup({ marker: m }: { marker: MapMarker }) {
  return (
    <>
      {m.radiusKm != null && (
        <Circle
          center={[m.lat, m.lng]}
          radius={m.radiusKm * 1000}
          pathOptions={{ color: COLOR[m.severity], weight: 1.2, opacity: 0.55, fillOpacity: 0.1 }}
        />
      )}
      <CircleMarker
        center={[m.lat, m.lng]}
        radius={7}
        pathOptions={{
          color: '#ffffff',
          weight: 2,
          fillColor: COLOR[m.severity],
          fillOpacity: 1,
        }}
      >
        <Popup>
          <div className="min-w-[180px] font-sans">
            <p className="font-semibold text-slate-900">{m.label}</p>
            <p className="mt-1 text-xs capitalize text-slate-600">
              Severity: <span style={{ color: COLOR[m.severity] }} className="font-bold">{m.severity}</span>
            </p>
            {m.detail && <p className="mt-1 text-xs text-slate-500">{m.detail}</p>}
          </div>
        </Popup>
      </CircleMarker>
    </>
  );
}

export function FloodMap({
  markers,
  center,
  zoom = 12,
  className = '',
}: {
  markers: MapMarker[];
  center: { lat: number; lng: number };
  zoom?: number;
  className?: string;
}) {
  const points = useMemo(() => markers.map((m) => ({ lat: m.lat, lng: m.lng })), [markers]);

  return (
    <div className={`overflow-hidden rounded-xl border border-navy-600/60 ${className}`}>
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={zoom}
        scrollWheelZoom
        className="h-full w-full"
        style={{ minHeight: 320 }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url={TILE_URL}
        />
        <FitBounds points={points} />
        {markers.map((m) => (
          <CircleGroup key={m.id} marker={m} />
        ))}
      </MapContainer>
    </div>
  );
}
