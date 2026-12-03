import React from 'react';
import { X } from 'lucide-react';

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
    title: 'Customer Terms & Refund Policy',
    body: 'Rides booked on GoTurant are fulfilled by verified Captains. Fares include base fare, distance fare (including GPS-verified over-KM adjustments), and applicable promo discounts. Cancelled rides before pickup carry zero online charge; approved duplicate/failed UPI top-up claims are refunded back to the original source within 5–7 business days after UTR verification.',
  },
  captain_terms: {
    title: 'Captain Partner Terms',
    body: 'GoTurant Captains operate with valid Aadhaar, Vehicle Number Plate & RC (Low-Speed ≤250W Electric Scooters exempt under CMVR rules with valid Chassis/Invoice verification). Cash fares count toward Total Earnings while platform commission adjusts from the Captain Wallet (₹100 minimum maintenance balance). Company-collected online fares credit net earnings directly to Captain Wallet for Bank/UPI withdrawal.',
  },
  contact: {
    title: 'Contact GoTurant Support',
    body: 'Need help with a ride, Captain KYC onboarding, or wallet UTR verification? Reach out directly via Help & Support inside the GoTurant Passenger or GoTurant Captain app, or visit https://goturant.dpdns.org.',
  },
};

export function LegalModal({ topicKey, onClose }) {
  if (!topicKey || !CONTENT[topicKey]) return null;
  const item = CONTENT[topicKey];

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
        <button className="btn-yellow-block" style={{ marginTop: 18, padding: '12px' }} onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
