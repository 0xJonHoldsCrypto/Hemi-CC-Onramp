// src/app/api/wert/session/route.ts
import { NextRequest, NextResponse } from 'next/server';

const API_KEY = process.env.WERT_API_KEY!;
const WERT_ENV = process.env.WERT_ENV ?? 'sandbox';

const WERT_BASE_URL =
  WERT_ENV === 'production'
    ? 'https://partner.wert.io'
    : 'https://partner-sandbox.wert.io';

export async function POST(req: NextRequest) {
  try {
    const { walletAddress, currencyAmount, assetType } = await req.json();

    if (!walletAddress) {
      return NextResponse.json(
        { error: 'walletAddress is required' },
        { status: 400 },
      );
    }

    // Map UI assetType → Wert commodity code
    // TODO: replace 'ETH' / 'USDC' with Wert's actual Hemi commodity IDs if different
    let commodity: string;
    switch (assetType) {
      case 'USDC':
        commodity = 'USDC';
        break;
      case 'ETH':
      default:
        commodity = 'ETH';
        break;
    }

    const network = 'hemi'; // Wert’s network ID for Hemi

    const body = {
      flow_type: 'simple_full_restrict',
      wallet_address: walletAddress,
      currency: 'USD',
      commodity,
      network,
      currency_amount: currencyAmount ?? 100,
    };

    const res = await fetch(`${WERT_BASE_URL}/api/external/hpp/create-session`, {
      method: 'POST',
      headers: {
        'X-Api-Key': API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error('Wert session creation error:', errorText);
      return NextResponse.json(
        { error: 'Failed to create Wert session' },
        { status: 500 },
      );
    }

    const data = (await res.json()) as {
      sessionId: string;
      requestId: string;
    };

    return NextResponse.json({ sessionId: data.sessionId });
  } catch (err) {
    console.error('Unexpected error in /api/wert/session:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}