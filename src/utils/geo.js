const EARTH_RADIUS_KM = 6371;

/** Convert degrees to radians */
function toRad(deg) {
  return (deg * Math.PI) / 180;
}

/**
 * Haversine distance between two lat/lng points in km.
 */
export function haversineDistance(lat1, lng1, lat2, lng2) {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a));
}

/**
 * Check if (lat2,lng2) is within `radiusKm` of (lat1,lng1).
 * Returns false if either point is null/undefined.
 */
export function isWithinRadius(lat1, lng1, lat2, lng2, radiusKm = 50) {
  if (lat1 == null || lng1 == null || lat2 == null || lng2 == null) return false;
  return haversineDistance(lat1, lng1, lat2, lng2) <= radiusKm;
}

/**
 * Filter an array of items to those within `radiusKm` of a center point.
 * Uses `latKey`/`lngKey` with fallback to `lat`/`lng`.
 *
 * - If centerLat/centerLng is null (no user profile), returns ALL items
 *   so the sidebar and map still show donations.
 * - Items with null coords are still included (shown in list, skipped on map).
 * - Mock/demo donations and the current user's own donations always show.
 */
export function filterByProximity(items, centerLat, centerLng, radiusKm = 50, latKey = 'donorLat', lngKey = 'donorLng', userPhone = null) {
  // No user location known → show everything (can't filter by distance)
  if (centerLat == null || centerLng == null) return [...items];
  const userClean = (userPhone || '').replace(/\D/g, '');
  return items.filter((item) => {
    const dlat = item[latKey] ?? item.lat;
    const dlng = item[lngKey] ?? item.lng;
    // Donation has no coordinates — include it in list (map renderer skips it)
    if (dlat == null || dlng == null) return true;
    // Mock/demo donations — always show everywhere
    const id = item.id || '';
    if (id.startsWith('MOCK-') || id.startsWith('seed-')) return true;
    // Current user's own donations — always show (even if far away)
    if (userClean) {
      const dPhone = (item.donorPhone || item.contactPhone || '').replace(/\D/g, '');
      if (dPhone && dPhone === userClean) return true;
    }
    return isWithinRadius(centerLat, centerLng, dlat, dlng, radiusKm);
  });
}
