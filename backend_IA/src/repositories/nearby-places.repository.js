import fetchJson from './fetch-json.js';
import { getCoordinates } from '../utils/location.js';

const HERE_BROWSE_URL = 'https://browse.search.hereapi.com/v1/browse';
const SEARCH_RADIUS_METERS = 5000;
const RESULT_LIMIT = 12;
const PLACE_CATEGORIES = [
  '100-1000-0000',
  '100-1100-0000',
  '300-3000-0000',
  '300-3000-0023',
  '300-3000-0025',
  '300-3100',
  '500-5520',
  '550-5510-0202'
].join(',');

const nearbyPlacesRepository = {
  async getNearbyPlaces(coordinates) {
    const point = getCoordinates(coordinates);
    if (!point) {
      return {
        available: false,
        reason: 'El alojamiento no tiene coordenadas registradas.'
      };
    }

    const apiKey = process.env.HERE_API_KEY?.trim();
    if (!apiKey) {
      return {
        available: false,
        reason: 'La búsqueda de lugares no está configurada.'
      };
    }

    const url = new URL(HERE_BROWSE_URL);
    url.search = new URLSearchParams({
      at: `${point.latitude},${point.longitude}`,
      in: `circle:${point.latitude},${point.longitude};r=${SEARCH_RADIUS_METERS}`,
      limit: String(RESULT_LIMIT),
      categories: PLACE_CATEGORIES,
      lang: 'es-ES',
      apiKey
    });
    const result = await fetchJson(url, {}, 'HERE Places');
    const seenIds = new Set();
    const items = (Array.isArray(result.items) ? result.items : [])
      .filter((item) => {
        if (!item || typeof item.title !== 'string' || !item.title.trim()) return false;
        if (typeof item.id !== 'string' || seenIds.has(item.id)) return false;
        seenIds.add(item.id);
        return true;
      })
      .slice(0, RESULT_LIMIT)
      .map((item) => ({
        name: item.title.trim(),
        category: (Array.isArray(item.categories) ? item.categories : [])
          .find((category) => category?.primary)?.name
          || item.categories?.[0]?.name
          || 'Lugar de interés',
        address: typeof item.address?.label === 'string' ? item.address.label : null,
        distanceMeters: Number.isFinite(item.distance) ? Math.round(item.distance) : null
      }));

    return {
      available: true,
      source: 'HERE Places',
      radiusMeters: SEARCH_RADIUS_METERS,
      items
    };
  }
};

export default nearbyPlacesRepository;
