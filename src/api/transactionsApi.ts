// src/api/transactionsApi.ts
// Mock API for a wallet-style transactions feed.
// - GET /transactions?page=<n>
// - PATCH /transactions/:id/bookmark
//
// No external deps. Deterministic data via a tiny seeded PRNG for test stability.

import { Currency, PagedResponse, Transaction } from '../types';

/** ===== Config ===== */
const TOTAL_TRANSACTIONS = 200;
const PAGE_SIZE = 20;

type LatencyRange = { minMs: number; maxMs: number };
let fetchLatency: LatencyRange = { minMs: 250, maxMs: 650 };
let mutateLatency: LatencyRange = { minMs: 200, maxMs: 500 };
let toggleFailureRate = 0.2; // 20% failures for PATCH
let rngSeed = 0xc0ffee; // default seed for deterministic data

/** ===== Tiny deterministic PRNG (Mulberry32) ===== */
function mulberry32(seed: number) {
  let t = seed >>> 0;
  return function rand() {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
let rand = mulberry32(rngSeed);

/** ===== In-memory dataset ===== */
let DB: Transaction[] = seedTransactions();

// Debug logging
console.log('Mock API initialized with', DB.length, 'transactions');
console.log('PAGE_SIZE:', PAGE_SIZE);
console.log('TOTAL_TRANSACTIONS:', TOTAL_TRANSACTIONS);

/** ===== Public API ===== */
export async function fetchTransactions(page: number): Promise<PagedResponse> {
  console.log('fetchTransactions called with page:', page);
  console.log('DB length:', DB.length);

  if (page < 1) page = 1;
  await waitRandom(fetchLatency);

  const start = (page - 1) * PAGE_SIZE;
  const end = start + PAGE_SIZE;
  console.log('Slice indices:', start, 'to', end);

  const data = DB.slice(start, end);
  console.log('Sliced data length:', data.length);

  const nextPage = end < DB.length ? page + 1 : null;
  console.log('Next page:', nextPage);

  // Return a deep copy to avoid external mutation of DB items
  return { data: data.map(cloneTx), nextPage };
}

/**
 * Optimistic-friendly toggle with ~20% failure rate.
 * On success, returns the updated transaction.
 * On failure, throws an Error (so caller can rollback & toast).
 */
export async function toggleBookmark(id: string): Promise<Transaction> {
  await waitRandom(mutateLatency);

  // Random failure simulation
  if (rand() < toggleFailureRate) {
    throw new Error('Failed to update bookmark. Please try again.');
  }

  const idx = DB.findIndex(t => t.id === id);
  if (idx === -1) {
    throw new Error('Transaction not found');
  }

  DB[idx] = { ...DB[idx], bookmarked: !DB[idx].bookmarked };
  return cloneTx(DB[idx]);
}

/** ===== Utilities for tests & configuration ===== */

/** Reset and reseed the in-memory DB (useful for tests). */
export function resetDatabase(opts?: { seed?: number; total?: number }) {
  if (typeof opts?.seed === 'number') {
    rngSeed = opts.seed;
    rand = mulberry32(rngSeed);
  }
  const total =
    typeof opts?.total === 'number' ? opts.total : TOTAL_TRANSACTIONS;
  DB = seedTransactions(total);
}

/** Adjust failure rate for PATCH (0.0 → 1.0). */
export function setToggleFailureRate(rate: number) {
  toggleFailureRate = clamp(rate, 0, 1);
}

/** Adjust latency ranges (ms). */
export function setLatency(options: {
  fetch?: LatencyRange;
  mutate?: LatencyRange;
}) {
  if (options.fetch) fetchLatency = options.fetch;
  if (options.mutate) mutateLatency = options.mutate;
}

/** Override page size (call before any fetch). Primarily for testing. */
export function setPageSize(size: number) {
  (globalThis as any).__TX_PAGE_SIZE__ = size; // for visibility in tests if needed
  // NOTE: Changing page size mid-run will shift pagination math only for future calls.
  // Keep it stable during an app session; mainly intended for tests.
}

/** For quick assertions in tests (read-only copy). */
export function getAllTransactions(): Transaction[] {
  return DB.map(cloneTx);
}

/** ===== Internal helpers ===== */

function cloneTx(t: Transaction): Transaction {
  return { ...t };
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function waitRandom({ minMs, maxMs }: LatencyRange) {
  const ms = Math.floor(minMs + rand() * (maxMs - minMs));
  return new Promise<void>(resolve => setTimeout(resolve, ms));
}

function pick<T>(arr: T[]) {
  return arr[Math.floor(rand() * arr.length)];
}

function jitterAmount(base: number, spread: number) {
  // ± spread% jitter
  const f = 1 + (rand() * 2 - 1) * spread;
  return Number((base * f).toFixed(2));
}

function seedTransactions(total: number = TOTAL_TRANSACTIONS): Transaction[] {
  const merchants = [
    'Starbucks',
    'Amazon',
    'Netflix',
    'Spotify',
    'McDonald’s',
    'Uber',
    'Apple',
    'Walmart',
    'Adidas',
    'Zara',
    'Carrefour',
    'IKEA',
    'Lebanon Grocer',
    'Manoushe Street',
    'Fuel Station',
    'Taxi',
    'Pharmacy',
    'Cinema',
    'Electro Store',
  ];
  const notes = [
    'Coffee run',
    'Monthly subscription',
    'Gift',
    'Groceries',
    'Late-night snack',
    'Business expense',
    'Refund',
    'Promotion',
    'Delivery tip',
    'Family dinner',
    'Weekly shopping',
  ];
  const currencies: Currency[] = ['USD', 'EUR', 'GBP', 'LBP'];

  const now = Date.now();
  const out: Transaction[] = [];

  for (let i = 0; i < total; i++) {
    const id = `tx_${String(i + 1).padStart(4, '0')}`;
    const merchant = pick(merchants);
    const currency = pick(currencies);

    // Random debit/credit around typical values; credits less frequent
    const isCredit = rand() < 0.18; // ~18% credits
    const base = isCredit ? 200 : 30 + rand() * 120; // credits bigger, debits smaller
    const amount = (isCredit ? +1 : -1) * jitterAmount(base, 0.35);

    // Spread timestamps over ~120 days, newest first
    const daysAgo = Math.floor(rand() * 120);
    const secondsOffset = Math.floor(rand() * 86400);
    const ts = now - (daysAgo * 86400 + secondsOffset) * 1000;

    const note = rand() < 0.5 ? pick(notes) : undefined;

    out.push({
      id,
      amount,
      currency,
      merchant,
      note,
      ts,
      bookmarked: rand() < 0.12, // ~12% start bookmarked
    });
  }

  // Newest first
  out.sort((a, b) => b.ts - a.ts);
  return out;
}

/** ===== Default export (optional style) ===== */
const transactionsApi = {
  fetchTransactions,
  toggleBookmark,
  resetDatabase,
  setToggleFailureRate,
  setLatency,
  setPageSize,
  getAllTransactions,
};
export default transactionsApi;
