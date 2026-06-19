import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Map, { Marker, Source, Layer } from 'react-map-gl/maplibre';
import { Navigation, Locate, CheckCircle, Phone, Truck, Package } from 'lucide-react';
import { getDonations, deliverDonation, onDonationsChange } from '../utils/donationStore';
import { getUserProfile } from '../utils/userProfile';
import { getUserData, setUserData, removeUserData } from '../utils/storage';
import { getRoute } from '../utils/osrm';
import CompletionConfirmModal from '../components/CompletionConfirmModal';
import toast from 'react-hot-toast';

const routeBlueLayer = {
  id: 'route-blue',
  type: 'line',
  paint: { 'line-color': '#3b82f6', 'line-width': 4, 'line-opacity': 0.85 },
};

const routeGreenLayer = {
  id: 'route-green',
  type: 'line',
  paint: { 'line-color': '#22c55e', 'line-width': 4, 'line-opacity': 0.85 },
};

function getDirectionsUrl(originLat, originLng, destLat, destLng) {
  return `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLng}&destination=${destLat},${destLng}`;
}

export default function ActiveDelivery() {
  const navigate = useNavigate();
  const mapRef = useRef(null);
  const [profile] = useState(() => getUserProfile());
  const [delivery, setDelivery] = useState(() => getUserData('active_delivery', null));
  const [showConfirm, setShowConfirm] = useState(false);
  const [allDonations, setAllDonations] = useState(() => getDonations());
  const [pickupRoute, setPickupRoute] = useState(null);
  const [deliveryRoute, setDeliveryRoute] = useState(null);

  useEffect(() => onDonationsChange((all) => setAllDonations(all)), []);

  useEffect(() => {
    if (!delivery) navigate('/volunteer', { replace: true });
  }, [delivery, navigate]);

  useEffect(() => {
    const handler = () => {
      setDelivery(getUserData('active_delivery', null));
    };
    window.addEventListener('storage', handler);
    window.addEventListener('servo-donations-change', handler);
    return () => {
      window.removeEventListener('storage', handler);
      window.removeEventListener('servo-donations-change', handler);
    };
  }, []);

  useEffect(() => {
    if (!delivery) return;
    const donation = allDonations.find(d => d.id === delivery.id);
    if (!donation || donation.status === 'delivered') {
      removeUserData('active_delivery');
      removeUserData('active_tab');
      window.dispatchEvent(new Event('servo-tab-change'));
      setTimeout(() => {
        setDelivery(null);
        navigate('/volunteer', { replace: true });
      }, 0);
    }
  }, [allDonations, delivery, navigate]);

  // Fetch both route legs
  useEffect(() => {
    if (!delivery) return;
    const vLat = delivery.volunteerLat, vLng = delivery.volunteerLng;
    const dLat = delivery.donorLat, dLng = delivery.donorLng;
    const rLat = delivery.recipientLat, rLng = delivery.recipientLng;
    if (!vLat || !vLng || !dLat || !dLng) return;

    let cancelled = false;
    getRoute({ lat: vLat, lng: vLng }, { lat: dLat, lng: dLng }).then((route) => {
      if (!cancelled && route?.coords) setPickupRoute(route.coords.map(([lat, lng]) => [lng, lat]));
    });
    if (rLat && rLng) {
      getRoute({ lat: dLat, lng: dLng }, { lat: rLat, lng: rLng }).then((route) => {
        if (!cancelled && route?.coords) setDeliveryRoute(route.coords.map(([lat, lng]) => [lng, lat]));
      });
    }
    return () => { cancelled = true; };
  }, [delivery]);

  if (!delivery) return null;

  const userLat = profile?.lat ?? null, userLng = profile?.lng ?? null;
  const donorLat = delivery.donorLat ?? null, donorLng = delivery.donorLng ?? null;
  const recipientLat = delivery.recipientLat ?? null, recipientLng = delivery.recipientLng ?? null;
  const mapCenter = donorLat && donorLng ? [donorLng, donorLat] : profile?.center || [20, 0];
  const mapZoom = (donorLat && donorLng) ? 12 : (profile?.zoom || 2);

  function handleComplete() {
    deliverDonation(delivery.id);
    removeUserData('active_delivery');
    removeUserData('active_tab');
    window.dispatchEvent(new Event('servo-tab-change'));
    setDelivery(null);
    toast.success('Delivery complete! Impact stats updated.');
    navigate('/volunteer', { replace: true });
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 999, background: '#f8fafc', overflow: 'hidden' }}>
      {/* Map — full viewport below navbar */}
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
          {pickupRoute && (
            <Source id="pickup-route" type="geojson" data={{ type: 'Feature', geometry: { type: 'LineString', coordinates: pickupRoute } }}>
              <Layer {...routeBlueLayer} />
            </Source>
          )}
          {deliveryRoute && (
            <Source id="delivery-route" type="geojson" data={{ type: 'Feature', geometry: { type: 'LineString', coordinates: deliveryRoute } }}>
              <Layer {...routeGreenLayer} />
            </Source>
          )}
          {donorLat && donorLng && (
            <Marker longitude={donorLng} latitude={donorLat} anchor="bottom">
              <div style={{ width: 36, height: 36, borderRadius: '50% 50% 50% 0', background: 'linear-gradient(135deg, #F97316, #EA580C)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: 'rotate(-45deg)', boxShadow: '0 2px 12px rgba(249,115,22,0.4)' }}>
                <Package size={16} color="#fff" style={{ transform: 'rotate(45deg)' }} />
              </div>
            </Marker>
          )}
          {recipientLat && recipientLng && (
            <Marker longitude={recipientLng} latitude={recipientLat} anchor="bottom">
              <div style={{ width: 36, height: 36, borderRadius: '50% 50% 50% 0', background: 'linear-gradient(135deg, #22c55e, #16a34a)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: 'rotate(-45deg)', boxShadow: '0 2px 12px rgba(34,197,94,0.4)' }}>
                <CheckCircle size={16} color="#fff" style={{ transform: 'rotate(45deg)' }} />
              </div>
            </Marker>
          )}
          {userLat && userLng && (
            <Marker longitude={userLng} latitude={userLat} anchor="center">
              <div style={{ width: 16, height: 16, borderRadius: '50%', background: '#3b82f6', border: '3px solid #fff', boxShadow: '0 2px 8px rgba(59,130,246,0.5)' }} />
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
            <span style={{ color: '#475569', fontWeight: 600 }}>To pickup (donor)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 24, height: 3, background: '#22c55e', borderRadius: 2 }} />
            <span style={{ color: '#475569', fontWeight: 600 }}>To drop-off (recipient)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#3b82f6', border: '2px solid #fff' }} />
            <span style={{ color: '#475569', fontWeight: 600 }}>You</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50% 50% 50% 0', background: '#F97316', transform: 'rotate(-45deg)' }} />
            <span style={{ color: '#475569', fontWeight: 600 }}>Donor (pickup)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50% 50% 50% 0', background: '#22c55e', transform: 'rotate(-45deg)' }} />
            <span style={{ color: '#475569', fontWeight: 600 }}>Recipient (drop-off)</span>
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
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, #22c55e, #16a34a)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Truck size={18} color="#fff" />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700, color: '#0f172a', fontSize: 15 }}>Active Delivery</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>{delivery.foodType} · {delivery.portions} portions · {delivery.donor} → {delivery.recipientName || 'Recipient'}</div>
              </div>
            </div>
            {delivery.contactPhone && (
              <a href={`tel:${delivery.contactPhone}`} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 12px', borderRadius: 8, border: '1px solid rgba(249,115,22,0.15)', background: 'rgba(249,115,22,0.04)', color: '#F97316', fontSize: 12, fontWeight: 600, textDecoration: 'none', whiteSpace: 'nowrap', flexShrink: 0 }}>
                <Phone size={12} /> {delivery.contactPhone}
              </a>
            )}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {userLat && userLng && donorLat && donorLng && (
              <a href={getDirectionsUrl(userLat, userLng, donorLat, donorLng)} target="_blank" rel="noopener noreferrer" style={{ flex: 1, padding: '12px 16px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg, #3b82f6, #2563eb)', color: '#fff', fontSize: 13, fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <Navigation size={15} /> To Pickup
              </a>
            )}
            {donorLat && donorLng && recipientLat && recipientLng && (
              <a href={getDirectionsUrl(donorLat, donorLng, recipientLat, recipientLng)} target="_blank" rel="noopener noreferrer" style={{ flex: 1, padding: '12px 16px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg, #22c55e, #16a34a)', color: '#fff', fontSize: 13, fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <Locate size={15} /> To Drop-off
              </a>
            )}
            <button onClick={() => setShowConfirm(true)} style={{ flex: 1, padding: '12px 16px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg, #F97316, #EA580C)', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <CheckCircle size={15} /> Complete
            </button>
          </div>
        </div>
      </div>

      <CompletionConfirmModal
        open={showConfirm}
        title="Complete Delivery?"
        message="This will mark the delivery as completed. Your impact stats will update."
        onConfirm={handleComplete}
        onCancel={() => setShowConfirm(false)}
      />
    </div>
  );
}
