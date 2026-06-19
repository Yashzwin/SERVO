/**
 * Fetch a driving route from OSRM.
 * @param {{ lat: number, lng: number }} from
 * @param {{ lat: number, lng: number }} to
 * @returns {Promise<{ coords: [number, number][], distanceMeters: number, durationSeconds: number } | null>}
 */
export async function getRoute(from, to) {
  if (!from?.lat || !to?.lat) return null;
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson&steps=false`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.routes && data.routes[0]) {
      const route = data.routes[0];
      return {
        coords: route.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
        distanceMeters: route.distance,
        durationSeconds: route.duration,
      };
    }
  } catch (e) {
    console.warn('OSRM route fetch failed:', e);
  }
  return null;
}

/**
 * Fetch a two-leg driving route (volunteer → donor → recipient).
 * Concatenates two OSRM calls into a single polyline.
 */
export async function getTwoLegRoute(leg1From, leg1To, leg2From, leg2To) {
  const [leg1, leg2] = await Promise.all([
    getRoute(leg1From, leg1To),
    getRoute(leg2From, leg2To),
  ]);
  if (!leg1 && !leg2) return null;
  if (!leg1) return leg2;
  if (!leg2) return leg1;
  return {
    coords: [...leg1.coords, ...leg2.coords],
    distanceMeters: leg1.distanceMeters + leg2.distanceMeters,
    durationSeconds: leg1.durationSeconds + leg2.durationSeconds,
  };
}
