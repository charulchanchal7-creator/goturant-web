import React from 'react';
import { ArrowRight, Facebook, Instagram, Linkedin, Play, Smartphone, Twitter } from 'lucide-react';

export const SERVICES_META = [
  {
    key: 'e_rickshaw',
    title: 'E-Rickshaw',
    subtitle: 'Affordable shared & local rides',
    img: './images/service_erickshaw.svg',
  },
  {
    key: 'auto',
    title: 'Auto',
    subtitle: 'Everyday autos, made easy',
    img: './images/service_auto.svg',
  },
  {
    key: 'bike',
    title: 'Bike-Taxi',
    subtitle: 'Beat traffic, ride quicker',
    img: './images/service_bike.svg',
  },
  {
    key: 'cab',
    title: 'Cab',
    subtitle: 'Comfort for every journey',
    img: './images/service_cab.svg',
  },
];

export function OurServicesSection({ onSelectVehicle, estimateFare, freeCaptains }) {
  return (
    <section className="section-wrap" id="services-section">
      <div className="container">
        <h2 className="sec-heading">Our Services</h2>
        <div className="yellow-bar" />

        <div className="services-grid">
          {SERVICES_META.map((s) => {
            const fare = estimateFare(s.key);
            const free = freeCaptains.filter((c) => c.vehicle_category === s.key).length;
            return (
              <div
                key={s.key}
                className="service-card"
                onClick={() => onSelectVehicle(s.key)}
                role="button"
                tabIndex={0}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 21, fontWeight: 900, color: '#1f2937' }}>{s.title}</div>
                  <div style={{ fontSize: 14, color: '#4b5563', marginTop: 4 }}>{s.subtitle}</div>
                  <div style={{ marginTop: 8, fontSize: 12, fontWeight: 800, color: '#16a34a' }}>
                    {fare > 0 ? `Est. ₹${fare} • ` : ''}
                    {free > 0 ? `${free} Captains free nearby` : 'Tap to book'}
                  </div>
                </div>
                <img src={s.img} alt={s.title} className="service-thumb" />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function EarnCaptainSection({ captainDownloadUrl }) {
  return (
    <section className="captain-navy-section" id="captain-section">
      <div className="container">
        <div className="captain-photo-box">
          <img src="./images/earn_captains.jpg" alt="GoTurant Captains" />
        </div>
        <h2 style={{ fontSize: 34, fontWeight: 900, lineHeight: 1.15 }}>Earn with GoTurant</h2>
        <div className="yellow-bar" style={{ marginBottom: 16 }} />
        <p style={{ fontSize: 17, color: '#e2e8f0', maxWidth: 640, lineHeight: 1.6, marginBottom: 24 }}>
          Become a GoTurant Captain. Drive Bike, Low-Speed E-Scooter, E-Rickshaw, Auto or Cab when you want, work on your own schedule, and earn daily!
        </p>
        <a
          href={captainDownloadUrl}
          target="_blank"
          rel="noreferrer"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            background: '#ffca20',
            color: '#111111',
            fontWeight: 900,
            fontSize: 17,
            padding: '13px 26px',
            borderRadius: 999,
            textDecoration: 'none',
          }}
        >
          Start Earning <ArrowRight size={20} />
        </a>
      </div>
    </section>
  );
}

export function DownloadNowSection({ passengerUrl, captainUrl }) {
  return (
    <section className="download-section" id="download-section">
      <div className="container">
        <h2 className="sec-heading">Download Now</h2>
        <div className="yellow-bar" style={{ margin: '8px auto 26px' }} />

        <div className="download-grid">
          <a href={passengerUrl} target="_blank" rel="noreferrer" className="download-pill-card">
            <span className="brand-oval" style={{ fontSize: 19, flexShrink: 0 }}>
              GoTurant
            </span>
            <div>
              <div style={{ fontWeight: 900, fontSize: 17 }}>Bike-Taxi, E-Rickshaw,</div>
              <div style={{ fontWeight: 700, fontSize: 15, color: '#4b5563' }}>Auto &amp; Cabs</div>
            </div>
          </a>

          <a href={captainUrl} target="_blank" rel="noreferrer" className="download-pill-card">
            <span className="brand-oval-sub" style={{ flexShrink: 0 }}>
              <span style={{ fontWeight: 900, fontSize: 18 }}>GoTurant</span>
              <span style={{ fontWeight: 800, fontSize: 10, marginTop: 2 }}>Captain</span>
            </span>
            <div>
              <div style={{ fontWeight: 900, fontSize: 17 }}>Drive &amp; Earn</div>
              <div style={{ fontWeight: 700, fontSize: 14, color: '#4b5563' }}>Daily Payouts • Low Comm.</div>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
}

export function BlackFooter({ passengerPlayUrl, passengerAppStoreUrl, captainPlayUrl, contactInfo, onOpenLegal, onScrollBook }) {
  const email = (contactInfo?.email || 'support@goturant.dpdns.org').trim();
  const phone = (contactInfo?.phone || '+919236780472').trim();
  const address = (contactInfo?.address || 'Faridapur, Kasolar, Kanpur Dehat, 209715, Uttar Pradesh').trim();

  return (
    <footer className="black-footer">
      <div className="container">
        <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 10 }}>Customer app</div>
        <div>
          <a href={passengerPlayUrl} target="_blank" rel="noreferrer" className="store-badge-btn">
            <Play size={22} fill="#ffffff" color="#ffffff" />
            <div>
              <div style={{ fontSize: 10, color: '#d1d5db' }}>GET IT ON</div>
              <div style={{ fontSize: 15, fontWeight: 800 }}>Google Play</div>
            </div>
          </a>
          <a href={passengerAppStoreUrl} target="_blank" rel="noreferrer" className="store-badge-btn">
            <Smartphone size={22} color="#ffffff" />
            <div>
              <div style={{ fontSize: 10, color: '#d1d5db' }}>Download on the</div>
              <div style={{ fontSize: 15, fontWeight: 800 }}>App Store</div>
            </div>
          </a>
        </div>

        <div style={{ fontWeight: 800, fontSize: 16, margin: '22px 0 10px' }}>Captain app</div>
        <div>
          <a href={captainPlayUrl} target="_blank" rel="noreferrer" className="store-badge-btn">
            <Play size={22} fill="#ffffff" color="#ffffff" />
            <div>
              <div style={{ fontSize: 10, color: '#d1d5db' }}>GET IT ON</div>
              <div style={{ fontSize: 15, fontWeight: 800 }}>Google Play</div>
            </div>
          </a>
        </div>

        <div className="footer-links-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <button className="footer-link-btn" onClick={onScrollBook}>Home</button>
            <button className="footer-link-btn" onClick={() => onOpenLegal('about')}>About Us</button>
            <button className="footer-link-btn" onClick={() => onOpenLegal('safety')}>Safety Shield</button>
            <button className="footer-link-btn" onClick={() => onOpenLegal('contact')}>Contact Us</button>
            <button className="footer-link-btn" onClick={() => onOpenLegal('privacy')}>Privacy Policy</button>
            <button className="footer-link-btn" onClick={() => onOpenLegal('refund')}>Refund &amp; Cancellation Policy</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <button className="footer-link-btn" onClick={() => onOpenLegal('customer_terms')}>
              Customer Terms - Bike &amp; E-Rickshaw
            </button>
            <button className="footer-link-btn" onClick={() => onOpenLegal('customer_terms')}>
              Customer Terms - Cabs &amp; Auto
            </button>
            <button className="footer-link-btn" onClick={() => onOpenLegal('captain_terms')}>
              Captain Terms - Low-Speed EV &amp; Bike
            </button>
            <button className="footer-link-btn" onClick={() => onOpenLegal('captain_terms')}>
              Captain Terms - Auto, E-Rickshaw &amp; Cab
            </button>
          </div>
        </div>

        <div
          id="contact"
          style={{
            background: '#18181b',
            border: '1px solid #27272a',
            borderRadius: 14,
            padding: '14px 16px',
            marginBottom: 22,
            textAlign: 'left',
            fontSize: 13,
            color: '#e5e7eb',
            lineHeight: 1.7,
          }}
        >
          <div style={{ fontWeight: 800, color: '#facc15', marginBottom: 4 }}>Contact &amp; Registered Office</div>
          <div>
            <strong>Support Email:</strong>{' '}
            <a href={`mailto:${email}`} style={{ color: '#93c5fd', textDecoration: 'none' }}>{email}</a>
          </div>
          <div>
            <strong>Support Phone:</strong>{' '}
            <a href={`tel:${phone}`} style={{ color: '#93c5fd', textDecoration: 'none' }}>{phone}</a>
          </div>
          <div>
            <strong>Office Address:</strong> {address}
          </div>
        </div>

        <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 12 }}>Follow Us</div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 22, color: '#ffffff', marginBottom: 22 }}>
          <Facebook size={20} />
          <Twitter size={20} />
          <Linkedin size={20} />
          <Instagram size={20} />
        </div>
        <div style={{ color: '#9ca3af', fontSize: 12 }}>
          © {new Date().getFullYear()} GoTurant Mobility • goturant.dpdns.org
        </div>
      </div>
    </footer>
  );
}
