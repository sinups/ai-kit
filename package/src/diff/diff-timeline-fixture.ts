import type { DiffEdit } from './DiffTimeline/DiffTimeline';

export const DIFF_TIMELINE_EDITS: DiffEdit[] = [
  {
    at: 8,
    file: 'src/billing/invoice.ts',
    added: 24,
    removed: 0,
    diff: [
      '+export function applyDiscount(total: number, discount?: Discount) {',
      '+  if (!discount) return total;',
    ],
  },
  {
    at: 21,
    file: 'src/billing/types.ts',
    added: 12,
    removed: 2,
    diff: [
      '-export type Invoice = { items: LineItem[] };',
      '+export type Discount = { type: "percent" | "fixed"; value: number };',
    ],
  },
  {
    at: 37,
    file: 'src/billing/invoice.ts',
    added: 18,
    removed: 6,
    diff: [
      '-  const tax = subtotal * invoice.taxRate;',
      '+  const discounted = applyDiscount(subtotal, invoice.discount);',
    ],
  },
  {
    at: 49,
    file: 'src/ui/InvoiceSummary.tsx',
    added: 31,
    removed: 0,
    diff: [
      '+export function InvoiceSummary({ totals }: { totals: InvoiceTotals }) {',
      '+  return <Stack gap="xs">',
    ],
  },
  {
    at: 72,
    file: 'src/billing/legacy/fetch-totals.ts',
    added: 0,
    removed: 38,
    diff: [
      '-export async function fetchTotals(id: string) {',
      '-  const response = await fetch(`/api/invoices/${id}/totals`);',
    ],
  },
  {
    at: 88,
    file: 'src/ui/InvoiceSummary.tsx',
    added: 9,
    removed: 4,
    diff: [
      '-      <Text>{totals.total}</Text>',
      '+      <Text fw={500}>{formatMoney(totals.total)}</Text>',
    ],
  },
  {
    at: 104,
    file: 'src/billing/money.ts',
    added: 14,
    removed: 3,
    diff: [
      '+export const formatMoney = (value: number) =>',
      '+  new Intl.NumberFormat(undefined, { style: "currency", currency: "EUR" }).format(value);',
    ],
  },
  {
    at: 121,
    file: 'src/billing/invoice.ts',
    added: 6,
    removed: 9,
    diff: ['-  return roundMoney(subtotal + tax);', '+  return roundMoney(discounted + tax);'],
  },
  {
    at: 133,
    file: 'public/invoice-logo.png',
    added: 0,
    removed: 0,
    binary: true,
  },
  {
    at: 148,
    file: 'src/billing/invoice.test.ts',
    added: 42,
    removed: 0,
    diff: [
      '+it("takes a percent discount before tax", () => {',
      '+  expect(calculateTotals(invoice).total).toBe(97.2);',
    ],
  },
  {
    at: 166,
    file: 'src/ui/InvoiceSummary.tsx',
    added: 7,
    removed: 11,
    diff: ['-      <Divider my="sm" />', '+      <Divider />'],
  },
  {
    at: 181,
    file: 'src/billing/types.ts',
    added: 4,
    removed: 1,
    diff: ['+  discount?: Discount;'],
  },
  {
    at: 197,
    file: 'src/billing/invoice.test.ts',
    added: 28,
    removed: 2,
    diff: [
      '+it("never goes below zero with a fixed discount", () => {',
      '+  expect(calculateTotals(free).total).toBe(0);',
    ],
  },
  {
    at: 214,
    file: 'src/billing/money.ts',
    added: 3,
    removed: 5,
    diff: [
      '-  Math.round(value * 100) / 100;',
      '+  Math.round((value + Number.EPSILON) * 100) / 100;',
    ],
  },
];
