const EARTH_RADIUS_METERS = 6371000;

export function getCoordinates(coordinates) {
  if (
    !Array.isArray(coordinates)
    || coordinates.length !== 2
    || !Number.isFinite(coordinates[0])
    || !Number.isFinite(coordinates[1])
    || coordinates[0] < -90
    || coordinates[0] > 90
    || coordinates[1] < -180
    || coordinates[1] > 180
  ) {
    return null;
  }

  return { latitude: coordinates[0], longitude: coordinates[1] };
}

export function distanceInMeters(from, to) {
  const toRadians = (degrees) => (degrees * Math.PI) / 180;
  const latitudeDelta = toRadians(to.latitude - from.latitude);
  const longitudeDelta = toRadians(to.longitude - from.longitude);
  const fromLatitude = toRadians(from.latitude);
  const toLatitude = toRadians(to.latitude);
  const haversine = (
    Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(fromLatitude) * Math.cos(toLatitude) * Math.sin(longitudeDelta / 2) ** 2
  );

  return EARTH_RADIUS_METERS * 2 * Math.atan2(
    Math.sqrt(haversine),
    Math.sqrt(1 - haversine)
  );
}
