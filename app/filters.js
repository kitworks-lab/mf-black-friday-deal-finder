import { VERDICTS, discountPct } from './verdict.js';

export const DEFAULTS = { q: '', category: '', store: '', verdict: '', minDiscount: 0, sort: 'picks', shortlist: '' };
const SORTS = {
  picks: (a, b) => b.dealScore - a.dealScore || a.price - b.price,
  score: (a, b) => b.dealScore - a.dealScore || a.price - b.price,
  discount: (a, b) => discountPct(b) - discountPct(a),
  price: (a, b) => a.price - b.price,
  saved: (a, b) => b.was - b.price - (a.was - a.price),
  checked: (a, b) => b.checked.localeCompare(a.checked),
};

export function readFilters(query) {
  const params = new URLSearchParams(query);
  const state = { ...DEFAULTS };
  for (const key of Object.keys(DEFAULTS)) if (params.has(key)) state[key] = params.get(key);
  state.minDiscount = Number(state.minDiscount) || 0;
  if (!SORTS[state.sort]) state.sort = 'picks';
  if (state.verdict && !VERDICTS[state.verdict] && state.verdict !== 'flagged') state.verdict = '';
  return state;
}

export function filtersToQuery(state) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(state)) if (value && value !== DEFAULTS[key]) params.set(key, value);
  const query = params.toString();
  return query ? `?${query}` : '';
}

export function applyFilters(deals, state, shortlist) {
  const terms = state.q.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = deals
    .filter((deal) => {
      const haystack = `${deal.title} ${deal.brand} ${deal.store} ${deal.category}`.toLowerCase();
      return terms.every((term) => haystack.includes(term))
        && (!state.category || deal.category === state.category)
        && (!state.store || deal.store === state.store)
        && (!state.verdict || deal.verdict === state.verdict || (state.verdict === 'flagged' && VERDICTS[deal.verdict].rank < 3))
        && discountPct(deal) >= state.minDiscount
        && (!state.shortlist || shortlist.has(deal.id));
    })
    .sort(SORTS[state.sort]);
  return state.sort === 'picks' ? diverse(shown) : shown;
}

function diverse(sorted) {
  const seen = {};
  const picked = [];
  const left = [...sorted];
  const weight = (deal) => deal.dealScore + (deal.verdict === 'all-time-low' ? 8 : 0) - 40 * (seen[deal.category] || 0) - 3 * (seen[deal.store] || 0) - (seen[deal.compareGroup] ? 40 : 0);
  while (left.length) {
    let best = 0;
    for (let index = 1; index < left.length; index++) if (weight(left[index]) > weight(left[best])) best = index;
    const [deal] = left.splice(best, 1);
    for (const key of [deal.category, deal.store, deal.compareGroup]) if (key) seen[key] = (seen[key] || 0) + 1;
    picked.push(deal);
  }
  return picked;
}

export function activeFilters(state) {
  const chips = [];
  if (state.q) chips.push(['q', `“${state.q}”`]);
  if (state.category) chips.push(['category', state.category]);
  if (state.store) chips.push(['store', state.store]);
  if (state.verdict) chips.push(['verdict', VERDICTS[state.verdict]?.label || 'Flagged']);
  if (state.minDiscount) chips.push(['minDiscount', `${state.minDiscount}%+ off`]);
  if (state.shortlist) chips.push(['shortlist', 'Shortlist']);
  return chips;
}

export function facetValues(deals, key) {
  return [...new Set(deals.map((deal) => deal[key]))].sort();
}

const STORAGE_KEY = 'cutline-shortlist';

export function loadShortlist() {
  try {
    return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'));
  } catch {
    return new Set();
  }
}

export function toggleShortlist(shortlist, id) {
  if (shortlist.has(id)) shortlist.delete(id);
  else shortlist.add(id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...shortlist]));
  } catch {}
  return shortlist.has(id);
}
