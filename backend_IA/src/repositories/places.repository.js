import fetchJson from './fetch-json.js';
import { distanceInMeters, getCoordinates } from '../utils/location.js';

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';
const DEFAULT_RADIUS_METERS = 5000;
const MAX_PLACES = 25;

function getRadiusMeters() {
  const configuredRadius = Number(process.env.PLACES_SEARCH_RADIUS_METERS);
  return Number.isInteger(configuredRadius) && configuredRadius > 0
    ? Math.min(configuredRadius, 25000)
    : DEFAULT_RADIUS_METERS;
}

function getPlaceType(tags = {}) {
  return tags.tourism || tags.historic || tags.leisure || tags.amenity || 'Lugar de interés';
}

const placesRepository = {
  async findNearby(coordinates) {
    const point = getCoordinates(coordinates);
    if (!point) {
      return {
        available: false,
        reason: 'El alojamiento no tiene coordenadas registradas.'
      };
    }

    const radius = getRadiusMeters();
    const query = [
      '[out:json][timeout:10];',
      '(',
      `node(around:${radius},${point.latitude},${point.longitude})[name][tourism];`,
      `way(around:${radius},${point.latitude},${point.longitude})[name][tourism];`,
      `relation(around:${radius},${point.latitude},${point.longitude})[name][tourism];`,
      `node(around:${radius},${point.latitude},${point.longitude})[name][historic];`,
      `way(around:${radius},${point.latitude},${point.longitude})[name][historic];`,
      `node(around:${radius},${point.latitude},${point.longitude})[name][leisure];`,
      `node(around:${radius},${point.latitude},${point.longitude})[name][amenity~"museum|arts_centre|theatre|marketplace|park|library"];`,
      ');',
      'out center 60;'
    ].join('');
    const result = await fetchJson(OVERPASS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ data: query })
    });

    const places = (result.elements || [])
      .map((element) => {
        const placeCoordinates = element.lat && element.lon
          ? { latitude: element.lat, longitude: element.lon }
          : element.center
            ? { latitude: element.center.lat, longitude: element.center.lon }
            : null;
        const name = element.tags?.name;
        if (!name || !placeCoordinates) return null;

        return {
          name,
          type: getPlaceType(element.tags),
          distanceMeters: Math.round(distanceInMeters(point, placeCoordinates))
        };
      })
      .filter(Boolean)
      .sort((left, right) => left.distanceMeters - right.distanceMeters)
      .filter((place, index, list) => (
        list.findIndex((candidate) => (
          candidate.name === place.name && candidate.type === place.type
        )) === index
      ))
      .slice(0, MAX_PLACES);

    return {
      available: true,
      source: 'OpenStreetMap',
      radiusMeters: radius,
      places
    };
  }
};

export default placesRepository;
