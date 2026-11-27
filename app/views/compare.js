import { checkedLabel, discountPct, money } from '../verdict.js';
import { badge, esc } from '../render.js';

export function compare(deals) {
  const groups = Object.values(deals.reduce((all, deal) => {
    if (deal.compareGroup) (all[deal.compareGroup] ||= []).push(deal);
    return all;
  }, {})).map((group) => group.sort((a, b) => a.price - b.price)).sort((a, b) => (b.at(-1).price - b[0].price) - (a.at(-1).price - a[0].price));
  return `<section class="compare"><header class="page-head"><p class="kicker">Cross-store matrix</p><h1>Same product, different checkout totals</h1><p>${groups.length} products checked at two or three stores. Green marks the lowest verified price.</p></header>
    <div class="matrix">${groups.map((group) => {
      const spread = group.at(-1).price - group[0].price;
      return `<article><h2><a href="#/deal/${group[0].id}">${esc(group[0].title)}</a></h2><p class="spread">${spread ? `${money(spread)} spread` : 'Price matched'}</p>
        ${group.map((deal, index) => `<a class="offer ${index === 0 ? 'win' : ''}" href="${esc(deal.url)}" rel="noopener" target="_blank"><span>${esc(deal.store)}</span><b>${money(deal.price)}</b><s>${money(deal.was)}</s><em>−${discountPct(deal)}%</em>${badge(deal)}<small>${checkedLabel(deal.checked)}</small></a>`).join('')}</article>`;
    }).join('')}</div></section>`;
}
