import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Map, { Marker, Popup } from 'react-map-gl/maplibre';
import { Truck, Package, Utensils, Clock, Phone, CheckCircle, Heart } from 'lucide-react';
import { getDonations, acceptVolunteerRequest, onDonationsChange } from '../utils/donationStore';
import { filterByProximity } from '../utils/geo';
import { getUserProfile } from '../utils/userProfile';
import { getUserData, setUserData, removeUserData } from '../utils/storage';
import NameModal from '../components/NameModal';
import TextReveal from '../components/TextReveal';
import toast from 'react-hot-toast';

/* ── Role cards ── */
const roles = [
 { icon: Truck, title: 'Food Pickup Driver', desc: 'Drive donated food from restaurants to shelters.', color: '#F97316', tags: ['Flexible', 'Your Vehicle'] },
 { icon: Utensils, title: 'Food Sorter', desc: 'Sort and pack rescued food at distribution centers.', color: '#3b82f6', tags: ['Group Friendly', 'Indoor'] },
 { icon: Package, title: 'Delivery Runner', desc: 'Deliver small packages to homebound individuals.', color: '#22c55e', tags: ['Walking/Biking', 'Local'] },
];

/* ── Helpers ── */
function parseExpiryHours(expiresIn) {
 if (typeof expiresIn === 'number') return expiresIn;
 if (typeof expiresIn === 'string') {
 const match = expiresIn.match(/(\d+)/);
 return match ? parseInt(match[1], 10) : 0;
 }
 return 0;
}

function StatusPill({ status }) {
 const cfg = {
 available: { bg: 'rgba(34,197,94,0.1)', color: '#16a34a', border: '#86efac', label: 'Needs Pickup' },
 claimed: { bg: 'rgba(249,115,22,0.1)', color: '#EA580C', border: '#fb923c', label: 'In Progress' },
 volunteer_requested: { bg: 'rgba(239,68,68,0.1)', color: '#dc2626', border: '#fca5a5', label: 'Needs Volunteer' },
 volunteer_accepted: { bg: 'rgba(59,130,246,0.1)', color: '#2563eb', border: '#93c5fd', label: 'Volunteer Assigned' },
 delivered: { bg: 'rgba(59,130,246,0.1)', color: '#2563eb', border: '#93c5fd', label: 'Delivered' },
 };
 const c = cfg[status] || cfg.available;
 return (
 <span style={{
 background: c.bg, color: c.color, border: `1px solid ${c.border}`,
 borderRadius: 20, padding: '4px 12px', fontSize: 11, fontWeight: 700,
 textTransform: 'uppercase', letterSpacing: '0.05em',
 fontFamily: 'var(--font-display)', display: 'inline-flex', alignItems: 'center', gap: 4,
 }}>
 {status === 'delivered' && <CheckCircle size={10} />}
 {c.label}
 </span>
 );
}

function UrgencyDot({ urgency }) {
 const colors = { critical: '#ef4444', high: '#f97316', medium: '#eab308', low: '#22c55e' };
 return (
 <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600, color: colors[urgency] || '#94a3b8' }}>
 <span style={{ width: 7, height: 7, borderRadius: '50%', background: colors[urgency] || '#94a3b8' }} />
 {(urgency || 'medium').toUpperCase()}
 </span>
 );
}

/* ── Map popup ── */
function VolunteerPopup({ donation, onAccept }) {
 const hours = parseExpiryHours(donation.expiresIn || donation.shelfLife);
 const isVolReq = donation.status === 'volunteer_requested';
 return (
 <div style={{ minWidth: 200 }}>
 <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)', marginBottom: 4 }}>
 {donation.contactName || donation.foodType || 'Food Donation'}
 {isVolReq && <span style={{ fontSize: 10, color: '#ef4444', fontWeight: 700, marginLeft: 6, background: 'rgba(239,68,68,0.1)', padding: '2px 6px', borderRadius: 8 }}>NEEDS VOLUNTEER</span>}
 </div>
 <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>{donation.foodType} · {donation.portions} portions</div>
 <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>
 <Clock size={11} style={{ verticalAlign: -1, marginRight: 3 }} />{hours}h left
 </div>
 {donation.recipientName && isVolReq && (
 <div style={{ fontSize: 11, color: '#dc2626', marginBottom: 4, fontWeight: 600 }}>
 Requested by: {donation.recipientName}
 </div>
 )}
 {donation.contactPhone && (
 <div style={{ fontSize: 12, marginBottom: 8 }}>
 <Phone size={11} style={{ verticalAlign: -1, marginRight: 3 }} />
 <a href={`tel:${donation.contactPhone}`} style={{ color: '#F97316', textDecoration: 'none', fontWeight: 600 }}>{donation.contactPhone}</a>
 </div>
 )}
 <button onClick={() => onAccept(donation)} style={{
 width: '100%', padding: '8px 12px', borderRadius: 8, border: 'none',
 background: 'linear-gradient(135deg, #F97316, #EA580C)', color: '#fff',
 fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-display)',
 }}>
 Accept Pickup
 </button>
 </div>
 );
}

export default function Volunteer() {
 const navigate = useNavigate();
 const [allDonations, setAllDonations] = useState(() => getDonations());
 const [selectedRole, setSelectedRole] = useState(null);
 const [showNameModal, setShowNameModal] = useState(false);
 const [pendingDonation, setPendingDonation] = useState(null);

 // Active delivery state (persisted in user-scoped localStorage)
 const [activeDelivery, setActiveDelivery] = useState(() => getUserData('active_delivery', null));

 // Persist active delivery
 useEffect(() => {
 if (activeDelivery) {
 setUserData('active_delivery', activeDelivery);
 } else {
 removeUserData('active_delivery');
 }
 }, [activeDelivery]);

 // Read profile ONCE on mount
 const [userLat] = useState(() => getUserProfile()?.lat ?? null);
 const [userLng] = useState(() => getUserProfile()?.lng ?? null);
 const [mapCenter] = useState(() => getUserProfile()?.center || [20, 0]);
 const [mapZoom] = useState(() => getUserProfile()?.zoom || 2);

 useEffect(() => {
 return onDonationsChange((all) => setAllDonations(all));
 }, []);

 // Proximity filtering — show both volunteer_requested AND available pickups within 50km
 const volunteerRequests = filterByProximity(
 allDonations.filter((d) => d.status === 'volunteer_requested'),
 userLat, userLng, 50, 'donorLat', 'donorLng'
 );
 const availablePickups = filterByProximity(
 allDonations.filter((d) => d.status === 'available'),
 userLat, userLng, 50, 'donorLat', 'donorLng'
 );
 const deliveredCount = allDonations.filter((d) => d.status === 'delivered').length;

 // All pickups on the map: volunteer_requested + available
 const allPickupsOnMap = [...volunteerRequests, ...availablePickups].filter(d => (d.donorLat ?? d.lat) && (d.donorLng ?? d.lng));

 // Map state for popups
 const [hoveredDonation, setHoveredDonation] = useState(null);

 function handleAcceptPickup(donation) {
   // Auto-use profile name — skip NameModal if name is available
   const profile = getUserProfile();
   if (profile?.name) {
     submitVolunteerAccept(profile.name, donation);
     return;
   }
   setPendingDonation(donation);
   setShowNameModal(true);
 }

 function handleNameSubmit(name) {
 setShowNameModal(false);
 if (!pendingDonation) return;
 submitVolunteerAccept(name, pendingDonation);
 }

 function submitVolunteerAccept(name, donation) {
 // Accept via new store function
 acceptVolunteerRequest(donation.id, {
 volunteerName: name,
 volunteerLat: userLat,
 volunteerLng: userLng,
 });

 const delivery = {
 id: donation.id,
 donor: donation.contactName || donation.foodType || 'Food Donation',
 foodType: donation.foodType || donation.type,
 portions: donation.portions || donation.quantity,
 kg: donation.kg,
 location: donation.location || 'Pickup location',
 // Three-point coordinates
 donorLat: donation.donorLat ?? donation.lat,
 donorLng: donation.donorLng ?? donation.lng,
 recipientLat: donation.recipientLat,
 recipientLng: donation.recipientLng,
 volunteerLat: userLat,
 volunteerLng: userLng,
 contactPhone: donation.contactPhone || '',
 contactName: donation.contactName || '',
 urgency: donation.urgency || 'medium',
 expiresIn: donation.shelfLife || 12,
 createdAt: donation.createdAt,
 claimedBy: name,
 recipientName: donation.recipientName || 'Recipient',
 status: 'volunteer_accepted',
 };

 setActiveDelivery(delivery);
 setUserData('active_delivery', delivery);
 setUserData('active_tab', { label: 'Active Delivery', path: '/active-delivery' });
 window.dispatchEvent(new Event('servo-tab-change'));
 toast.success(`Pickup accepted! Navigating to delivery page...`);
 setPendingDonation(null);
 navigate('/active-delivery');
 }

 return (
 <section style={{ padding: '120px 24px 80px', background: '#ffffff', minHeight: '100vh' }}>
 <div style={{ maxWidth: 1000, margin: '0 auto' }}>

 {/* Header */}
 <TextReveal text="Volunteer Hub" as="h2" className="section-title" stagger={0.05} style={{ textAlign: 'center', marginBottom: 8 }} />
 <motion.p initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.3 }} style={{ textAlign: 'center', color: '#64748b', marginBottom: 40, fontFamily: 'var(--font-display)' }}>
 Pick up food, deliver it, feed communities.
 </motion.p>

 {/* Quick Stats */}
 <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 48 }} className="vol-stats-grid">
 {[
 { icon: Truck, value: volunteerRequests.length, label: 'Need Volunteers', color: '#F97316' },
 { icon: Package, value: availablePickups.length, label: 'Available Pickups', color: '#22c55e' },
 { icon: CheckCircle, value: deliveredCount, label: 'Delivered', color: '#3b82f6' },
 ].map((s, i) => {
 const Icon = s.icon;
 return (
 <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ type: 'spring', stiffness: 100, damping: 15, delay: i * 0.1 }}
 style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 14, padding: '24px 16px', textAlign: 'center' }}>
 <Icon size={24} color={s.color} style={{ marginBottom: 8 }} />
 <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>{s.value}</div>
 <div style={{ fontSize: '0.8rem', color: '#94a3b8', fontFamily: 'var(--font-display)' }}>{s.label}</div>
 </motion.div>
 );
 })}
 </div>

 {/* Role Cards */}
 <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', textAlign: 'center', marginBottom: 20, fontFamily: 'var(--font-display)' }}>
 Volunteer Roles
 </h3>
 <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 48 }} className="vol-roles-grid">
 {roles.map((role, i) => {
 const Icon = role.icon;
 const isSelected = selectedRole === role.title;
 return (
 <motion.div key={role.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
 whileHover={{ y: -4 }} onClick={() => setSelectedRole(isSelected ? null : role.title)}
 style={{ background: '#fff', border: isSelected ? `2px solid ${role.color}` : '1px solid #e2e8f0', borderRadius: 14, padding: '20px 18px', cursor: 'pointer', boxShadow: isSelected ? `0 4px 16px ${role.color}15` : '0 2px 8px rgba(0,0,0,0.03)' }}>
 <div style={{ width: 40, height: 40, borderRadius: 10, background: `${role.color}10`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
 <Icon size={20} color={role.color} />
 </div>
 <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 6px', fontFamily: 'var(--font-display)' }}>{role.title}</h4>
 <p style={{ fontSize: '0.8rem', color: '#64748b', lineHeight: 1.5, margin: '0 0 10px', fontFamily: 'var(--font-display)' }}>{role.desc}</p>
 <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
 {role.tags.map((tag) => (
 <span key={tag} style={{ padding: '2px 8px', borderRadius: 12, fontSize: 10, fontWeight: 600, background: `${role.color}10`, color: role.color, fontFamily: 'var(--font-display)' }}>{tag}</span>
 ))}
 </div>
 </motion.div>
 );
 })}
 </div>

 {/* ── Volunteer Requests Map ── */}
 <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6, fontFamily: 'var(--font-display)' }}>
 Deliveries Near You
 </h3>
 <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: 16, fontFamily: 'var(--font-display)' }}>
 {allPickupsOnMap.length} delivery{allPickupsOnMap.length !== 1 ? 'ies' : 'y'} in your area (50km radius). Tap a marker for details.
 </p>
 <div style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid #e2e8f0', marginBottom: 48 }}>
 <Map
   initialViewState={{
     longitude: mapCenter[1],
     latitude: mapCenter[0],
     zoom: mapZoom,
   }}
   minZoom={2}
   mapStyle="https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json"
   projection="globe"
   style={{ height: 400, width: '100%' }}
 >
   {allPickupsOnMap.map((d, i) => {
     const dlat = d.donorLat ?? d.lat;
     const dlng = d.donorLng ?? d.lng;
     if (!dlat || !dlng) return null;
     const isVolReq = d.status === 'volunteer_requested';
     return (
       <Marker key={d.id || i} longitude={dlng} latitude={dlat} anchor="center">
         <div style={{
           width: isVolReq ? 24 : 20,
           height: isVolReq ? 24 : 20,
           borderRadius: '50%',
           background: isVolReq ? '#ef4444' : '#F97316',
           opacity: 0.85,
           border: `2px solid ${isVolReq ? '#ef4444' : '#EA580C'}`,
           boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
           cursor: 'pointer',
         }} onClick={(e) => {
           e.originalEvent.stopPropagation();
           setHoveredDonation(d);
         }} />
       </Marker>
     );
   })}

   {hoveredDonation && (
     <Popup
       longitude={hoveredDonation.donorLng ?? hoveredDonation.lng}
       latitude={hoveredDonation.donorLat ?? hoveredDonation.lat}
       anchor="bottom"
       offset={20}
       closeButton={true}
       onClose={() => setHoveredDonation(null)}
     >
       <VolunteerPopup donation={hoveredDonation} onAccept={handleAcceptPickup} />
     </Popup>
   )}
 </Map>
 </div>

 {/* ── Volunteer Requests List ── */}
 {volunteerRequests.length > 0 && (
 <>
 <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6, fontFamily: 'var(--font-display)' }}>
 Volunteer Requests
 </h3>
 <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: 20, fontFamily: 'var(--font-display)' }}>
 These people need a volunteer to pick up and deliver food for them.
 </p>
 <div style={{ marginBottom: 40 }}>
 <AnimatePresence>
 {volunteerRequests.map((d, i) => {
 const dlat = d.donorLat ?? d.lat;
 const dlng = d.donorLng ?? d.lng;
 if (!dlat || !dlng) return null;
 return (
 <motion.div key={d.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ delay: i * 0.04 }}
 style={{ background: '#fff', border: '1px solid #fca5a5', borderRadius: 14, padding: 18, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 14 }}>
 <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(239,68,68,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
 <Truck size={22} color="#ef4444" />
 </div>
 <div style={{ flex: 1, minWidth: 0 }}>
 <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3, flexWrap: 'wrap' }}>
 <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>{d.foodType}</span>
 <StatusPill status="volunteer_requested" />
 <UrgencyDot urgency={d.urgency} />
 </div>
 <div style={{ fontSize: '0.8rem', color: '#64748b', fontFamily: 'var(--font-display)' }}>
 {d.portions} portions · {d.kg} kg · {d.location}
 </div>
 <div style={{ fontSize: '0.8rem', color: '#94a3b8', fontFamily: 'var(--font-display)', marginTop: 2 }}>
 Requested by: <span style={{ fontWeight: 600, color: '#64748b' }}>{d.recipientName || 'Food Recipient'}</span>
 </div>
 {d.contactPhone && (
 <div style={{ fontSize: '0.8rem', color: '#64748b', fontFamily: 'var(--font-display)', marginTop: 2 }}>
 <Phone size={11} style={{ verticalAlign: -1, marginRight: 3 }} />
 <a href={`tel:${d.contactPhone}`} style={{ color: '#F97316', textDecoration: 'none', fontWeight: 600 }}>{d.contactPhone}</a>
 </div>
 )}
 </div>
 <button onClick={() => handleAcceptPickup(d)} style={{ padding: '10px 18px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg, #F97316, #EA580C)', color: '#fff', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-display)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 6 }}>
 <Truck size={14} /> Accept
 </button>
 </motion.div>
 );
 })}
 </AnimatePresence>
 </div>
 </>
 )}

 {/* ── Available Pickups (regular donations needing delivery) ── */}
 {availablePickups.length > 0 && (
 <>
 <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6, fontFamily: 'var(--font-display)' }}>
 Available Pickups
 </h3>
 <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: 20, fontFamily: 'var(--font-display)' }}>
 {availablePickups.length} donation{availablePickups.length !== 1 ? 's' : ''} available. Tap a marker on the map for details, or accept below.
 </p>
 <div style={{ marginBottom: 40 }}>
 <AnimatePresence>
 {availablePickups.map((d, i) => {
 const dlat = d.donorLat ?? d.lat;
 const dlng = d.donorLng ?? d.lng;
 if (!dlat || !dlng) return null;
 return (
 <motion.div key={d.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ delay: i * 0.04 }}
 style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 18, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 14 }}>
 <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(34,197,94,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
 <Package size={22} color="#22c55e" />
 </div>
 <div style={{ flex: 1, minWidth: 0 }}>
 <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3, flexWrap: 'wrap' }}>
 <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>{d.foodType}</span>
 <StatusPill status="available" />
 <UrgencyDot urgency={d.urgency} />
 </div>
 <div style={{ fontSize: '0.8rem', color: '#64748b', fontFamily: 'var(--font-display)' }}>
 {d.portions} portions · {d.kg} kg · {d.location}
 </div>
 <div style={{ fontSize: '0.8rem', color: '#94a3b8', fontFamily: 'var(--font-display)', marginTop: 2 }}>
 Posted by: <span style={{ fontWeight: 600, color: '#64748b' }}>{d.contactName || 'Food Donor'}</span>
 </div>
 {d.contactPhone && (
 <div style={{ fontSize: '0.8rem', color: '#64748b', fontFamily: 'var(--font-display)', marginTop: 2 }}>
 <Phone size={11} style={{ verticalAlign: -1, marginRight: 3 }} />
 <a href={`tel:${d.contactPhone}`} style={{ color: '#F97316', textDecoration: 'none', fontWeight: 600 }}>{d.contactPhone}</a>
 </div>
 )}
 </div>
 <button onClick={() => handleAcceptPickup(d)} style={{ padding: '10px 18px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg, #22c55e, #16a34a)', color: '#fff', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-display)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 6 }}>
 <Truck size={14} /> Accept
 </button>
 </motion.div>
 );
 })}
 </AnimatePresence>
 </div>
 </>
 )}

 {/* ── How It Works ── */}
 <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ background: 'linear-gradient(135deg, #F97316, #EA580C)', borderRadius: 20, padding: '36px 32px', textAlign: 'center', color: '#fff' }}>
 <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: 20, fontFamily: 'var(--font-display)' }}>How Volunteering Works</h3>
 <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, maxWidth: 700, margin: '0 auto' }} className="vol-steps-grid">
 {[
 { step: '1', icon: Utensils, text: 'Someone posts surplus food from a restaurant or event' },
 { step: '2', icon: Truck, text: 'You accept the pickup and collect the food' },
 { step: '3', icon: Heart, text: 'Deliver it to a shelter — impact stats update automatically' },
 ].map((s, i) => {
 const Icon = s.icon;
 return (
 <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
 <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1rem' }}>{s.step}</div>
 <Icon size={24} style={{ opacity: 0.85 }} />
 <p style={{ fontSize: '0.85rem', opacity: 0.9, lineHeight: 1.5, fontFamily: 'var(--font-display)', margin: 0 }}>{s.text}</p>
 </div>
 );
 })}
 </div>
 </motion.div>
 </div>

 {/* Name Modal */}
 <NameModal open={showNameModal} onSubmit={handleNameSubmit}
 onClose={() => { setShowNameModal(false); setPendingDonation(null); }}
 title="Enter your name" placeholder="Volunteer name" />

 {/* Completion confirmation modal — only shown if delivery somehow didn't navigate */}

 <style>{`
 @media (max-width: 768px) {
 .vol-stats-grid { grid-template-columns: 1fr !important; }
 .vol-roles-grid { grid-template-columns: 1fr !important; }
 .vol-steps-grid { grid-template-columns: 1fr !important; gap: 24px !important; }
 .delivery-info-grid { grid-template-columns: 1fr !important; }
 }
 `}</style>
 </section>
 );
}
