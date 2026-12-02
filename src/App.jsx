import React, { useCallback, useEffect, useState } from 'react';
import {
  Bike,
  Car,
  CheckCircle2,
  Download,
  ExternalLink,
  Gift,
  LogOut,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { createWebSupabase, getWebSupabaseConfig } from './supabaseClient';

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

const VEHICLES = [
  { key: 'e_rickshaw', name: 'E-Rickshaw', desc: 'Budget Shared & Private' },
  { key: 'auto', name: 'Auto Rickshaw', desc: 'Doorstep Local Pickup' },
  { key: 'bike', name: 'Bike / E-Scooter', desc: 'Beat Traffic Fast' },
  { key: 'cab', name: 'Mini Cab', desc: 'AC Family Ride' },
];

export default function App() {
  const [supabase, setSupabase] = useState(() => createWebSupabase());
  const [cfgUrl, setCfgUrl] = useState(() => getWebSupabaseConfig().url);
  const [cfgKey, setCfgKey] = useState(() => getWebSupabaseConfig().key);

  const [section, setSection] = useState('book'); // book | download | privacy | terms
  const [settings, setSettings] = useState({});
  const [pricing, setPricing] = useState([]);
  const [localPlaces, setLocalPlaces] = useState([]);
  const [freeCaptains, setFreeCaptains] = useState([]);

  // Passenger session in browser
  const [phoneInput, setPhoneInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [pendingPhone, setPendingPhone] = useState('');
  const [profile, setProfile] = useState(null);
  const [fullNameInput, setFullNameInput] = useState('');
  const [refInput, setRefInput] = useState(() => {
    const p = new URLSearchParams(window.location.search);
    return (p.get('ref') || localStorage.getItem('goturant_ref') || '').toUpperCase();
  });

  // Web Booking State
  const [pickup, setPickup] = useState({ name: 'Detecting GPS location...', lat: 26.465, lng: 79.515 });
  const [dropQuery, setDropQuery] = useState('');
  const [placeResults, setPlaceResults] = useState([]);
  const [drop, setDrop] = useState(null);
  const [vehicleCat, setVehicleCat] = useState('e_rickshaw');
  const [payMethod, setPayMethod] = useState('cash');
  const [activeRide, setActiveRide] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');

  const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  const isAndroid = /Android/i.test(navigator.userAgent);

  useEffect(() => {
    if (refInput) localStorage.setItem('goturant_ref', refInput);
  }, [refInput]);

  // Smart Open Installed App Attempt (goturant://book) with fallback redirect info
  const openInstalledApp = () => {
    const playUrl = settings.passenger_play_store_url || settings.passenger_apk_url;
    const appleUrl = settings.passenger_app_store_url;
    const storeFallback = isIOS ? appleUrl : playUrl;
    const now = Date.now();
    window.location.href = `goturant://book${refInput ? `?ref=${refInput}` : ''}`;
    setTimeout(() => {
      if (Date.now() - now < 2200 && storeFallback) {
        window.open(storeFallback, '_blank', 'noopener');
      } else if (Date.now() - now < 2200) {
        setSection('download');
      }
    }, 1400);
  };

  const detectGps = useCallback(() => {
    if (!navigator.geolocation) {
      setPickup((prev) => ({ ...prev, name: 'Current City Center (Set pickup below)' }));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPickup({
          name: `My Live GPS (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      () => {
        setPickup((prev) => ({ ...prev, name: 'GPS Permission Denied (Enter pickup)' }));
      },
      { enableHighAccuracy: true, timeout: 7000 }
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
      supabase.from('captains').select('id, vehicle_category').eq('kyc_status', 'approved').eq('duty_status', 'free'),
    ]);
    if (setRes.data) setSettings(setRes.data);
    if (priceRes.data) setPricing(priceRes.data);
    if (placeRes.data) setLocalPlaces(placeRes.data);
    if (capRes.data) setFreeCaptains(capRes.data);

    const savedPhone = localStorage.getItem('goturant_web_phone');
    if (savedPhone && !profile) {
      const { data: prof } = await supabase.from('profiles').select('*').eq('phone', savedPhone).maybeSingle();
      if (prof) setProfile(prof);
    }
  }, [supabase, profile]);

  const refreshActiveRide = useCallback(async () => {
    if (!supabase || !profile) return;
    const { data } = await supabase
      .from('rides')
      .select('*, captains:captain_id(captain_code, vehicle_number, vehicle_model, profiles:profile_id(full_name, phone))')
      .eq('passenger_id', profile.id)
      .inFilter('status', ['searching', 'accepted', 'arriving', 'started'])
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
    const timer = setInterval(refreshActiveRide, 4000);
    return () => clearInterval(timer);
  }, [supabase, profile, refreshActiveRide]);

  const searchPlaces = async (q) => {
    setDropQuery(q);
    const clean = q.trim().toLowerCase();
    if (clean.length < 2) {
      setPlaceResults([]);
      return;
    }
    const matches = localPlaces
      .filter((lp) => lp.name.toLowerCase().includes(clean) || lp.area.toLowerCase().includes(clean))
      .map((lp) => ({ name: lp.name, area: `${lp.area}, ${lp.city}`, lat: lp.lat, lng: lp.lng }));

    if (matches.length < 4) {
      try {
        const res = await fetch(
          `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&lat=${pickup.lat}&lon=${pickup.lng}&zoom=14&limit=6`
        );
        const data = await res.json();
        for (const f of data.features || []) {
          const [lng, lat] = f.geometry?.coordinates || [];
          const nm = f.properties?.name || f.properties?.street || q;
          const area = [f.properties?.suburb, f.properties?.city || f.properties?.village, f.properties?.state]
            .filter(Boolean)
            .join(', ');
          if (lat && lng) matches.push({ name: nm, area, lat, lng });
        }
      } catch (_) {}
    }
    setPlaceResults(matches.slice(0, 8));
  };

  const handleSendOtp = async (channel) => {
    if (!supabase) return setStatusMsg('Connect Supabase backend first.');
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
      setStatusMsg(`6-digit OTP sent via ${channel.toUpperCase()}!`);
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
    setStatusMsg('Logged in to GoTurant Web Booking!');
  };

  const distanceKm = drop ? haversineKm(pickup, drop) : 0;

  const estimateFare = (catKey) => {
    if (!drop) return 0;
    const rule = pricing.find((p) => p.vehicle_category === catKey);
    if (!rule) return 0;
    const raw = (rule.base_fare + distanceKm * rule.per_km_rate) * (rule.surge_multiplier || 1) + (rule.platform_fee || 0);
    return Math.max(10, Math.round(raw));
  };

  const handleBookWebRide = async () => {
    if (!supabase || !profile) return setStatusMsg('Please login with OTP first.');
    if (!drop) return setStatusMsg('Select your Drop location first.');
    const freeCount = freeCaptains.filter((c) => c.vehicle_category === vehicleCat).length;
    if (freeCount === 0) return setStatusMsg('No free Captain nearby for selected vehicle right now.');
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
      pickup_name: pickup.name,
      pickup_lat: pickup.lat,
      pickup_lng: pickup.lng,
      drop_name: drop.name,
      drop_lat: drop.lat,
      drop_lng: drop.lng,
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
      setStatusMsg('Ride Requested! Waiting for nearby GoTurant Captain...');
      refreshActiveRide();
    }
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

  const androidDownloadUrl = settings.passenger_play_store_url || settings.passenger_apk_url || '#download';
  const iosDownloadUrl = settings.passenger_app_store_url || '#book';

  return (
    <div>
      {/* Smart App Detection Top Bar */}
      <div className="app-banner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ background: '#ffc107', color: '#18181b', fontWeight: 900, padding: '4px 10px', borderRadius: 8 }}>
            GoTurant
          </span>
          <span style={{ fontSize: 13 }}>
            {isIOS
              ? 'Get GoTurant on iPhone App Store or book live below'
              : isAndroid
              ? 'Already installed? Tap Open App — or Download APK / Play Store'
              : 'Fast E-Rickshaw, Auto, Bike & Cab Rides across India'}
          </span>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={openInstalledApp}>
            <Smartphone size={14} /> Open App
          </button>
          <button className="btn btn-outline" onClick={() => setSection('download')}>
            <Download size={14} /> Download App
          </button>
          <button className="btn btn-dark" onClick={() => setSection('book')}>Book Online</button>
        </div>
      </div>

      {/* Hero */}
      <section className="hero">
        <div className="container grid-2" style={{ alignItems: 'center' }}>
          <div>
            <span className="badge badge-yellow" style={{ marginBottom: 10 }}>GOTURANT • OFFICIAL WEB BOOKING</span>
            <h1 style={{ fontSize: 36, fontWeight: 900, lineHeight: 1.15, marginBottom: 12 }}>
              GoTurant — E-Rickshaw, Auto, Bike &amp; Cab in Minutes.
            </h1>
            <p style={{ color: '#d4d4d8', marginBottom: 18 }}>
              Zero hidden fees. Book your ride right here on the website OR open cleanly inside the GoTurant Android / iOS app.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <a className="btn btn-primary" href={androidDownloadUrl} target="_blank" rel="noreferrer">
                <Download size={15} /> {settings.passenger_play_store_url ? 'Google Play Store' : 'Download Android APK'}
              </a>
              <a className="btn btn-outline" href={iosDownloadUrl} target={settings.passenger_app_store_url ? '_blank' : undefined} rel="noreferrer">
                <ExternalLink size={15} /> {settings.passenger_app_store_url ? 'Apple App Store' : 'iPhone: Use Web Booking'}
              </a>
            </div>
          </div>

          {/* Interactive Live Web Booking Widget */}
          <div className="card">
            {!supabase ? (
              <div>
                <h3 style={{ fontWeight: 900, marginBottom: 8 }}>Connect Backend (Admin Setup)</h3>
                <p style={{ fontSize: 12, color: '#6b7280', marginBottom: 8 }}>
                  Paste your Supabase URL &amp; Anon Key once (or set <code>VITE_SUPABASE_URL</code> in GitHub Secrets).
                </p>
                <input className="input" placeholder="Supabase URL" value={cfgUrl} onChange={(e) => setCfgUrl(e.target.value)} />
                <input className="input" placeholder="Supabase Anon Key" value={cfgKey} onChange={(e) => setCfgKey(e.target.value)} />
                <button
                  className="btn btn-primary"
                  style={{ width: '100%', marginTop: 10 }}
                  onClick={() => {
                    localStorage.setItem('goturant_web_sb_url', cfgUrl.trim());
                    localStorage.setItem('goturant_web_sb_key', cfgKey.trim());
                    setSupabase(createWebSupabase());
                  }}
                >
                  Connect Web Booking
                </button>
              </div>
            ) : !profile ? (
              <div>
                <h3 style={{ fontWeight: 900, marginBottom: 6 }}>Quick OTP Login to Book Online</h3>
                {statusMsg && <p style={{ fontSize: 12, color: '#dc2626', fontWeight: 700, marginBottom: 8 }}>{statusMsg}</p>}
                {!otpSent ? (
                  <>
                    <label style={{ fontSize: 12, fontWeight: 700 }}>Mobile Number (+91)</label>
                    <input className="input" maxLength={10} placeholder="10-digit mobile number" value={phoneInput} onChange={(e) => setPhoneInput(e.target.value)} />
                    <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginTop: 8 }}>Referral Code (Optional)</label>
                    <input className="input" placeholder="e.g. GT4512" value={refInput} onChange={(e) => setRefInput(e.target.value.toUpperCase())} />
                    <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                      <button className="btn btn-green" style={{ flex: 1 }} onClick={() => handleSendOtp('whatsapp')}>WhatsApp OTP</button>
                      <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => handleSendOtp('sms')}>SMS OTP</button>
                    </div>
                  </>
                ) : (
                  <form onSubmit={handleVerifyOtp}>
                    <label style={{ fontSize: 12, fontWeight: 700 }}>Full Name (For new users)</label>
                    <input className="input" placeholder="Your Name" value={fullNameInput} onChange={(e) => setFullNameInput(e.target.value)} />
                    <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginTop: 8 }}>Enter 6-Digit OTP</label>
                    <input className="input" maxLength={6} placeholder="123456" value={otpInput} onChange={(e) => setOtpInput(e.target.value)} />
                    <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 12 }}>Verify &amp; Book Ride</button>
                  </form>
                )}
              </div>
            ) : activeRide ? (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-yellow">{activeRide.status.toUpperCase()} • {activeRide.ride_code}</span>
                  <button className="btn btn-outline" onClick={handleWebLogout}><LogOut size={14} /></button>
                </div>
                <p style={{ fontSize: 13, marginTop: 8 }}>
                  <strong>{activeRide.pickup_name}</strong> → <strong>{activeRide.drop_name}</strong> ({activeRide.distance_km} km)
                </p>
                <div style={{ background: '#18181b', color: '#fff', borderRadius: 12, padding: 12, marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12 }}>
                    {activeRide.status === 'started' ? 'Smart Drop PIN (If asked early):' : 'Pickup OTP (Give Captain):'}
                  </span>
                  <strong style={{ background: '#ffc107', color: '#18181b', padding: '4px 12px', borderRadius: 8, fontSize: 18 }}>
                    {activeRide.status === 'started' && activeRide.drop_otp ? activeRide.drop_otp : activeRide.otp}
                  </strong>
                </div>
                {activeRide.captains && (
                  <div style={{ marginTop: 10, fontSize: 13, background: '#f8fafc', padding: 10, borderRadius: 10 }}>
                    Captain: <strong>{activeRide.captains.profiles?.full_name}</strong> ({activeRide.captains.captain_code}) • {activeRide.captains.vehicle_number}{' '}
                    <a href={`tel:${activeRide.captains.profiles?.phone || ''}`}><Phone size={13} /> Call</a>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
                  <strong style={{ fontSize: 18 }}>Fare: ₹{activeRide.final_fare}</strong>
                  {activeRide.status !== 'started' && (
                    <button className="btn btn-red" onClick={handleCancelRide}>Cancel Ride</button>
                  )}
                </div>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <strong>Hi, {profile.full_name || profile.phone}</strong>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <span className="badge badge-green"><Wallet size={11} /> ₹{profile.wallet_balance || 0}</span>
                    <button className="btn btn-outline" onClick={handleWebLogout}><LogOut size={13} /></button>
                  </div>
                </div>
                {statusMsg && <p style={{ fontSize: 12, color: '#2563eb', fontWeight: 700, marginBottom: 6 }}>{statusMsg}</p>}
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, background: '#f8fafc', padding: 8, borderRadius: 10 }}>
                  <Navigation size={14} color="#16a34a" />
                  <span style={{ flex: 1 }}>{pickup.name}</span>
                  <button className="btn btn-outline" style={{ padding: '4px 8px', fontSize: 11 }} onClick={detectGps}>GPS</button>
                </div>
                <input
                  className="input"
                  placeholder="Where do you want to go? Search village / landmark..."
                  value={dropQuery}
                  onChange={(e) => searchPlaces(e.target.value)}
                />
                {placeResults.length > 0 && (
                  <div style={{ border: '1px solid #e5e7eb', borderRadius: 10, maxHeight: 150, overflowY: 'auto', marginTop: 4 }}>
                    {placeResults.map((p, idx) => (
                      <div
                        key={idx}
                        onClick={() => {
                          setDrop(p);
                          setDropQuery(p.name);
                          setPlaceResults([]);
                        }}
                        style={{ padding: '8px 10px', cursor: 'pointer', borderBottom: '1px solid #f3f4f6', fontSize: 12 }}
                      >
                        <strong>{p.name}</strong> <span style={{ color: '#6b7280' }}>{p.area}</span>
                      </div>
                    ))}
                  </div>
                )}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 10 }}>
                  {VEHICLES.map((v) => {
                    const count = freeCaptains.filter((c) => c.vehicle_category === v.key).length;
                    const fare = estimateFare(v.key);
                    return (
                      <button
                        key={v.key}
                        type="button"
                        onClick={() => setVehicleCat(v.key)}
                        className={`btn ${vehicleCat === v.key ? 'btn-primary' : 'btn-outline'}`}
                        style={{ flexDirection: 'column', alignItems: 'flex-start', padding: 8 }}
                      >
                        <span>{v.name} {fare > 0 ? `• ₹${fare}` : ''}</span>
                        <small style={{ fontWeight: 500, fontSize: 10 }}>{count} free nearby</small>
                      </button>
                    );
                  })}
                </div>
                <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                  <select className="input" style={{ marginTop: 0, width: 120 }} value={payMethod} onChange={(e) => setPayMethod(e.target.value)}>
                    <option value="cash">Cash</option>
                    <option value="upi">UPI QR</option>
                    <option value="wallet">Wallet</option>
                  </select>
                  <button className="btn btn-dark" style={{ flex: 1 }} onClick={handleBookWebRide}>
                    Book {VEHICLES.find((x) => x.key === vehicleCat)?.name} {drop ? `(${distanceKm} km)` : ''}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Content Navigation */}
      <div className="container" style={{ padding: '28px 16px' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
          <button className={`btn ${section === 'book' ? 'btn-dark' : 'btn-outline'}`} onClick={() => setSection('book')}>Services</button>
          <button className={`btn ${section === 'download' ? 'btn-dark' : 'btn-outline'}`} onClick={() => setSection('download')}>Download Apps</button>
          <button className={`btn ${section === 'privacy' ? 'btn-dark' : 'btn-outline'}`} onClick={() => setSection('privacy')}>Privacy Policy</button>
          <button className={`btn ${section === 'terms' ? 'btn-dark' : 'btn-outline'}`} onClick={() => setSection('terms')}>Terms &amp; Refunds</button>
        </div>

        {section === 'book' && (
          <div className="grid-4">
            <div className="card">
              <Car color="#f59e0b" />
              <h4 style={{ marginTop: 8 }}>E-Rickshaw, Auto, Bike &amp; Cab</h4>
              <p style={{ fontSize: 13, color: '#6b7280' }}>Book shared e-rickshaws or private autos, bikes &amp; cabs at fair fixed fares.</p>
            </div>
            <div className="card">
              <ShieldCheck color="#16a34a" />
              <h4 style={{ marginTop: 8 }}>Pickup OTP + Smart Drop PIN</h4>
              <p style={{ fontSize: 13, color: '#6b7280' }}>Every GoTurant ride starts with OTP verification and includes 1-tap SOS support.</p>
            </div>
            <div className="card">
              <Gift color="#2563eb" />
              <h4 style={{ marginTop: 8 }}>Refer Friends &amp; Earn Wallet</h4>
              <p style={{ fontSize: 13, color: '#6b7280' }}>Share your GoTurant referral code and earn instant wallet rewards on completed rides.</p>
            </div>
            <div className="card">
              <Bike color="#18181b" />
              <h4 style={{ marginTop: 8 }}>Drive &amp; Earn as Captain</h4>
              <p style={{ fontSize: 13, color: '#6b7280' }}>Attach Bike, Low-Speed E-Scooter, E-Rickshaw, Auto or Cab with fast KYC approval.</p>
            </div>
          </div>
        )}

        {section === 'download' && (
          <div className="grid-2">
            <div className="card">
              <h3>GoTurant Passenger App</h3>
              <p style={{ fontSize: 13, color: '#6b7280', margin: '8px 0 14px' }}>
                For Android phones &amp; iOS — Instant auto-open via <code>https://goturant.com</code> once installed.
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {settings.passenger_play_store_url && (
                  <a className="btn btn-primary" href={settings.passenger_play_store_url} target="_blank" rel="noreferrer">
                    Google Play Store
                  </a>
                )}
                {settings.passenger_apk_url && (
                  <a className="btn btn-dark" href={settings.passenger_apk_url} target="_blank" rel="noreferrer">
                    Direct Android APK (v{settings.passenger_latest_version || '2.0.0'})
                  </a>
                )}
                {settings.passenger_app_store_url && (
                  <a className="btn btn-outline" href={settings.passenger_app_store_url} target="_blank" rel="noreferrer">
                    Apple App Store
                  </a>
                )}
              </div>
            </div>
            <div className="card">
              <h3>GoTurant Captain Partner App</h3>
              <p style={{ fontSize: 13, color: '#6b7280', margin: '8px 0 14px' }}>
                For Drivers &amp; Vehicle Owners — Live ride alerts, 1-year history, bank/UPI payouts &amp; daily 0% pass.
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {settings.captain_play_store_url && (
                  <a className="btn btn-primary" href={settings.captain_play_store_url} target="_blank" rel="noreferrer">
                    Captain Play Store
                  </a>
                )}
                {settings.captain_apk_url && (
                  <a className="btn btn-dark" href={settings.captain_apk_url} target="_blank" rel="noreferrer">
                    Download Captain APK
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        {section === 'privacy' && (
          <div className="card">
            <h3>Privacy Policy — GoTurant</h3>
            <p style={{ fontSize: 13, marginTop: 8 }}>
              GoTurant collects mobile number, name, emergency SOS contact, and real-time GPS location solely to match passengers with nearby verified Captains, compute accurate ride distance, ensure trip safety, and process wallet/UPI transactions securely. Captain KYC documents (Aadhaar, Driving License, Vehicle RC, Bank details) are strictly used for identity verification and driver payouts. We never sell personal user data to third parties. Contact Support inside the GoTurant app for account deletion or data inquiries.
            </p>
          </div>
        )}

        {section === 'terms' && (
          <div className="card">
            <h3>Terms of Service &amp; Refund Policy — GoTurant</h3>
            <p style={{ fontSize: 13, marginTop: 8 }}>
              Rides booked on GoTurant are fulfilled by independent verified Captains. Fares are transparently calculated from base fare, distance traveled (including GPS-verified over-KM adjustments), and applicable promo discounts. Cancelled rides before Captain pickup carry zero online charge; approved duplicate/failed UPI top-up claims are refunded back to the original payment source within 5-7 business days after UTR verification.
            </p>
          </div>
        )}
      </div>

      <footer style={{ background: '#18181b', color: '#9ca3af', padding: '24px 16px', textAlign: 'center', fontSize: 12 }}>
        © {new Date().getFullYear()} GoTurant Mobility • <MapPin size={12} style={{ verticalAlign: 'middle' }} /> goturant.com
      </footer>
    </div>
  );
}
