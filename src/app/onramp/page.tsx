// src/app/onramp/page.tsx
'use client';

import { useState } from 'react';
import WertWidget from '@wert-io/widget-initializer';

const WERT_ENV = process.env.NEXT_PUBLIC_WERT_ENV ?? 'sandbox';
const PARTNER_ID = process.env.NEXT_PUBLIC_WERT_PARTNER_ID!;

const WERT_ORIGIN =
  WERT_ENV === 'production'
    ? 'https://widget.wert.io'
    : 'https://sandbox.wert.io';

export default function OnrampPage() {
  const [walletAddress, setWalletAddress] = useState('');
  const [amount, setAmount] = useState('100');
  const [isLoading, setIsLoading] = useState(false);

  const handleBuyWithCard = async () => {
    if (!walletAddress) {
      alert('Please enter your Hemi wallet address.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/wert/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          walletAddress,
          currencyAmount: Number(amount) || 100,
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        console.error('Failed to create Wert session:', text);
        alert('Failed to start fiat onramp. Please try again.');
        return;
      }

      const { sessionId } = (await res.json()) as { sessionId: string };

      const wertWidget = new WertWidget({
        partner_id: PARTNER_ID,
        session_id: sessionId,
        origin: WERT_ORIGIN,
        payment_method: 'card',
        payment_method_restriction: true,
        redirect_url:
          typeof window !== 'undefined' ? window.location.origin : undefined,
      });

      wertWidget.open();
    } catch (err) {
      console.error(err);
      alert('Unexpected error initialising Wert widget.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="hemi-page">
      <div className="hemi-page-inner">
        {/* Top bar */}
        <header className="hemi-nav">
          <div className="hemi-nav-left">
            <div className="hemi-logo-orb" />
            <span className="hemi-wordmark">Hemi</span>
          </div>
          <div className="hemi-nav-right">
            <span className="hemi-chip hemi-chip-beta">Fiat Onramp · PoC</span>
          </div>
        </header>

        {/* Main content */}
        <section className="hemi-hero">
          <div className="hemi-hero-copy">
            <p className="hemi-eyebrow">Powered by Bitcoin & Ethereum</p>
            <h1 className="hemi-hero-title">
              Tunnel to Hemi
              <br />
              <span className="hemi-hero-highlight">with your card</span>
            </h1>
            <p className="hemi-hero-body">
              Use Wert to move funds from your bank card directly onto the Hemi
              Network. Your wallet address and amount are prefilled here &mdash;
              the rest happens in the Wert widget.
            </p>

            <ul className="hemi-bullets">
              <li>Pay with debit or credit card</li>
              <li>Funds settle directly to your Hemi wallet</li>
              <li>No need to leave this app</li>
            </ul>
          </div>

          <div className="hemi-card">
            <header className="hemi-card-header">
              <div>
                <h2 className="hemi-card-title">Start a fiat tunnel</h2>
                <p className="hemi-card-subtitle">
                  Enter your Hemi address and a starting amount in USD.
                </p>
              </div>
              <span className="hemi-chip">Wert widget</span>
            </header>

            <div className="hemi-card-body">
              <label className="hemi-label" htmlFor="wallet">
                Hemi wallet address
              </label>
              <input
                id="wallet"
                type="text"
                placeholder="0x…"
                value={walletAddress}
                onChange={(e) => setWalletAddress(e.target.value)}
                className="hemi-input"
              />

              <label className="hemi-label" htmlFor="amount">
                Prefilled purchase amount (USD)
              </label>
              <input
                id="amount"
                type="number"
                min={1}
                step={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="hemi-input"
              />

              <button
                type="button"
                onClick={handleBuyWithCard}
                disabled={isLoading}
                className="hemi-button-primary"
              >
                {isLoading ? 'Opening Wert…' : 'Buy with card'}
              </button>

              <p className="hemi-footnote">
                Payments and compliance are handled by Wert. Additional KYC
                checks may apply based on your country and purchase size.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}