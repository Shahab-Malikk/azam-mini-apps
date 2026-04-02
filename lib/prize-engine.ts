import { simpleHash } from './utils';

// Mulberry32 seeded RNG — deterministic, auditable
export function seededRNG(seed: number): () => number {
  let s = seed;
  return function () {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeSeed(phoneNumber: string): number {
  return (Date.now() ^ simpleHash(phoneNumber)) >>> 0;
}

export type Prize = {
  label: string;
  type: 'cash' | 'points' | 'none';
  value: number;
  weight: number;
};

export function pickWeightedPrize(prizes: Prize[], rng: () => number): Prize {
  const total = prizes.reduce((s, p) => s + p.weight, 0);
  let r = rng() * total;
  for (const prize of prizes) {
    r -= prize.weight;
    if (r <= 0) return prize;
  }
  return prizes[prizes.length - 1];
}

// ── Spin & Win prizes ─────────────────────────────────────────────────────────
export const SPIN_PRIZES: Prize[] = [
  { label: 'TZS 500',    type: 'cash',   value: 500,   weight: 8  },
  { label: 'TZS 1,000',  type: 'cash',   value: 1000,  weight: 6  },
  { label: 'TZS 2,000',  type: 'cash',   value: 2000,  weight: 3  },
  { label: 'TZS 5,000',  type: 'cash',   value: 5000,  weight: 1  },
  { label: '50 Points',  type: 'points', value: 50,    weight: 20 },
  { label: '100 Points', type: 'points', value: 100,   weight: 15 },
  { label: '200 Points', type: 'points', value: 200,   weight: 10 },
  { label: '500 Points', type: 'points', value: 500,   weight: 5  },
  { label: 'Try Again',  type: 'none',   value: 0,     weight: 22 },
  { label: 'TZS 500',    type: 'cash',   value: 500,   weight: 10 },
];
export const SPIN_ENTRY_FEE = 500;

// ── Scratch Card prizes ───────────────────────────────────────────────────────
export const SCRATCH_PRIZES: Prize[] = [
  { label: 'TZS 1,000',  type: 'cash',   value: 1000,  weight: 8  },
  { label: 'TZS 500',    type: 'cash',   value: 500,   weight: 15 },
  { label: '200 Points', type: 'points', value: 200,   weight: 22 },
  { label: '100 Points', type: 'points', value: 100,   weight: 30 },
  { label: 'Better Luck Next Time', type: 'none', value: 0, weight: 25 },
];
export const SCRATCH_ENTRY_FEE = 300;

// ── Lucky Draw prizes ─────────────────────────────────────────────────────────
export const LUCKY_DRAW_PRIZES: Prize[] = [
  { label: 'TZS 50,000', type: 'cash',   value: 50_000, weight: 1  },
  { label: 'TZS 10,000', type: 'cash',   value: 10_000, weight: 3  },
  { label: 'TZS 5,000',  type: 'cash',   value: 5_000,  weight: 6  },
  { label: 'TZS 2,000',  type: 'cash',   value: 2_000,  weight: 10 },
  { label: '500 Points', type: 'points', value: 500,    weight: 15 },
  { label: 'No Prize',   type: 'none',   value: 0,      weight: 65 },
];
export const TICKET_PRICE = 1_000;
export const MAX_TICKETS = 5;

export function generateTicketNumber(phoneNumber: string, purchaseTime: number, index: number): string {
  const date = new Date(purchaseTime);
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const hash = simpleHash(phoneNumber + purchaseTime + index);
  const num = String(hash % 100000).padStart(5, '0');
  return `AP-${dateStr}-${num}`;
}
