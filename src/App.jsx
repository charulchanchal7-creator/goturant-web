import React, { useCallback, useEffect, useState } from 'react';
import {
  Crosshair,
  LogOut,
  MapPin,
  Menu,
  Phone,
  Smartphone,
  Target,
  Wallet,
  X,
} from 'lucide-react';
import { createWebSupabase } from './supabaseClient';
import { LegalModal } from './components/LegalModal';
import { WhatWeOfferSection } from './components/WhatWeOfferSection';
import {
  BlackFooter,
  DownloadNowSection,
  EarnCaptainSection,
  OurServicesSection,
  SERVICES_META,
} from './components/ServicesAndDownload';

function haversineKm(a, b) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  const km = R * (2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x)));
  return Math.max(0.5, Number(km.toFixed(1)));
}

export default function App() {
  const [supabase] = useState(() => createWebSupabase());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [legalTopic, setLegalTopic] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [settings, setSettings] = useState({});
  const [pricing, setPricing] = useState([]);
  const [localPlaces, setLocalPlaces] = useState([]);
  const [freeCaptains, setFreeCaptains] = useState([]);

  // Auth & Profile
  const [phoneInput, setPhoneInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [pendingPhone, setPendingPhone] = useState('');
  const [fullNameInput, setFullNameInput] = useState('');
  const [refInput, setRefInput] = useState(() => {
    const p = new URLSearchParams(window.location.search);
    return (p.get('ref') || localStorage.getItem('goturant_ref') || '').toUpperCase();
  });
  const [profile, setProfile] = useState(null);

  // Booking State (Shown upfront Rapido-style!)
  const [pickupQuery, setPickupQuery] = useState('Detecting GPS Pickup...');
  const [pickupCoords, setPickupCoords] = useState({ lat: 26.465, lng: 79.515 });
  const [pickupSuggestions, setPickupSuggestions] = useState([]);

  const [dropQuery, setDropQuery] = useState('');
  const [dropCoords, setDropCoords] = useState(null);
  const [dropSuggestions, setDropSuggestions] = useState([]);

  const [vehicleCat, setVehicleCat] = useState('e_rickshaw');
  const [payMethod, setPayMethod] = useState('cash');
  const [activeRide, setActiveRide] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    if (refInput) localStorage.setItem('goturant_ref', refInput);
  }, [refInput]);

  useEffect(() => {
    const mapHash = () => {
      const h = (window.location.hash || '').replace(/^#/, '').toLowerCase();
      if (h === 'contact') setLegalTopic('contact');
      else if (h === 'privacy') setLegalTopic('privacy');
      else if (h === 'refund') setLegalTopic('refund');
      else if (h === 'terms') setLegalTopic('customer_terms');
      else if (h === 'about') setLegalTopic('about');
      else if (h === 'safety') setLegalTopic('safety');
    };
    mapHash();
    window.addEventListener('hashchange', mapHash);
    return () => window.removeEventListener('hashchange', mapHash);
  }, []);

  const detectGps = useCallback(() => {
    if (!navigator.geolocation) {
      setPickupQuery('Current City Center');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setPickupCoords({ lat, lng });
        let label = `Live GPS (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
        try {
          const r = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
          );
          const d = await r.json();
          if (d?.display_name) {
            label = d.display_name.split(',').slice(0, 3).join(', ').trim();
          }
        } catch (_) {}
        setPickupQuery(label);
      },
      () => {
        setPickupQuery('Enter Pickup Location');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, []);

  useEffect(() => {
    detectGps();
  }, [detectGps]);

  const loadPublicData = useCallback(async () => {
    if (!supabase) return;
    const [setRes, priceRes, placeRes, capRes] = await Promise.all([
      supabase.from('app_settings').select('*').eq('id', 1).maybeSingle(),
      supabase.from('pricing_rules').select('*'),
      supabase.from('local_places').select('*'),
      supabase
        .from('captains')
        .select('id, vehicle_category')
        .eq('kyc_status', 'approved')
        .eq('duty_status', 'free'),
    ]);
    if (setRes.data) setSettings(setRes.data);
    if (priceRes.data) setPricing(priceRes.data);
    if (placeRes.data) setLocalPlaces(placeRes.data);
    if (capRes.data) setFreeCaptains(capRes.data);

    const savedPhone = localStorage.getItem('goturant_web_phone');
    if (savedPhone && !profile) {
      const { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('phone', savedPhone)
        .maybeSingle();
      if (prof) setProfile(prof);
    }
  }, [supabase, profile]);

  const refreshActiveRide = useCallback(async () => {
    if (!supabase || !profile) return;
    const { data } = await supabase
      .from('rides')
      .select(
        '*, captains:captain_id(captain_code, vehicle_number, vehicle_model, profiles:profile_id(full_name, phone))'
      )
      .eq('passenger_id', profile.id)
      .in('status', ['searching', 'accepted', 'arriving', 'started'])
      .order('created_at', { ascending: false })
      .limit(1);
    setActiveRide(data?.[0] || null);
  }, [supabase, profile]);

  useEffect(() => {
    loadPublicData();
  }, [loadPublicData]);

  useEffect(() => {
    if (!supabase || !profile) return;
    refreshActiveRide();
    const t = setInterval(refreshActiveRide, 4000);
    return () => clearInterval(t);
  }, [supabase, profile, refreshActiveRide]);

  const searchPlaces = async (q, setList) => {
    const clean = q.trim().toLowerCase();
    if (clean.length < 2) {
      setList([]);
      return;
    }
    const matches = localPlaces
      .filter((lp) => lp.name.toLowerCase().includes(clean) || lp.area.toLowerCase().includes(clean))
      .map((lp) => ({ name: lp.name, area: `${lp.area}, ${lp.city}`, lat: lp.lat, lng: lp.lng }));

    if (matches.length < 4) {
      try {
        const res = await fetch(
          `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&lat=${pickupCoords.lat}&lon=${pickupCoords.lng}&zoom=14&limit=6`
        );
        const data = await res.json();
        for (const f of data.features || []) {
          const [lng, lat] = f.geometry?.coordinates || [];
          const nm = f.properties?.name || f.properties?.street || q;
          const area = [
            f.properties?.suburb,
            f.properties?.city || f.properties?.village,
            f.properties?.state,
          ]
            .filter(Boolean)
            .join(', ');
          if (lat && lng) matches.push({ name: nm, area, lat, lng });
        }
      } catch (_) {}
    }
    setList(matches.slice(0, 7));
  };

  const distanceKm = dropCoords ? haversineKm(pickupCoords, dropCoords) : 0;

  const estimateFare = (catKey) => {
    if (!dropCoords) return 0;
    const rule = pricing.find((p) => p.vehicle_category === catKey);
    if (!rule) return 0;
    const raw =
      (rule.base_fare + distanceKm * rule.per_km_rate) * (rule.surge_multiplier || 1) +
      (rule.platform_fee || 0);
    return Math.max(10, Math.round(raw));
  };

  const openInstalledApp = () => {
    const passengerLink = settings.passenger_play_store_url || settings.passenger_apk_url || '#download-section';
    const now = Date.now();
    window.location.href = `goturant://book${refInput ? `?ref=${refInput}` : ''}`;
    setTimeout(() => {
      if (Date.now() - now < 2200) {
        if (passengerLink.startsWith('#')) {
          document.getElementById('download-section')?.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.open(passengerLink, '_blank', 'noopener');
        }
      }
    }, 1300);
  };

  const handleBookRideClick = async () => {
    setStatusMsg('');
    if (!dropCoords) {
      setStatusMsg('Please search and choose your Drop location first.');
      return;
    }
    if (!profile) {
      setAuthModalOpen(true);
      return;
    }
    if (!supabase) {
      setStatusMsg('Backend is not connected.');
      return;
    }
    const freeCount = freeCaptains.filter((c) => c.vehicle_category === vehicleCat).length;
    if (freeCount === 0) {
      setStatusMsg(`No free ${vehicleCat.replace('_', '-')} Captain nearby right now. Try another vehicle.`);
      return;
    }
    const fare = estimateFare(vehicleCat);
    const rule = pricing.find((p) => p.vehicle_category === vehicleCat);
    const commission = Math.round((fare * (rule?.commission_percent || 12)) / 100);
    const otp = String(Math.floor(1000 + Math.random() * 9000));
    const dropOtp = String(Math.floor(1000 + Math.random() * 9000));
    const rideCode = `GT-${Math.floor(1000 + Math.random() * 8999)}`;

    const { error } = await supabase.from('rides').insert({
      ride_code: rideCode,
      passenger_id: profile.id,
      vehicle_category: vehicleCat,
      pickup_name: pickupQuery,
      pickup_lat: pickupCoords.lat,
      pickup_lng: pickupCoords.lng,
      drop_name: dropQuery,
      drop_lat: dropCoords.lat,
      drop_lng: dropCoords.lng,
      distance_km: distanceKm,
      estimated_fare: fare,
      final_fare: fare,
      commission_amount: commission,
      payment_method: payMethod,
      payment_status: 'pending',
      otp,
      drop_otp: dropOtp,
      status: 'searching',
    });

    if (error) setStatusMsg(`Booking failed: ${error.message}`);
    else {
      setStatusMsg('Ride requested! Matching nearest GoTurant Captain...');
      refreshActiveRide();
    }
  };

  const handleSendOtp = async (channel) => {
    if (!supabase) return setStatusMsg('Supabase backend not configured.');
    const digits = phoneInput.replace(/\D/g, '');
    if (digits.length !== 10) return setStatusMsg('Enter a valid 10-digit mobile number.');
    const formatted = `+91${digits}`;
    const { error } = await supabase.functions.invoke('send-otp', {
      body: { phone: formatted, channel },
    });
    if (error) setStatusMsg(`OTP send failed: ${error.message}`);
    else {
      setPendingPhone(formatted);
      setOtpSent(true);
      setStatusMsg(`OTP sent via ${channel.toUpperCase()}!`);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!supabase || otpInput.trim().length !== 6) return setStatusMsg('Enter 6-digit OTP.');
    const { error } = await supabase.functions.invoke('verify-otp', {
      body: { phone: pendingPhone, code: otpInput.trim() },
    });
    if (error) return setStatusMsg('Invalid or expired OTP.');

    let { data: prof } = await supabase.from('profiles').select('*').eq('phone', pendingPhone).maybeSingle();
    if (!prof) {
      const code = `GT${Math.floor(1000 + Math.random() * 8999)}`;
      const ins = await supabase
        .from('profiles')
        .insert({
          phone: pendingPhone,
          full_name: fullNameInput.trim(),
          role: 'passenger',
          referral_code: code,
          referred_by_code: refInput.trim().toUpperCase(),
          onboarding_stage: fullNameInput.trim() ? 'profile_done' : 'started',
        })
        .select()
        .single();
      prof = ins.data;
    }
    localStorage.setItem('goturant_web_phone', pendingPhone);
    setProfile(prof);
    setAuthModalOpen(false);
    setStatusMsg('Verified! Tap Book Ride to confirm your trip.');
  };

  const handleCancelRide = async () => {
    if (!supabase || !activeRide) return;
    await supabase.from('rides').update({ status: 'cancelled' }).eq('id', activeRide.id);
    if (activeRide.captain_id) {
      await supabase.from('captains').update({ duty_status: 'free' }).eq('id', activeRide.captain_id);
    }
    refreshActiveRide();
  };

  const handleWebLogout = () => {
    if (!window.confirm('Logout of GoTurant Web?')) return;
    localStorage.removeItem('goturant_web_phone');
    setProfile(null);
    setActiveRide(null);
  };

  const passengerApkOrStore =
    settings.passenger_play_store_url ||
    settings.passenger_apk_url ||
    'https://github.com/charulchanchal7-creator/safargo-passenger/actions/runs/46788988718';
  const passengerAppleOrWeb = settings.passenger_app_store_url || '#hero-booking';
  const captainApkOrStore =
    settings.captain_play_store_url ||
    settings.captain_apk_url ||
    'https://github.com/charulchanchal7-creator/safargo-captain/actions/runs/46789005006';

  const contactInfo = {
    email: settings.support_email || 'support@goturant.dpdns.org',
    phone: settings.support_phone || '+919236780472',
    address: settings.office_address || 'Faridapur, Kasolar, Kanpur Dehat, 209715, Uttar Pradesh',
  };

  return (
    <div>
      {/* Clean White Sticky Navbar (Exact Rapido Layout) */}
      <header className="site-header">
        <div className="header-inner">
          <a href="#hero-booking" className="brand-oval">
            GoTurant
          </a>

          <nav className="nav-desktop">
            <button className="nav-link-btn" onClick={() => setLegalTopic('about')}>
              About Us
            </button>
            <button className="nav-link-btn" onClick={() => setLegalTopic('safety')}>
              Safety
            </button>
            <button
              className="nav-link-btn"
              onClick={() => document.getElementById('captain-section')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Earn as Captain
            </button>
            <button className="nav-link-btn" onClick={() => setLegalTopic('contact')}>
              Contact Us
            </button>
          </nav>

          <div className="header-actions">
            <button className="nav-link-btn" onClick={openInstalledApp}>
              <Smartphone size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Download App
            </button>
            <button className="hamburger-btn" aria-label="Menu" onClick={() => setDrawerOpen(true)}>
              <Menu size={26} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu (Exact Rapido Screenshot 8) */}
      {drawerOpen && (
        <div className="mobile-drawer">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <span className="brand-oval">GoTurant</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <button className="nav-link-btn" onClick={openInstalledApp}>Download App</button>
              <button className="hamburger-btn" onClick={() => setDrawerOpen(false)}>
                <X size={26} />
              </button>
            </div>
          </div>
          <button
            className="drawer-row active"
            onClick={() => {
              setDrawerOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            Home
          </button>
          <button className="drawer-row" onClick={() => { setDrawerOpen(false); setLegalTopic('about'); }}>
            About Us
          </button>
          <button className="drawer-row" onClick={() => { setDrawerOpen(false); setLegalTopic('safety'); }}>
            Safety
          </button>
          <button
            className="drawer-row"
            onClick={() => {
              setDrawerOpen(false);
              document.getElementById('services-section')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Our Services
          </button>
          <button
            className="drawer-row"
            onClick={() => {
              setDrawerOpen(false);
              document.getElementById('captain-section')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Become a Captain
          </button>
          <button className="drawer-row" onClick={() => { setDrawerOpen(false); setLegalTopic('privacy'); }}>
            Privacy Policy
          </button>
          <button className="drawer-row" onClick={() => { setDrawerOpen(false); setLegalTopic('contact'); }}>
            Contact Us
          </button>
          {profile ? (
            <button className="drawer-row" onClick={() => { setDrawerOpen(false); handleWebLogout(); }}>
              Logout ({profile.phone})
            </button>
          ) : (
            <button className="drawer-row" onClick={() => { setDrawerOpen(false); setAuthModalOpen(true); }}>
              Login with OTP
            </button>
          )}
          <button
            onClick={() => {
              setDrawerOpen(false);
              document.getElementById('download-section')?.scrollIntoView({ behavior: 'smooth' });
            }}
            style={{
              marginTop: 24,
              background: '#111827',
              color: '#ffffff',
              border: 'none',
              borderRadius: 999,
              padding: '15px',
              fontWeight: 800,
              fontSize: 16,
              cursor: 'pointer',
            }}
          >
            Download App
          </button>
        </div>
      )}

      {/* Hero Section (Rapido Screenshot 1 Style: Big Title, Direct Inputs, Yellow Book Ride CTA + Curved Fleet Banner) */}
      <section className="hero-section" id="hero-booking">
        <div className="container hero-grid">
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 800, color: '#1b4388', letterSpacing: 0.6 }}>
                GOTURANT • FAST LOCAL RIDES
              </span>
              {profile ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 800, color: '#16a34a' }}>
                    <Wallet size={12} style={{ verticalAlign: 'middle' }} /> ₹{profile.wallet_balance || 0}
                  </span>
                  <button
                    onClick={handleWebLogout}
                    style={{ background: 'none', border: 'none', color: '#dc2626', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}
                  >
                    <LogOut size={13} style={{ verticalAlign: 'middle' }} /> Logout
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setAuthModalOpen(true)}
                  style={{ background: 'none', border: 'none', color: '#111827', fontWeight: 800, fontSize: 13, cursor: 'pointer', textDecoration: 'underline' }}
                >
                  Login / OTP
                </button>
              )}
            </div>

            <h1 className="hero-title">India&apos;s Fast Ride-hailing App</h1>
            <p className="hero-subtitle">Quick, Affordable rides at your doorstep</p>

            {activeRide ? (
              <div style={{ background: '#ffffff', border: '2px solid #ffca20', borderRadius: 20, padding: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ background: '#fef3c7', color: '#92400e', fontWeight: 900, fontSize: 12, padding: '4px 10px', borderRadius: 99 }}>
                    {activeRide.status.toUpperCase()} • {activeRide.ride_code}
                  </span>
                  <strong style={{ fontSize: 18 }}>₹{activeRide.final_fare}</strong>
                </div>
                <div style={{ fontSize: 13, color: '#374151', marginBottom: 10 }}>
                  <strong>{activeRide.pickup_name}</strong> → <strong>{activeRide.drop_name}</strong> ({activeRide.distance_km} km)
                </div>
                <div style={{ background: '#111827', color: '#fff', borderRadius: 14, padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12 }}>
                    {activeRide.status === 'started' ? 'Smart Drop PIN:' : 'Pickup OTP (Share with Captain):'}
                  </span>
                  <strong style={{ background: '#ffca20', color: '#111827', padding: '4px 12px', borderRadius: 8, fontSize: 18, letterSpacing: 2 }}>
                    {activeRide.status === 'started' && activeRide.drop_otp ? activeRide.drop_otp : activeRide.otp}
                  </strong>
                </div>
                {activeRide.captains && (
                  <div style={{ marginTop: 10, fontSize: 13, background: '#f8fafc', padding: 10, borderRadius: 12 }}>
                    <strong>{activeRide.captains.profiles?.full_name}</strong> ({activeRide.captains.captain_code}) • {activeRide.captains.vehicle_number}{' '}
                    <a href={`tel:${activeRide.captains.profiles?.phone || ''}`} style={{ color: '#16a34a', fontWeight: 800, marginLeft: 6 }}>
                      <Phone size={13} style={{ verticalAlign: 'middle' }} /> Call
                    </a>
                  </div>
                )}
                {activeRide.status !== 'started' && (
                  <button
                    onClick={handleCancelRide}
                    style={{ marginTop: 12, width: '100%', padding: 11, borderRadius: 12, border: 'none', background: '#fee2e2', color: '#dc2626', fontWeight: 800, cursor: 'pointer' }}
                  >
                    Cancel Ride
                  </button>
                )}
              </div>
            ) : (
              <div>
                <div className="location-field">
                  <MapPin size={19} color="#111827" />
                  <input
                    className="location-input"
                    value={pickupQuery}
                    onChange={(e) => {
                      setPickupQuery(e.target.value);
                      searchPlaces(e.target.value, setPickupSuggestions);
                    }}
                    placeholder="Enter Pickup Location"
                  />
                  <button
                    type="button"
                    onClick={detectGps}
                    title="Detect Current GPS"
                    style={{ background: '#f1f5f9', border: 'none', borderRadius: 8, padding: 6, cursor: 'pointer' }}
                  >
                    <Crosshair size={16} color="#16a34a" />
                  </button>
                </div>
                {pickupSuggestions.length > 0 && (
                  <div className="suggestions-box">
                    {pickupSuggestions.map((s, idx) => (
                      <div
                        key={idx}
                        className="suggestion-row"
                        onClick={() => {
                          setPickupQuery(s.name);
                          setPickupCoords({ lat: s.lat, lng: s.lng });
                          setPickupSuggestions([]);
                        }}
                      >
                        <strong>{s.name}</strong> <span style={{ color: '#6b7280' }}>{s.area}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="location-field">
                  <Target size={19} color="#111827" />
                  <input
                    className="location-input"
                    value={dropQuery}
                    onChange={(e) => {
                      setDropQuery(e.target.value);
                      setDropCoords(null);
                      searchPlaces(e.target.value, setDropSuggestions);
                    }}
                    placeholder="Enter Drop Location"
                  />
                </div>
                {dropSuggestions.length > 0 && (
                  <div className="suggestions-box">
                    {dropSuggestions.map((s, idx) => (
                      <div
                        key={idx}
                        className="suggestion-row"
                        onClick={() => {
                          setDropQuery(s.name);
                          setDropCoords({ lat: s.lat, lng: s.lng });
                          setDropSuggestions([]);
                        }}
                      >
                        <strong>{s.name}</strong> <span style={{ color: '#6b7280' }}>{s.area}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Vehicle Quick Picker (Shown cleanly before clicking Book Ride!) */}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                  {SERVICES_META.map((v) => {
                    const fare = estimateFare(v.key);
                    const selected = vehicleCat === v.key;
                    return (
                      <button
                        key={v.key}
                        type="button"
                        onClick={() => setVehicleCat(v.key)}
                        style={{
                          padding: '8px 12px',
                          borderRadius: 12,
                          border: selected ? '2px solid #111827' : '1px solid #e2e8f0',
                          background: selected ? '#fef9c3' : '#ffffff',
                          fontWeight: 800,
                          fontSize: 12,
                          cursor: 'pointer',
                        }}
                      >
                        {v.title} {fare > 0 ? `• ₹${fare}` : ''}
                      </button>
                    );
                  })}
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value)}
                    style={{ padding: '8px 10px', borderRadius: 12, border: '1px solid #e2e8f0', fontWeight: 700, fontSize: 12, background: '#fff' }}
                  >
                    <option value="cash">Cash</option>
                    <option value="upi">UPI QR</option>
                    <option value="wallet">Wallet</option>
                  </select>
                </div>

                {statusMsg && (
                  <p style={{ fontSize: 13, fontWeight: 700, color: '#dc2626', marginBottom: 8 }}>{statusMsg}</p>
                )}

                <button type="button" className="btn-yellow-block" onClick={handleBookRideClick}>
                  {dropCoords
                    ? `Book Ride (${distanceKm} km • ₹${estimateFare(vehicleCat)})`
                    : 'Book Ride'}
                </button>
              </div>
            )}
          </div>

          <div className="hero-curved-art">
            <img src="./images/hero_trio.jpg" alt="GoTurant Bike, Auto & Cab Fleet" />
          </div>
        </div>
      </section>

      {/* Our Services Section (Rapido Screenshot 2 Style) */}
      <OurServicesSection
        onSelectVehicle={(key) => {
          setVehicleCat(key);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        estimateFare={estimateFare}
        freeCaptains={freeCaptains}
      />

      {/* What We Offer Storytelling Section */}
      <WhatWeOfferSection />

      {/* Earn with GoTurant Blue Section */}
      <EarnCaptainSection captainDownloadUrl={captainApkOrStore} />

      {/* Download Now Section */}
      <DownloadNowSection passengerUrl={passengerApkOrStore} captainUrl={captainApkOrStore} />

      {/* Black Footer */}
      <BlackFooter
        passengerPlayUrl={passengerApkOrStore}
        passengerAppStoreUrl={passengerAppleOrWeb}
        captainPlayUrl={captainApkOrStore}
        contactInfo={contactInfo}
        onOpenLegal={(topic) => setLegalTopic(topic)}
        onScrollBook={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />

      {/* OTP Login Modal (Triggered cleanly when user clicks Book Ride or Login) */}
      {authModalOpen && (
        <div className="modal-backdrop" onClick={() => setAuthModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontSize: 20, fontWeight: 900 }}>Verify Mobile to Continue</h3>
              <button
                onClick={() => setAuthModalOpen(false)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: 99, padding: 6, cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>
            {statusMsg && <p style={{ fontSize: 12, color: '#dc2626', fontWeight: 700, marginBottom: 8 }}>{statusMsg}</p>}
            {!otpSent ? (
              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>10-Digit Mobile Number (+91)</label>
                <input
                  className="input-std"
                  maxLength={10}
                  placeholder="9876543210"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                />
                <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginTop: 10 }}>
                  Referral Code (Optional)
                </label>
                <input
                  className="input-std"
                  placeholder="e.g. GT4512"
                  value={refInput}
                  onChange={(e) => setRefInput(e.target.value.toUpperCase())}
                />
                <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                  <button
                    type="button"
                    onClick={() => handleSendOtp('whatsapp')}
                    style={{ flex: 1, padding: 13, borderRadius: 12, border: 'none', background: '#16a34a', color: '#fff', fontWeight: 800, cursor: 'pointer' }}
                  >
                    WhatsApp OTP
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSendOtp('sms')}
                    className="btn-yellow-block"
                    style={{ flex: 1, padding: 13, fontSize: 14 }}
                  >
                    SMS OTP
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleVerifyOtp}>
                <label style={{ fontSize: 12, fontWeight: 700 }}>Full Name (For new riders)</label>
                <input
                  className="input-std"
                  placeholder="Enter your name"
                  value={fullNameInput}
                  onChange={(e) => setFullNameInput(e.target.value)}
                />
                <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginTop: 10 }}>
                  6-Digit OTP
                </label>
                <input
                  className="input-std"
                  maxLength={6}
                  placeholder="123456"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                />
                <button type="submit" className="btn-yellow-block" style={{ marginTop: 14, padding: 13 }}>
                  Verify &amp; Continue
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <LegalModal topicKey={legalTopic} contactInfo={contactInfo} onClose={() => setLegalTopic(null)} />
    </div>
  );
}
