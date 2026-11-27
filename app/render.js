import { VERDICTS, checkedLabel, discountPct, honestDiscount, money, verdictOf } from './verdict.js';
import { activeFilters, facetValues } from './filters.js';

export const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

const ICONS = {
  Audio: '<path d="M4 13v-1a8 8 0 0 1 16 0v1M4 13h3v6H4zM17 13h3v6h-3z"/>',
  Gaming: '<path d="M7 9h10a4 4 0 0 1 3.8 5.3l-.8 2.4a2 2 0 0 1-3.4.6L14 15h-4l-2.6 2.3a2 2 0 0 1-3.4-.6l-.8-2.4A4 4 0 0 1 7 9zM8 11v3M6.5 12.5h3M16 12h.01M18 13.5h.01"/>',
  'TVs & Displays': '<path d="M3 5h18v12H3zM8 21h8M12 17v4"/>',
  'Laptops & Tech': '<path d="M5 6h14v10H5zM3 19h18"/>',
  'Smart Home': '<path d="M3 11 12 4l9 7M5 10v10h14V10M9 20v-6h6v6"/>',
  'Kitchen & Home': '<path d="M6 3v8M9 3v8M6 7h3M7.5 11v10M16 3c2 2 2 6 0 8v10"/>',
  'Toys & Gear': '<path d="M4 8h16v12H4zM8 8V5h3v3M13 8V5h3v3"/>',
};

export function icon(category) {
  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[category] || ICONS['Toys & Gear']}</svg>`;
}

export function badge(deal) {
  const verdict = verdictOf(deal);
  return `<span class="badge ${verdict.tone}">${verdict.label}</span>`;
}

export function priceBlock(deal) {
  return `<p class="price"><b class="${deal.verdict === 'all-time-low' ? 'v-low' : deal.verdict === 'strong-deal' ? 'v-good' : 'v-muted'}">${money(deal.price)}</b><s>${money(deal.was)}</s><span class="pct">−${discountPct(deal)}%</span></p>`;
}

export function summary(deals, meta) {
  const stores = new Set(deals.map((deal) => deal.store)).size;
  const flagged = deals.filter((deal) => VERDICTS[deal.verdict].rank < 3).length;
  const lows = deals.filter((deal) => deal.verdict === 'all-time-low').length;
  const groups = new Set(deals.map((deal) => deal.compareGroup).filter(Boolean)).size;
  return `<section class="kpis" aria-label="Verification summary">
    <p><b>${deals.length}</b> verified deals · ${stores} stores</p><p><b class="v-low">${lows}</b> all-time lows</p><p><a href="#/?verdict=flagged"><b class="v-muted">${flagged}</b> flagged routine / skip</a></p><p><b>${groups}</b> cross-store matches</p><p><b>Nov 27</b> checked ${meta.checkedFrom.slice(11, 16)}–${meta.checkedTo.slice(11, 16)} UTC</p>
  </section>`;
}

function select(name, label, values, current, format = (value) => value) {
  return `<label><span>${label}</span><select name="${name}"><option value="">All</option>${values.map((value) => `<option value="${esc(value)}"${value === current ? ' selected' : ''}>${esc(format(value))}</option>`).join('')}</select></label>`;
}

export function toolbar(deals, state, count) {
  const discountOptions = [0, 20, 30, 40, 50, 70];
  const chips = activeFilters(state);
  return `<form class="toolbar" role="search">
    <label class="search"><span>Search</span><input name="q" type="search" value="${esc(state.q)}" placeholder="Product, brand or store" autocomplete="off"></label>
    ${select('category', 'Category', facetValues(deals, 'category'), state.category)}
    ${select('store', 'Store', facetValues(deals, 'store'), state.store)}
    <label><span>Discount</span><select name="minDiscount">${discountOptions.map((value) => `<option value="${value}"${value === state.minDiscount ? ' selected' : ''}>${value ? `${value}%+ off` : 'Any'}</option>`).join('')}</select></label>
    ${select('verdict', 'Verdict', [...Object.keys(VERDICTS), 'flagged'], state.verdict, (value) => VERDICTS[value]?.label || 'Flagged: routine + skip')}
    <label><span>Sort</span><select name="sort">${Object.entries({ picks: 'Top picks (diverse)', score: 'Deal score', discount: 'Biggest % off', saved: 'Biggest $ saved', price: 'Lowest price', checked: 'Newest check' }).map(([value, label]) => `<option value="${value}"${value === state.sort ? ' selected' : ''}>${label}</option>`).join('')}</select></label>
  </form>
  <div class="activebar"><p><b>${count}</b> of ${deals.length} deals${chips.length ? ' match' : ''}</p>${chips.map(([key, label]) => `<button class="chip" data-clear="${key}" type="button">${esc(label)} <span aria-hidden="true">×</span><span class="sr">Remove filter</span></button>`).join('')}${chips.length ? '<button class="clear" data-clear="all" type="button">Clear all</button>' : ''}</div>`;
}

export function highlights(deals) {
  const groups = Object.values(deals.reduce((all, deal) => {
    if (deal.compareGroup) (all[deal.compareGroup] ||= []).push(deal);
    return all;
  }, {})).sort((a, b) => Math.max(...b.map((deal) => deal.dealScore)) - Math.max(...a.map((deal) => deal.dealScore))).slice(0, 4);
  return `<section class="strip" aria-label="Cross-store checks"><h2>Same product, cheapest store</h2>${groups.map((group) => {
    const sorted = [...group].sort((a, b) => a.price - b.price);
    return `<a href="#/deal/${sorted[0].id}"><strong>${esc(sorted[0].title)}</strong><span>${sorted.map((deal, index) => `${index ? '' : '<i>Best</i> '}${esc(deal.store)} ${money(deal.price)}`).join(' · ')}</span></a>`;
  }).join('')}<a class="more" href="#/compare">All comparisons →</a></section>`;
}

export function watchdog(deals) {
  const flagged = deals.filter((deal) => VERDICTS[deal.verdict].rank < 3);
  const inflated = flagged.filter((deal) => deal.verdict === 'inflated-skip').sort((a, b) => b.was / b.typicalStreet - a.was / a.typicalStreet)[0];
  const routine = flagged.filter((deal) => deal.verdict === 'routine-sale').sort((a, b) => honestDiscount(a) - honestDiscount(b))[0];
  return `<section class="watch" aria-label="Watchdog flags"><h2>Watchdog flags <small>skip / routine</small></h2>${[inflated, routine].filter(Boolean).map((deal) => `<a href="#/deal/${deal.id}" title="${esc(deal.verdictNote)}">${badge(deal)} <b>${esc(deal.title)} · ${esc(deal.store)}</b> <span class="watch-note">${esc(deal.verdictNote)}</span></a>`).join('')}<a class="more" href="#/?verdict=flagged">View ${flagged.length} flagged →</a></section>`;
}

export function card(deal, shortlisted) {
  return `<article class="card ${verdictOf(deal).tone}">
    <div class="meta">${icon(deal.category)}<span>${esc(deal.category)}</span>${badge(deal)}</div>
    <h3><a href="#/deal/${deal.id}">${esc(deal.title)}</a></h3>
    <p class="store"><b>${esc(deal.store)}</b>${deal.compareGroup ? '<span class="multi">multi-store</span>' : ''}<span class="score" title="Deal score">${deal.dealScore}</span></p>
    ${priceBlock(deal)}
    <p class="note">${esc(deal.verdictNote)}</p>
    <p class="checked">Checked ${checkedLabel(deal.checked)} · <a href="${esc(deal.sourceUrl)}" rel="noopener" target="_blank">${esc(deal.source.split(/[+/(]/)[0].trim())}</a></p>
    <div class="actions"><a class="buy" href="${esc(deal.url)}" rel="noopener" target="_blank">View at ${esc(deal.store)} ↗</a><button type="button" data-short="${deal.id}" aria-pressed="${shortlisted}">${shortlisted ? '★ Saved' : '☆ Save'}</button></div>
  </article>`;
}

export function board(allDeals, shown, state, meta, shortlist) {
  const lead = state.q || state.category || state.store || state.verdict || state.minDiscount || state.shortlist ? '' : highlights(allDeals) + watchdog(allDeals);
  return `${summary(allDeals, meta)}${toolbar(allDeals, state, shown.length)}${lead}
    <section class="grid" aria-label="Deals">${shown.length ? shown.map((deal) => card(deal, shortlist.has(deal.id))).join('') : '<p class="empty">No checked deal matches. Clear a filter to widen the search.</p>'}</section>`;
}
