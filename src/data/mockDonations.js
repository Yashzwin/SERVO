/** No more mock data — all donations come from Firestore. */
export const mockDonations = [];

/**
 * Legacy helper — now always returns [].
 * Kept for import compatibility; callers should migrate to Firestore queries.
 */
export function getCountryDonations() {
  return [];
}
