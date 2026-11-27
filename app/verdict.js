export const VERDICTS = {
  'all-time-low': { label: 'Verified low', short: 'Low', rank: 4, tone: 'low' },
  'strong-deal': { label: 'Strong deal', short: 'Strong', rank: 3, tone: 'strong' },
  'routine-sale': { label: 'Routine sale', short: 'Routine', rank: 2, tone: 'routine' },
  'inflated-skip': { label: 'Inflated · skip', short: 'Skip', rank: 1, tone: 'skip' },
};

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function money(value) {
  return usd.format(value).replace(/\.00$/, '');
}

export function discountPct(deal) {
  return Math.round(((deal.was - deal.price) / deal.was) * 100);
}

export function savings(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

export function honestReference(deal) {
  return Math.min(deal.was, deal.typicalStreet || deal.was);
}

export function honestDiscount(deal) {
  const reference = honestReference(deal);
  return Math.max(0, Math.round(((reference - deal.price) / reference) * 100));
}

export function scoreParts(deal) {
  const tier = { 'all-time-low': 30, 'strong-deal': 20, 'routine-sale': 8, 'inflated-skip': 0 }[deal.verdict];
  const depth = Math.min(60, Math.round(honestDiscount(deal) * 0.75));
  return { depth, tier, edge: Math.max(0, deal.dealScore - depth - tier) };
}

export function checkedLabel(iso) {
  const date = new Date(iso);
  const time = date.toISOString().slice(11, 16);
  return `Nov ${date.getUTCDate()}, ${time} UTC`;
}

export function verdictOf(deal) {
  return VERDICTS[deal.verdict];
}
