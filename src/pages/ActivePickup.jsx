import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Map, { Marker, Source, Layer } from 'react-map-gl/maplibre';
import { Navigation, CheckCircle, Phone, Utensils } from 'lucide-react';
import { getDonations, deliverDonation, onDonationsChange } from '../utils/donationStore';
import { getUserProfile } from '../utils/userProfile';
import { getUserData, setUserData, removeUserData } from '../utils/storage';
import { getRoute } from '../utils/osrm';
import CompletionConfirmModal from '../components/CompletionConfirmModal';
import toast from 'react-hot-toast';

const routeLayer = {
  id: 'route-line',
  type: 'line',
  paint: {
    'line-color': '#3b82f6',
    'line-width': 4,
    'line-opacity': 0.85,
  },
};

function getDirectionsUrl(originLat, originLng, destLat, destLng) {
  return `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLng}&destination=${destLat},${destLng}`;
}

export default function ActivePickup() {
  const navigate = useNavigate();
  const mapRef = useRef(null);
  const [profile] = useState(() => getUserProfile());
  const [pickup, setPickup] = useState(() => getUserData('active_pickup', null));
  const [showConfirm, setShowConfirm] = useState(false);
  const [allDonations, setAllDonations] = useState(() => getDonations());
  const [routeCoords, setRouteCoords] = useState(null);

  useEffect(() => onDonationsChange((all) => setAllDonations(all)), []);

  useEffect(() => {
    if (!pickup) navigate('/map', { replace: true });
  }, [pickup, navigate]);

  useEffect(() => {
    const handler = () => {
      setPickup(getUserData('active_pickup', null));
    };
    window.addEventListener('storage', handler);
    window.addEventListener('servo-donations-change', handler);
    return () => {
      window.removeEventListener('storage', handler);
      window.removeEventListener('servo-donations-change', handler);
    };
  }, []);

  useEffect(() => {
    if (!pickup) return;
    const donation = allDonations.find(d => d.id === pickup.id);
    if (!donation || donation.status === 'delivered') {
      removeUserData('active_pickup');
      removeUserData('active_tab');
      window.dispatchEvent(new Event('servo-tab-change'));
      setTimeout(() => {
        setPickup(null);
        navigate('/map', { replace: true });
      }, 0);
    }
  }, [allDonations, pickup, navigate]);

  // Fetch OSRM route
  useEffect(() => {
    if (!pickup) return;
    const donorLat = pickup.donorLat ?? pickup.lat;
    const donorLng = pickup.donorLng ?? pickup.lng;
    const userLat = profile?.lat;
    const userLng = profile?.lng;
    if (!donorLat || !donorLng || !userLat || !userLng) return;

    let cancelled = false;
    getRoute({ lat: userLat, lng: userLng }, { lat: donorLat, lng: donorLng })
      .then((route) => {
        if (!cancelled && route?.coords) {
          setRouteCoords(route.coords.map(([lat, lng]) => [lng, lat]));
        }
      });
    return () => { cancelled = true; };
  }, [pickup, profile]);

  // Fit map to route bounds
  useEffect(() => {
    if (!routeCoords?.length || !mapRef.current) return;
    let minLng = Infinity, maxLng = -Infinity, minLat = Infinity, maxLat = -Infinity;
    for (const [lng, lat] of routeCoords) {
      if (lng < minLng) minLng = lng;
      if (lng > maxLng) maxLng = lng;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
    }
    mapRef.current.fitBounds([[minLng, minLat], [maxLng, maxLat]], { padding: 80, duration: 800 });
  }, [routeCoords]);

  if (!pickup) return null;

  const donorLat = pickup.donorLat ?? pickup.lat ?? null;
  const donorLng = pickup.donorLng ?? pickup.lng ?? null;
  const userLat = profile?.lat ?? null;
  const userLng = profile?.lng ?? null;
  const mapCenter = donorLat && donorLng ? [donorLng, donorLat] : [userLng || 20, userLat || 0];
  const mapZoom = (donorLat && donorLng) ? 12 : (profile?.zoom || 2);

  function handleComplete() {
    deliverDonation(pickup.id);
    removeUserData('active_pickup');
    removeUserData('active_tab');
    window.dispatchEvent(new Event('servo-tab-change'));
    setPickup(null);
    toast.success('Pickup complete! Impact stats updated.');
    navigate('/map', { replace: true });
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 999, background: '#f8fafc', overflow: 'hidden' }}>
      {/* Map — full viewport, navbar height offset via paddingTop */}
      <div style={{ position: 'absolute', top: 70, left: 0, right: 0, bottom: 0 }}>
        <Map
          ref={mapRef}
          initialViewState={{
            longitude: typeof mapCenter[0] === 'number' ? mapCenter[0] : 20,
            latitude: typeof mapCenter[1] === 'number' ? mapCenter[1] : 0,
            zoom: mapZoom,
          }}
          minZoom={1}
          maxZoom={18}
          projection="globe"
          style={{ width: '100%', height: '100%' }}
          mapStyle="https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json"
        >
          {routeCoords && (
            <Source id="route-source" type="geojson" data={{
              type: 'Feature',
              geometry: { type: 'LineString', coordinates: routeCoords },
            }}>
              <Layer {...routeLayer} />
            </Source>
          )}
          {donorLat && donorLng && (
            <Marker longitude={donorLng} latitude={donorLat} anchor="bottom">
              <div style={{
                width: 40, height: 40, borderRadius: '50% 50% 50% 0',
                background: 'linear-gradient(135deg, #F97316, #EA580C)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transform: 'rotate(-45deg)',
                boxShadow: '0 2px 12px rgba(249,115,22,0.4)',
              }}>
                <Utensils size={18} color="#fff" style={{ transform: 'rotate(45deg)' }} />
              </div>
            </Marker>
          )}
          {userLat && userLng && (
            <Marker longitude={userLng} latitude={userLat} anchor="center">
              <div style={{
                width: 20, height: 20, borderRadius: '50%',
                background: '#3b82f6',
                border: '3px solid #fff',
                boxShadow: '0 2px 8px rgba(59,130,246,0.5)',
              }} />
            </Marker>
          )}
        </Map>

        {/* Route legend */}
        <div style={{
          position: 'absolute', bottom: 130, left: 16,
          background: 'rgba(255,255,255,0.92)',
          backdropFilter: 'blur(8px)',
          borderRadius: 12, padding: '10px 14px',
          boxShadow: '0 2px 12px rgba(0,0,0,0.1)',
          fontSize: 12, fontFamily: 'var(--font-display)',
          display: 'flex', flexDirection: 'column', gap: 6,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 24, height: 3, background: '#3b82f6', borderRadius: 2 }} />
            <span style={{ color: '#475569', fontWeight: 600 }}>Your route to donor</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#3b82f6', border: '2px solid #fff', boxShadow: '0 1px 4px rgba(59,130,246,0.4)' }} />
            <span style={{ color: '#475569', fontWeight: 600 }}>You</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 12, height: 12, borderRadius: '50% 50% 50% 0', background: '#F97316', transform: 'rotate(-45deg)' }} />
            <span style={{ color: '#475569', fontWeight: 600 }}>Donor</span>
          </div>
        </div>
      </div>

      {/* Bottom panel */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        background: '#fff',
        boxShadow: '0 -4px 24px rgba(0,0,0,0.08)',
        borderTop: '3px solid #22c55e',
        padding: '14px 24px',
        fontFamily: 'var(--font-display)',
        zIndex: 10,
      }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10,
                background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                <CheckCircle size={18} color="#fff" />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700, color: '#0f172a', fontSize: 15 }}>Pickup Claimed</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>{pickup.foodType} · {pickup.portions} portions · {pickup.contactName || 'Food Donor'}</div>
              </div>
            </div>
            {pickup.contactPhone && (
              <a href={`tel:${pickup.contactPhone}`} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 12px', borderRadius: 8, border: '1px solid rgba(249,115,22,0.15)', background: 'rgba(249,115,22,0.04)', color: '#F97316', fontSize: 12, fontWeight: 600, textDecoration: 'none', whiteSpace: 'nowrap', flexShrink: 0 }}>
                <Phone size={12} /> {pickup.contactPhone}
              </a>
            )}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {userLat && userLng && donorLat && donorLng && (
              <a href={getDirectionsUrl(userLat, userLng, donorLat, donorLng)} target="_blank" rel="noopener noreferrer" style={{ flex: 1, padding: '12px 16px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg, #3b82f6, #2563eb)', color: '#fff', fontSize: 13, fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <Navigation size={15} /> Get Directions
              </a>
            )}
            <button onClick={() => setShowConfirm(true)} style={{ flex: 1, padding: '12px 16px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg, #F97316, #EA580C)', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <CheckCircle size={15} /> Complete Pickup
            </button>
          </div>
        </div>
      </div>

      <CompletionConfirmModal
        open={showConfirm}
        title="Complete Pickup?"
        message="This will mark the donation as completed. Your impact stats will update."
        onConfirm={handleComplete}
        onCancel={() => setShowConfirm(false)}
      />
    </div>
  );
}
