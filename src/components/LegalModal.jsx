import React from 'react';
import { Mail, MapPin, Phone, X } from 'lucide-react';

const DEFAULT_CONTACT = {
  email: 'support@goturant.dpdns.org',
  phone: '+919236780472',
  address: 'Faridapur, Kasolar, Kanpur Dehat, 209715, Uttar Pradesh',
};

const CONTENT = {
  about: {
    title: 'About GoTurant Mobility',
    body: 'GoTurant connects daily commuters with verified Bike, Low-Speed E-Scooter, E-Rickshaw, Auto Rickshaw & Mini Cab Captains across Indian cities, towns and nearby villages at transparent fixed fares with zero hidden charges.',
  },
  safety: {
    title: 'GoTurant Safety Shield',
    body: 'Every ride on GoTurant uses mandatory 4-digit Pickup OTP before starting, Smart Drop PIN verification, 24×7 live GPS tracking, WhatsApp trip location sharing with your Emergency Contact, and 1-tap SOS alert directly to Office Admin & 112.',
  },
  privacy: {
    title: 'Privacy Policy — GoTurant',
    body: 'GoTurant collects mobile number, name, emergency SOS contact, and real-time GPS location solely to match passengers with nearby verified Captains, calculate accurate ride distance, ensure trip safety, and process wallet/UPI transactions securely. Captain KYC documents (Aadhaar, Driving License, Vehicle RC, Bank details) are strictly used for identity verification and driver payouts. We never sell personal user data to third parties.',
  },
  customer_terms: {
    title: 'Customer Terms & Conditions',
    body: 'Rides booked on GoTurant are fulfilled by verified Captains. Fares include base fare, distance fare (including GPS-verified over-KM adjustments), and applicable promo discounts in INR. Riders must verify the 4-digit Pickup OTP before starting any trip.',
  },
  refund: {
    title: 'Refund & Cancellation Policy — GoTurant',
    body: 'Riders can cancel a ride before Captain arrival/pickup with zero online cancellation charge. For online UPI / wallet rides or duplicate/failed transactions, verified refund claims are processed back to the original payment source within 5–7 business days. Contact GoTurant Support with your Ride ID or payment reference for fast resolution.',
  },
  captain_terms: {
    title: 'Captain Partner Terms',
    body: 'GoTurant Captains operate with valid Aadhaar, Vehicle Number Plate & RC (Low-Speed ≤250W Electric Scooters exempt under CMVR rules with valid Chassis/Invoice verification). Cash fares count toward Total Earnings while platform commission adjusts from the Captain Wallet (₹100 minimum maintenance balance). Company-collected online fares credit net earnings directly to Captain Wallet for Bank/UPI withdrawal.',
  },
  contact: {
    title: 'Contact GoTurant Support',
    body: 'Need help with a ride, booking refund, Captain KYC onboarding, or payment support? Reach our support desk directly using the official contact details below:',
  },
};

export function LegalModal({ topicKey, contactInfo, onClose }) {
  if (!topicKey || !CONTENT[topicKey]) return null;
  const item = CONTENT[topicKey];
  const info = {
    email: (contactInfo?.email || DEFAULT_CONTACT.email).trim(),
    phone: (contactInfo?.phone || DEFAULT_CONTACT.phone).trim(),
    address: (contactInfo?.address || DEFAULT_CONTACT.address).trim(),
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ fontSize: 19, fontWeight: 900 }}>{item.title}</h3>
          <button
            onClick={onClose}
            style={{ background: '#f1f5f9', border: 'none', borderRadius: 99, padding: 6, cursor: 'pointer' }}
          >
            <X size={18} />
          </button>
        </div>
        <p style={{ fontSize: 14, color: '#374151', lineHeight: 1.65 }}>{item.body}</p>

        {(topicKey === 'contact' || topicKey === 'refund' || topicKey === 'privacy' || topicKey === 'customer_terms') && (
          <div style={{ marginTop: 14, padding: 12, borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
            <a href={`tel:${info.phone}`} style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#111827', fontWeight: 700, textDecoration: 'none' }}>
              <Phone size={15} /> {info.phone}
            </a>
            <a href={`mailto:${info.email}`} style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#111827', fontWeight: 700, textDecoration: 'none' }}>
              <Mail size={15} /> {info.email}
            </a>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, color: '#374151', fontWeight: 600 }}>
              <MapPin size={15} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{info.address}</span>
            </div>
          </div>
        )}

        <button className="btn-yellow-block" style={{ marginTop: 18, padding: '12px' }} onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
