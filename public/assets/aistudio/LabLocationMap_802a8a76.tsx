import { useCallback, useEffect, useState } from 'react';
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
} from '@vis.gl/react-google-maps';
import { Clock, Crosshair, ExternalLink, MapPin, Navigation, Phone } from 'lucide-react';
import { LAB_CONTACT, LAB_MAP_LOCATION } from '../data/labData';

const GOOGLE_MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() ?? '';

interface LabMapCanvasProps {
  infoOpen: boolean;
  onToggleInfo: (open: boolean) => void;
  recenterSignal: number;
}

function LabMapInner({ infoOpen, onToggleInfo, recenterSignal }: LabMapCanvasProps) {
  const status = useApiLoadingStatus();
  const map = useMap('biodiagnostics-lab-map');
  const [markerRef, marker] = useAdvancedMarkerRef();

  useEffect(() => {
    if (recenterSignal > 0 && map) {
      map.panTo(LAB_MAP_LOCATION.coords);
      map.setZoom(LAB_MAP_LOCATION.defaultZoom);
    }
  }, [recenterSignal, map]);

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
          {LAB_MAP_LOCATION.placeName}
        </h4>
        <p className="text-sm text-[#647087] dark:text-[#CBD5E1] max-w-md mb-4">
          {LAB_MAP_LOCATION.address}. The interactive map preview could not be loaded right now.
          You can open our exact location directly in Google Maps.
        </p>
        <a
          href={LAB_MAP_LOCATION.googleMapsUrl}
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
        defaultCenter={LAB_MAP_LOCATION.coords}
        defaultZoom={LAB_MAP_LOCATION.defaultZoom}
        mapId="DEMO_MAP_ID"
        gestureHandling="cooperative"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        className="w-full h-full"
      >
        <AdvancedMarker
          ref={markerRef}
          position={LAB_MAP_LOCATION.coords}
          title={LAB_MAP_LOCATION.placeName}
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
          <InfoWindow
            anchor={marker}
            maxWidth={290}
            onCloseClick={handleCloseInfo}
          >
            <div className="p-1 text-left text-[#111629]">
              <p className="font-display text-[13px] font-bold text-[#0E1D5C] leading-snug mb-1">
                {LAB_MAP_LOCATION.placeName}
              </p>
              <p className="text-xs text-[#4B5563] leading-relaxed mb-2">
                {LAB_MAP_LOCATION.address}
              </p>
              <div className="space-y-1 text-[11px] text-[#4B5563] mb-2.5">
                <p className="font-mono font-medium text-[#111629]">
                  Tel: {LAB_MAP_LOCATION.phone}
                </p>
                <p>{LAB_MAP_LOCATION.hours}</p>
              </div>
              <a
                href={LAB_MAP_LOCATION.googleMapsUrl}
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
  const [infoOpen, setInfoOpen] = useState(true);
  const [recenterSignal, setRecenterSignal] = useState(0);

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
            <p className="text-xs font-semibold uppercase tracking-wider text-[#D63018] dark:text-[#FF624A] mb-0.5">
              Interactive Map · Sukedhara Reference Center
            </p>
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#0E1D5C] dark:text-white leading-snug">
              {LAB_MAP_LOCATION.placeName}
            </h3>
            <p className="text-sm text-[#647087] dark:text-[#CBD5E1] mt-0.5">
              {LAB_MAP_LOCATION.address}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {GOOGLE_MAPS_API_KEY && (
            <button
              type="button"
              onClick={handleRecenter}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#0E1D5C]/20 dark:border-[#24346B] bg-[#F7F9FD] dark:bg-[#09102B] text-sm font-semibold text-[#0E1D5C] dark:text-[#E2E8F0] hover:border-[#E63920] hover:text-[#D63018] dark:hover:text-[#FF624A] transition-colors cursor-pointer"
            >
              <Crosshair className="w-4 h-4" aria-hidden="true" />
              <span>Recenter Pin</span>
            </button>
          )}
          <a
            href={LAB_MAP_LOCATION.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#E63920] hover:bg-[#cc2e17] text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-[0_8px_20px_rgba(230,57,32,0.24)] hover:-translate-y-0.5 transition-all"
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
        aria-label="Google Map showing Bio-Diagnostics Path Labs Nepal Pvt. Ltd. in Sukedhara, Kathmandu"
      >
        {GOOGLE_MAPS_API_KEY ? (
          <APIProvider
            apiKey={GOOGLE_MAPS_API_KEY}
            libraries={['marker']}
            language="en"
            region="NP"
          >
            <LabMapInner
              infoOpen={infoOpen}
              onToggleInfo={setInfoOpen}
              recenterSignal={recenterSignal}
            />
          </APIProvider>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center px-6 text-center">
            <span className="w-12 h-12 rounded-2xl icon-box-gradient text-white flex items-center justify-center mb-3 shadow-md">
              <MapPin className="w-6 h-6" aria-hidden="true" />
            </span>
            <h4 className="font-display text-lg font-bold text-[#111629] dark:text-white mb-1.5">
              {LAB_MAP_LOCATION.placeName}
            </h4>
            <p className="text-sm text-[#647087] dark:text-[#CBD5E1] max-w-md mb-4">
              {LAB_MAP_LOCATION.address} · Coordinates:{' '}
              <span className="font-mono">
                {LAB_MAP_LOCATION.coords.lat}, {LAB_MAP_LOCATION.coords.lng}
              </span>
            </p>
            <a
              href={LAB_MAP_LOCATION.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 btn-primary-gradient text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-md hover:-translate-y-0.5 transition-transform"
            >
              <Navigation className="w-4 h-4" aria-hidden="true" />
              <span>Open in Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        )}
      </div>

      {/* Bottom Details Strip */}
      <div className="px-6 py-4 sm:px-8 bg-[#F7F9FD] dark:bg-[#09102B]/70 border-t border-[#0E1D5C]/10 dark:border-[#24346B] flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-xs sm:text-sm text-[#647087] dark:text-[#CBD5E1]">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
          <span className="inline-flex items-center gap-1.5 font-mono text-[#0E1D5C] dark:text-[#93A8F5] font-medium">
            <Phone className="w-3.5 h-3.5" aria-hidden="true" />
            {LAB_MAP_LOCATION.phone}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#E63920] dark:text-[#FF624A]" aria-hidden="true" />
            {LAB_MAP_LOCATION.hours}
          </span>
          <span className="font-mono text-xs text-[#647087] dark:text-[#94A3B8]">
            {LAB_MAP_LOCATION.coords.lat.toFixed(6)}° N, {LAB_MAP_LOCATION.coords.lng.toFixed(6)}° E
          </span>
        </div>

        <p className="text-xs text-[#647087] dark:text-[#94A3B8]">
          Also serving Lalitpur:{' '}
          <span className="font-medium text-[#111629] dark:text-[#E2E8F0]">
            {LAB_CONTACT.branches[1].address}
          </span>{' '}
          (<span className="font-mono">{LAB_CONTACT.branches[1].phone}</span>)
        </p>
      </div>
    </div>
  );
}
