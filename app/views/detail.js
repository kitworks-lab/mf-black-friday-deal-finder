import { checkedLabel, discountPct, honestDiscount, honestReference, money, savings, scoreParts, verdictOf } from '../verdict.js';
import { badge, esc, icon } from '../render.js';

function benchmark(deal) {
  const max = Math.max(deal.was, deal.typicalStreet || deal.was);
  const rows = [['List / was', deal.was, '#5B606B'], ['Typical street', deal.typicalStreet || deal.was, '#B45309'], ['Today', deal.price, deal.verdict === 'all-time-low' ? '#C83219' : '#146B43']];
  if (deal.recordLow) rows.push(['Record low', deal.recordLow, '#141517']);
  const height = rows.length * 42 + 8;
  return `<svg class="bench" viewBox="0 0 560 ${height}" role="img" aria-label="Price benchmark: today ${money(deal.price)}, typical ${money(deal.typicalStreet)}, list ${money(deal.was)}">
    ${rows.map(([label, value, color], index) => {
      const y = index * 42 + 8;
      const width = Math.max(8, Math.round((value / max) * 330));
      return `<text x="0" y="${y + 18}">${label}</text><rect x="122" y="${y + 4}" width="${width}" height="20" fill="${color}"/><text x="${130 + width}" y="${y + 19}" class="num">${money(value)}</text>`;
    }).join('')}
  </svg>`;
}

function offers(deal, deals) {
  if (!deal.compareGroup) return '<p class="single">Single-store listing: no identical model was found at another checked store.</p>';
  const group = deals.filter((item) => item.compareGroup === deal.compareGroup).sort((a, b) => a.price - b.price);
  const low = group[0].price, spread = group[group.length - 1].price - low;
  return `<table class="offers"><caption>Same product across ${group.length} stores · ${spread > 0 ? `<b>${esc(group[0].store)} saves ${money(spread)}</b> vs the priciest store` : 'price matched'}</caption><thead><tr><th>Store</th><th class="num">Price</th><th class="num">Was</th><th class="num">Off</th><th>Verdict</th><th class="go"><span class="sr">Link</span></th></tr></thead><tbody>
    ${group.map((item) => `<tr class="${item.id === deal.id ? 'current' : ''}"><td>${esc(item.store)}${item.price === low ? ' <i>lowest</i>' : ''}</td><td class="num">${money(item.price)}${item.price > low ? ` <small>+${money(item.price - low)}</small>` : ''}</td><td class="num"><s>${money(item.was)}</s></td><td class="num">${discountPct(item)}%</td><td>${verdictOf(item).short}</td><td class="go"><a href="${esc(item.url)}" rel="noopener" target="_blank">Open ↗</a></td></tr>`).join('')}
  </tbody></table>`;
}

export function detail(deal, deals, shortlist) {
  if (!deal) return '<section class="empty"><h1>Deal not found</h1><p><a href="#/">Back to checked deals</a></p></section>';
  const parts = scoreParts(deal);
  return `<article class="detail">
    <a class="back" href="#/">← All deals</a>
    <header class="detail-head"><div><p class="meta">${icon(deal.category)}${esc(deal.category)} · ${esc(deal.brand)} ${badge(deal)}</p><h1>${esc(deal.title)}</h1><p class="store-line">at <b>${esc(deal.store)}</b> · checked ${checkedLabel(deal.checked)}</p></div>
      <div class="callout"><p class="big">${money(deal.price)}</p><p><s>${money(deal.was)}</s> · save ${money(savings(deal))} (${discountPct(deal)}%)</p><a class="buy" href="${esc(deal.url)}" rel="noopener" target="_blank">Go to ${esc(deal.store)} ↗</a><button type="button" data-short="${deal.id}" aria-pressed="${shortlist.has(deal.id)}">${shortlist.has(deal.id) ? '★ Saved' : '☆ Save'}</button></div></header>
    <div class="detail-grid">
      <section><h2>Price benchmark</h2>${benchmark(deal)}<p class="fine">Typical street: ${esc(deal.streetBasis)}.${deal.recordLow ? ` Record low ${money(deal.recordLow)} on ${deal.recordLowDate} via <a href="${esc(deal.recordLowUrl)}" rel="noopener" target="_blank">${esc(deal.recordLowSource)}</a>.` : ''}</p></section>
      <section class="evidence"><h2>Is it really a deal?</h2><p class="verdict-text">${esc(deal.verdictNote)}</p>
        <dl><dt>Honest discount</dt><dd>${honestDiscount(deal)}% vs ${money(honestReference(deal))}</dd><dt>Deal score</dt><dd><b>${deal.dealScore}</b>/100 = ${parts.depth} depth + ${parts.tier} verdict + ${parts.edge} store edge</dd><dt>Checkout</dt><dd>${esc(deal.condition)}</dd><dt>Source</dt><dd><a href="${esc(deal.sourceUrl)}" rel="noopener" target="_blank">${esc(deal.source)}</a></dd></dl></section>
    </div>
    <section class="cross"><h2>Cross-store check</h2>${offers(deal, deals)}</section>
  </article>`;
}
