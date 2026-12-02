import React from 'react';
import { MapPin, ShieldCheck, Zap } from 'lucide-react';

export function WhatWeOfferSection() {
  return (
    <section className="section-wrap" style={{ background: '#ffffff', paddingTop: 12 }}>
      <div className="container">
        <h2 className="sec-heading">What we offer</h2>
        <div className="yellow-bar" />

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: 24,
            alignItems: 'stretch',
          }}
        >
          {/* Card 1: Quick Pickup */}
          <div
            style={{
              background: '#f8fafc',
              borderRadius: 24,
              padding: 24,
              border: '1px solid #eef2f7',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <h3 style={{ fontSize: 22, fontWeight: 900, marginBottom: 8 }}>Quick Pickup</h3>
              <p style={{ fontSize: 15, color: '#4b5563', marginBottom: 20 }}>
                Pickups within minutes that help you save time on every ride. A verified GoTurant Captain is always nearby when you need to get moving.
              </p>
            </div>
            <div
              style={{
                background: 'linear-gradient(135deg, #fef3c7 0%, #fffbeb 100%)',
                borderRadius: 18,
                padding: 20,
                display: 'flex',
                alignItems: 'center',
                gap: 14,
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 16,
                  background: '#ffca20',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Zap size={28} color="#111111" />
              </div>
              <div>
                <div style={{ fontWeight: 900, fontSize: 16 }}>3-Min Avg Arrival</div>
                <div style={{ fontSize: 13, color: '#4b5563' }}>Pickup OTP + Smart Drop PIN safety</div>
              </div>
            </div>
          </div>

          {/* Card 2: Best Fares Interactive Phone Frame (Rapido Screenshot 4 Style) */}
          <div
            style={{
              background: '#f8fafc',
              borderRadius: 24,
              padding: 24,
              border: '1px solid #eef2f7',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <h3 style={{ fontSize: 22, fontWeight: 900, marginBottom: 8 }}>Best Fares</h3>
              <p style={{ fontSize: 15, color: '#4b5563', marginBottom: 18 }}>
                Affordable prices designed for everyday rides. Travel more across city streets &amp; villages without surge shocks.
              </p>
            </div>

            <div
              style={{
                background: '#111827',
                borderRadius: 26,
                padding: 10,
                maxWidth: 250,
                margin: '0 auto',
                width: '100%',
                boxShadow: '0 14px 32px rgba(15, 23, 42, 0.18)',
              }}
            >
              <div style={{ background: '#ffffff', borderRadius: 18, padding: 14, textAlign: 'center' }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#6b7280' }}>FIXED TRANSPARENT FARE</div>
                <div style={{ fontSize: 30, fontWeight: 900, color: '#111827', margin: '4px 0' }}>₹35</div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginBottom: 10 }}>
                  <span style={{ background: '#dcfce7', color: '#166534', fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 99 }}>
                    E-Rickshaw
                  </span>
                  <span style={{ background: '#fef3c7', color: '#92400e', fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 99 }}>
                    Zero Surge
                  </span>
                </div>
                <div style={{ background: '#ffca20', color: '#111111', fontWeight: 900, fontSize: 12, padding: '8px 10px', borderRadius: 10 }}>
                  Book GoTurant Ride
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Never Too Far */}
          <div
            style={{
              background: '#f8fafc',
              borderRadius: 24,
              padding: 24,
              border: '1px solid #eef2f7',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <h3 style={{ fontSize: 22, fontWeight: 900, marginBottom: 8 }}>Never Too Far</h3>
              <p style={{ fontSize: 15, color: '#4b5563', marginBottom: 20 }}>
                Serving busy markets, colonies, bus stands, railway stations &amp; nearby villages. Wherever you go, find a GoTurant ride close by.
              </p>
            </div>
            <div style={{ display: 'grid', gap: 10 }}>
              <div style={{ background: '#ffffff', borderRadius: 14, padding: 12, display: 'flex', alignItems: 'center', gap: 10, border: '1px solid #e5e7eb' }}>
                <MapPin size={20} color="#16a34a" />
                <span style={{ fontSize: 13, fontWeight: 700 }}>Towns, Highways &amp; Local Villages</span>
              </div>
              <div style={{ background: '#ffffff', borderRadius: 14, padding: 12, display: 'flex', alignItems: 'center', gap: 10, border: '1px solid #e5e7eb' }}>
                <ShieldCheck size={20} color="#1b4388" />
                <span style={{ fontSize: 13, fontWeight: 700 }}>24×7 Live GPS + Emergency SOS</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
