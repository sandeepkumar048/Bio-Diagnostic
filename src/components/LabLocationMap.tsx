import { Component, useCallback, useEffect, useState, type ReactNode } from 'react';
import {
  APILoadingStatus,
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { Clock, Crosshair, ExternalLink, MapPin, Navigation, Phone } from 'lucide-react';
import { LAB_BRANCHES, type LabBranch } from '../data/labData';

const GOOGLE_MAPS_API_KEY =
  (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() ?? '';

class MapErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Render graceful fallback inside the map container
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface ResolvedPlaceInfo {
  lat: number;
  lng: number;
  googleMapsUrl: string;
}

interface LabMapCanvasProps {
  branch: LabBranch;
  resolvedPlace: ResolvedPlaceInfo | null;
  onResolvePlace: (branchId: LabBranch['id'], info: ResolvedPlaceInfo) => void;
  infoOpen: boolean;
  onToggleInfo: (open: boolean) => void;
  recenterSignal: number;
}

function LabMapInner({
  branch,
  resolvedPlace,
  onResolvePlace,
  infoOpen,
  onToggleInfo,
  recenterSignal,
}: LabMapCanvasProps) {
  const status = useApiLoadingStatus();
  const map = useMap('biodiagnostics-lab-map');
  const placesLib = useMapsLibrary('places');
  const [markerRef, marker] = useAdvancedMarkerRef();

  const position = resolvedPlace
    ? { lat: resolvedPlace.lat, lng: resolvedPlace.lng }
    : branch.coords;
  const directionsUrl = resolvedPlace?.googleMapsUrl || branch.googleMapsUrl;

  // Ground branch coordinates using Places API (New) Place.searchByText when available
  useEffect(() => {
    if (!placesLib || resolvedPlace) return;
    let cancelled = false;

    const distanceKm = (
      a: { lat: number; lng: number },
      b: { lat: number; lng: number }
    ): number => {
      const toRad = (deg: number) => (deg * Math.PI) / 180;
      const dLat = toRad(b.lat - a.lat);
      const dLng = toRad(b.lng - a.lng);
      const sinLat = Math.sin(dLat / 2);
      const sinLng = Math.sin(dLng / 2);
      const h =
        sinLat * sinLat +
        Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
      return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
    };

    const resolveFromPlaces = async () => {
      try {
        const PlaceCtor = placesLib.Place;
        if (!PlaceCtor || typeof PlaceCtor.searchByText !== 'function') return;

        const { places } = await PlaceCtor.searchByText({
          textQuery: branch.searchQuery,
          fields: ['displayName', 'location', 'googleMapsURI'],
          locationBias: {
            center: branch.coords,
            radius: 600,
          },
          maxResultCount: 3,
        });

        if (cancelled) return;
        const matched = (places as Array<{
          location?: { lat: () => number; lng: () => number };
          googleMapsURI?: string;
        }> ?? []).find((candidate) => {
          if (!candidate.location) return false;
          const dist = distanceKm(branch.coords, {
            lat: candidate.location.lat(),
            lng: candidate.location.lng(),
          });
          return dist <= 1.2;
        });

        if (matched?.location) {
          onResolvePlace(branch.id, {
            lat: matched.location.lat(),
            lng: matched.location.lng(),
            googleMapsUrl: matched.googleMapsURI || branch.googleMapsUrl,
          });
        } else {
          // Keep verified local branch coordinates if Places returned no match within 1.2 km
          onResolvePlace(branch.id, {
            lat: branch.coords.lat,
            lng: branch.coords.lng,
            googleMapsUrl: branch.googleMapsUrl,
          });
        }
      } catch (err) {
        const msg = String(err);
        if (
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('OVER_QUERY_LIMIT') ||
          msg.includes('429')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
      }
    };

    void resolveFromPlaces();
    return () => {
      cancelled = true;
    };
  }, [placesLib, branch, resolvedPlace, onResolvePlace]);

  // Smoothly pan map when switching branches or clicking Recenter
  useEffect(() => {
    if (!map) return;
    map.panTo(position);
    map.setZoom(branch.defaultZoom);
  }, [map, branch.id, branch.defaultZoom, position.lat, position.lng, recenterSignal]);

  const handleMarkerClick = useCallback(() => {
    onToggleInfo(true);
  }, [onToggleInfo]);

  const handleCloseInfo = useCallback(() => {
    onToggleInfo(false);
  }, [onToggleInfo]);

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#EEF2FB] dark:bg-[#09102B] px-6 text-center">
        <span className="w-12 h-12 rounded-2xl icon-box-gradient text-white flex items-center justify-center mb-3 shadow-md">
          <MapPin className="w-6 h-6" aria-hidden="true" />
        </span>
        <h4 className="font-display text-lg font-bold text-[#111629] dark:text-white mb-1.5">
          {branch.placeName}
        </h4>
        <p className="text-sm text-[#647087] dark:text-[#CBD5E1] max-w-md mb-4">
          {branch.address}. The interactive map preview could not be loaded right now. You can open
          our exact location directly in Google Maps.
        </p>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 btn-primary-gradient text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-md hover:-translate-y-0.5 transition-transform"
        >
          <Navigation className="w-4 h-4" aria-hidden="true" />
          <span>Open in Google Maps</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <GoogleMap
        id="biodiagnostics-lab-map"
        defaultCenter={branch.coords}
        defaultZoom={branch.defaultZoom}
        mapId="DEMO_MAP_ID"
        gestureHandling="cooperative"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        className="w-full h-full"
      >
        <AdvancedMarker
          ref={markerRef}
          position={position}
          title={branch.placeName}
          onClick={handleMarkerClick}
        >
          <Pin
            background="#0E1D5C"
            borderColor="#E63920"
            glyphColor="#FFFFFF"
            scale={1.15}
          />
        </AdvancedMarker>

        {infoOpen && marker && (
          <InfoWindow anchor={marker} maxWidth={290} onCloseClick={handleCloseInfo}>
            <div className="p-1 text-left text-[#111629]">
              <p className="font-display text-[13px] font-bold text-[#0E1D5C] leading-snug mb-1">
                {branch.placeName}
              </p>
              <p className="text-xs text-[#4B5563] leading-relaxed mb-2">{branch.address}</p>
              <div className="space-y-1 text-[11px] text-[#4B5563] mb-2.5">
                <p className="font-mono font-medium text-[#111629]">Tel: {branch.phone}</p>
                <p>{branch.hours}</p>
              </div>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E1D5C] hover:text-[#D63018] transition-colors"
              >
                <span>Open in Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </div>
  );
}

export function LabLocationMap() {
  const [selectedBranchId, setSelectedBranchId] = useState<LabBranch['id']>('sukedhara');
  const [resolvedPlaces, setResolvedPlaces] = useState<
    Partial<Record<LabBranch['id'], ResolvedPlaceInfo>>
  >({});
  const [infoOpen, setInfoOpen] = useState(true);
  const [recenterSignal, setRecenterSignal] = useState(0);

  const activeBranch =
    LAB_BRANCHES.find((b) => b.id === selectedBranchId) ?? LAB_BRANCHES[0];
  const otherBranch =
    LAB_BRANCHES.find((b) => b.id !== activeBranch.id) ?? LAB_BRANCHES[1];
  const resolvedPlace = resolvedPlaces[activeBranch.id] ?? null;

  const displayCoords = resolvedPlace
    ? { lat: resolvedPlace.lat, lng: resolvedPlace.lng }
    : activeBranch.coords;
  const activeDirectionsUrl = resolvedPlace?.googleMapsUrl || activeBranch.googleMapsUrl;

  const handleResolvePlace = useCallback(
    (branchId: LabBranch['id'], info: ResolvedPlaceInfo) => {
      setResolvedPlaces((prev) => ({ ...prev, [branchId]: info }));
    },
    []
  );

  const handleSelectBranch = (branchId: LabBranch['id']) => {
    setSelectedBranchId(branchId);
    setInfoOpen(true);
  };

  const handleRecenter = () => {
    setInfoOpen(true);
    setRecenterSignal((prev) => prev + 1);
  };

  return (
    <div className="mt-10 rounded-[28px] overflow-hidden bg-white dark:bg-[#131F4A] border border-[#0E1D5C]/12 dark:border-[#24346B] shadow-[0_16px_42px_rgba(14,29,92,0.09)]">
      {/* Header Bar */}
      <div className="px-6 py-5 sm:px-8 border-b border-[#0E1D5C]/10 dark:border-[#24346B] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <span className="w-11 h-11 rounded-xl icon-box-gradient text-white flex items-center justify-center shrink-0 shadow-[0_8px_18px_rgba(14,29,92,0.2)]">
            <MapPin className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#D63018] dark:text-[#FF624A] mb-0.5">
              Interactive Map · {activeBranch.shortName}
            </p>
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#0E1D5C] dark:text-white leading-snug">
              {activeBranch.placeName}
            </h3>
            <p className="text-sm text-[#647087] dark:text-[#CBD5E1] mt-0.5">
              {activeBranch.address}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* Branch Switcher */}
          <div
            role="tablist"
            aria-label="Select laboratory branch on map"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EEF2FB] dark:bg-[#09102B] border border-[#0E1D5C]/10 dark:border-[#24346B]"
          >
            {LAB_BRANCHES.map((branch) => {
              const active = branch.id === activeBranch.id;
              return (
                <button
                  key={branch.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => handleSelectBranch(branch.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0E1D5C] dark:bg-[#E63920] text-white shadow-sm'
                      : 'text-[#0E1D5C] dark:text-slate-300 hover:bg-white/80 dark:hover:bg-[#1B2B63]'
                  }`}
                >
                  {branch.id === 'sukedhara' ? 'Sukedhara' : 'Gwarko'}
                </button>
              );
            })}
          </div>

          {GOOGLE_MAPS_API_KEY && (
            <button
              type="button"
              onClick={handleRecenter}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#0E1D5C]/20 dark:border-[#24346B] bg-[#F7F9FD] dark:bg-[#09102B] text-sm font-semibold text-[#0E1D5C] dark:text-[#E2E8F0] hover:border-[#E63920] hover:text-[#D63018] dark:hover:text-[#FF624A] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Crosshair className="w-4 h-4" aria-hidden="true" />
              <span>Recenter Pin</span>
            </button>
          )}
          <a
            href={activeDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#E63920] hover:bg-[#cc2e17] text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-[0_8px_20px_rgba(230,57,32,0.24)] hover:-translate-y-0.5 transition-all whitespace-nowrap"
          >
            <Navigation className="w-4 h-4" aria-hidden="true" />
            <span>Get Directions</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Explicit-Height Map Container (CF2 compliance) */}
      <div
        className="w-full h-[380px] sm:h-[440px] relative bg-[#EEF2FB] dark:bg-[#09102B]"
        aria-label={`Google Map showing ${activeBranch.placeName} in ${activeBranch.shortName}`}
      >
        {(() => {
          const fallbackCard = (
            <div className="w-full h-full flex flex-col items-center justify-center px-6 text-center">
              <span className="w-12 h-12 rounded-2xl icon-box-gradient text-white flex items-center justify-center mb-3 shadow-md">
                <MapPin className="w-6 h-6" aria-hidden="true" />
              </span>
              <h4 className="font-display text-lg font-bold text-[#111629] dark:text-white mb-1.5">
                {activeBranch.placeName}
              </h4>
              <p className="text-sm text-[#647087] dark:text-[#CBD5E1] max-w-md mb-4">
                {activeBranch.address} · Coordinates:{' '}
                <span className="font-mono">
                  {displayCoords.lat.toFixed(4)}, {displayCoords.lng.toFixed(4)}
                </span>
              </p>
              <a
                href={activeDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 btn-primary-gradient text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-md hover:-translate-y-0.5 transition-transform"
              >
                <Navigation className="w-4 h-4" aria-hidden="true" />
                <span>Open in Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          );

          if (!GOOGLE_MAPS_API_KEY) return fallbackCard;

          return (
            <MapErrorBoundary fallback={fallbackCard}>
              <APIProvider
                apiKey={GOOGLE_MAPS_API_KEY}
                libraries={['marker', 'places']}
                language="en"
                region="NP"
              >
                <LabMapInner
                  branch={activeBranch}
                  resolvedPlace={resolvedPlace}
                  onResolvePlace={handleResolvePlace}
                  infoOpen={infoOpen}
                  onToggleInfo={setInfoOpen}
                  recenterSignal={recenterSignal}
                />
              </APIProvider>
            </MapErrorBoundary>
          );
        })()}
      </div>

      {/* Bottom Details Strip */}
      <div className="px-6 py-4 sm:px-8 bg-[#F7F9FD] dark:bg-[#09102B]/70 border-t border-[#0E1D5C]/10 dark:border-[#24346B] flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-xs sm:text-sm text-[#647087] dark:text-[#CBD5E1]">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
          <a
            href={`tel:${activeBranch.phone}`}
            className="inline-flex items-center gap-1.5 font-mono text-[#0E1D5C] dark:text-[#93A8F5] font-medium hover:underline"
          >
            <Phone className="w-3.5 h-3.5" aria-hidden="true" />
            {activeBranch.phone}
          </a>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#E63920] dark:text-[#FF624A]" aria-hidden="true" />
            {activeBranch.hours}
          </span>
          <span className="font-mono text-xs text-[#647087] dark:text-[#94A3B8]">
            {displayCoords.lat.toFixed(5)}° N, {displayCoords.lng.toFixed(5)}° E
          </span>
        </div>

        <p className="text-xs text-[#647087] dark:text-[#94A3B8]">
          Also serving{' '}
          <button
            type="button"
            onClick={() => handleSelectBranch(otherBranch.id)}
            className="font-medium text-[#0E1D5C] dark:text-[#E2E8F0] underline underline-offset-2 hover:text-[#D63018] dark:hover:text-[#FF624A] cursor-pointer"
          >
            {otherBranch.address}
          </button>{' '}
          (<span className="font-mono">{otherBranch.phone}</span>)
        </p>
      </div>
    </div>
  );
}
