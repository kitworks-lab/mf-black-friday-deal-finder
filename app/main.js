import { applyFilters, filtersToQuery, loadShortlist, readFilters, toggleShortlist } from './filters.js';
import { board } from './render.js';

const app = document.getElementById('app');
const shortlistCount = document.getElementById('short-count');
const shortlist = loadShortlist();
let catalog;

async function loadCatalog() {
  catalog ||= await import('./deals-data.js');
  return catalog;
}

function routeParts() {
  const [path, query = ''] = location.hash.slice(1).split('?');
  return { path: path || '/', query };
}

function setTitle(text) {
  document.title = `${text} · CUTLINE`;
}

function updateCount() {
  shortlistCount.textContent = shortlist.size;
}

async function renderBoard(query, keepFocus) {
  const { deals, meta } = await loadCatalog();
  const state = readFilters(query);
  app.innerHTML = board(deals, applyFilters(deals, state, shortlist), state, meta, shortlist);
  setTitle('Black Friday 2026 verified deals');
  const form = app.querySelector('.toolbar');
  form.addEventListener('input', (event) => syncFilters(form, event.target.name === 'q'));
  form.addEventListener('submit', (event) => event.preventDefault());
  if (keepFocus) {
    const input = form.elements.q;
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  }
}

function syncFilters(form, keepFocus) {
  const state = readFilters('');
  for (const [key, value] of new FormData(form)) state[key] = key === 'minDiscount' ? Number(value) : value;
  state.shortlist = readFilters(routeParts().query).shortlist;
  history.replaceState(null, '', `#/${filtersToQuery(state)}`);
  render(keepFocus);
}

async function render(keepFocus = false) {
  window.__shotReady = false;
  const { path, query } = routeParts();
  try {
    if (path.startsWith('/deal/')) {
      const [{ deals }, view] = await Promise.all([loadCatalog(), import('./views/detail.js')]);
      const deal = deals.find((item) => item.id === decodeURIComponent(path.slice(6)));
      app.innerHTML = view.detail(deal, deals, shortlist);
      setTitle(deal ? deal.title : 'Deal not found');
    } else if (path === '/compare') {
      const [{ deals }, view] = await Promise.all([loadCatalog(), import('./views/compare.js')]);
      app.innerHTML = view.compare(deals);
      setTitle('Cross-store price comparison');
    } else {
      await renderBoard(query, keepFocus);
    }
  } catch (error) {
    app.innerHTML = '<p class="empty">This view could not load. Refresh to try again.</p>';
    console.warn(error);
  }
  updateCount();
  if (!keepFocus) window.scrollTo(0, 0);
  requestAnimationFrame(() => { window.__shotReady = true; });
}

app.addEventListener('click', (event) => {
  const save = event.target.closest('[data-short]');
  if (save) {
    const saved = toggleShortlist(shortlist, save.dataset.short);
    save.setAttribute('aria-pressed', saved);
    save.textContent = saved ? '★ Saved' : '☆ Save';
    updateCount();
    return;
  }
  const clear = event.target.closest('[data-clear]');
  if (!clear) return;
  const state = readFilters(routeParts().query);
  if (clear.dataset.clear === 'all') location.hash = '#/';
  else {
    state[clear.dataset.clear] = clear.dataset.clear === 'minDiscount' ? 0 : '';
    location.hash = `#/${filtersToQuery(state)}`;
  }
});

window.addEventListener('hashchange', () => render());
render();
