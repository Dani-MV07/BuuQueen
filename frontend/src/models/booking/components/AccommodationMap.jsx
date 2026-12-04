import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import 'leaflet/dist/leaflet.css';

const COPYRIGHT_URL = 'https://maps.hereapi.com/v3/copyright';
const TILE_URL = 'https://maps.hereapi.com/v3/base/mc/{z}/{x}/{y}/png';
const COPYRIGHT_CACHE_MS = 24 * 60 * 60 * 1000;
const HERE_MAP_API_KEY = import.meta.env.VITE_HERE_MAP_API_KEY?.trim() || '';

let copyrightCache = null;
let copyrightCacheKey = '';
let copyrightCacheExpiry = 0;
let copyrightRequest = null;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow
});

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

async function getCopyrightData(apiKey) {
  if (
    copyrightCache
    && copyrightCacheKey === apiKey
    && Date.now() < copyrightCacheExpiry
  ) {
    return copyrightCache;
  }
  if (copyrightRequest) return copyrightRequest;

  const url = new URL(COPYRIGHT_URL);
  url.searchParams.set('apiKey', apiKey);
  copyrightRequest = fetch(url)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HERE respondió con el estado ${response.status}.`);
      }
      return response.json();
    })
    .then((data) => {
      if (!data?.copyrights || !data?.resources) {
        throw new Error('HERE devolvió información de atribución no válida.');
      }
      copyrightCache = data;
      copyrightCacheKey = apiKey;
      copyrightCacheExpiry = Date.now() + COPYRIGHT_CACHE_MS;
      return data;
    })
    .finally(() => {
      copyrightRequest = null;
    });

  return copyrightRequest;
}

function boundsOverlap(viewBounds, box) {
  return (
    viewBounds.getWest() <= box.east
    && viewBounds.getEast() >= box.west
    && viewBounds.getSouth() <= box.north
    && viewBounds.getNorth() >= box.south
  );
}

function getMapAttribution(map, data) {
  const year = new Date().getFullYear();
  const zoom = map.getZoom();
  const bounds = map.getBounds();
  const copyrightLayers = data.resources.base?.styles?.['explore.day'] || [];
  const records = copyrightLayers.flatMap((layer) => (
    Array.isArray(data.copyrights[layer]) ? data.copyrights[layer] : []
  ));
  const visibleRecords = records.filter((record) => (
    zoom >= record.minLevel
    && zoom <= record.maxLevel
    && record.boundingBoxes?.some((box) => boundsOverlap(bounds, box))
  ));
  const uniqueRecords = Array.from(
    new Map(
      visibleRecords.map((record) => [`${record.label}:${record.copyrightText}`, record])
    ).values()
  );

  if (uniqueRecords.length === 0) return `© ${year} HERE`;

  return uniqueRecords.map((record) => {
    const label = typeof record.label === 'string' ? record.label.trim() : 'HERE';
    const notice = label.toUpperCase() === 'HERE'
      ? `© ${year} HERE`
      : `© ${year} HERE, ${label}`;
    const title = record.copyrightText || notice;
    return `<span title="${escapeHtml(title)}">${escapeHtml(notice)}</span>`;
  }).join(' · ');
}

function hasValidCoordinates(latitude, longitude) {
  return (
    Number.isFinite(latitude)
    && latitude >= -90
    && latitude <= 90
    && Number.isFinite(longitude)
    && longitude >= -180
    && longitude <= 180
  );
}

export default function AccommodationMap({ product }) {
  const mapElementRef = useRef(null);
  const [mapError, setMapError] = useState('');
  const coordinates = product.location_id?.coordinates;
  const latitude = coordinates?.[0];
  const longitude = coordinates?.[1];
  const locationName = product.location_id?.name
    || [product.location_id?.city, product.location_id?.country].filter(Boolean).join(', ');
  const hasCoordinates = hasValidCoordinates(latitude, longitude);
  const canRenderMap = hasCoordinates && Boolean(HERE_MAP_API_KEY);

  useEffect(() => {
    if (!canRenderMap || !mapElementRef.current) return undefined;

    let active = true;
    setMapError('');

    const map = L.map(mapElementRef.current, {
      scrollWheelZoom: false
    }).setView([latitude, longitude], 15);
    const tileUrl = `${TILE_URL}?apiKey=${encodeURIComponent(HERE_MAP_API_KEY)}&style=explore.day&size=256`;
    const initialAttribution = `© ${new Date().getFullYear()} HERE`;
    const tileLayer = L.tileLayer(tileUrl, {
      maxZoom: 18,
      attribution: ''
    }).addTo(map);
    map.attributionControl.addAttribution(initialAttribution);
    tileLayer.on('tileerror', () => {
      if (active) {
        setMapError('No se pudieron cargar las teselas de HERE. Comprueba la clave del mapa.');
      }
    });

    const marker = L.marker([latitude, longitude]).addTo(map);
    const popup = document.createElement('span');
    popup.textContent = [product.title, locationName].filter(Boolean).join(' · ');
    marker.bindPopup(popup);
    L.control.scale({ imperial: false }).addTo(map);

    let copyrightData = null;
    let currentAttribution = initialAttribution;
    const updateAttribution = () => {
      if (copyrightData) {
        const attribution = getMapAttribution(map, copyrightData);
        if (attribution !== currentAttribution) {
          map.attributionControl.removeAttribution(currentAttribution);
          map.attributionControl.addAttribution(attribution);
          currentAttribution = attribution;
        }
      }
    };
    map.on('moveend', updateAttribution);

    getCopyrightData(HERE_MAP_API_KEY)
      .then((data) => {
        if (!active) return;
        copyrightData = data;
        updateAttribution();
      })
      .catch(() => {
        if (active) {
          setMapError('No se pudieron cargar los créditos cartográficos de HERE.');
        }
      });

    return () => {
      active = false;
      map.off('moveend', updateAttribution);
      map.remove();
    };
  }, [canRenderMap, latitude, longitude, locationName, product.title]);

  return (
    <section className="booking-accommodation-map" aria-labelledby="accommodation-map-title">
      <div>
        <h2 id="accommodation-map-title">Ubicación del alojamiento</h2>
        {locationName && <p>{locationName}</p>}
      </div>
      {!hasCoordinates ? (
        <p role="status">Este alojamiento no tiene coordenadas registradas para mostrar el mapa.</p>
      ) : !HERE_MAP_API_KEY ? (
        <p role="alert">
          Configura VITE_HERE_MAP_API_KEY en frontend/.env para cargar el mapa de HERE.
        </p>
      ) : (
        <>
          {mapError && <p role="alert">{mapError}</p>}
          <div
            className="booking-accommodation-map-canvas"
            ref={mapElementRef}
            role="application"
            aria-label={`Mapa de ubicación de ${product.title}`}
          />
        </>
      )}
    </section>
  );
}
