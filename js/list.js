/* =========================================================
   list.js — list.html?type=people&page=1&search=luke
   - LIST/SEARCH endpoint (server-side search + pagination)
   - Client-side sorting and filtering of the current page
   ========================================================= */

const state = { type: 'people', cfg: null, page: 1, search: '', results: [], count: 0 };
const els = {};

document.addEventListener('DOMContentLoaded', init);

function init() {
  Object.assign(els, {
    main: document.getElementById('list-main'),
    title: document.getElementById('list-title'),
    summary: document.getElementById('list-summary'),
    results: document.getElementById('results'),
    pagination: document.getElementById('pagination'),
    sort: document.getElementById('sort-select'),
    filter: document.getElementById('filter-select'),
    filterLabel: document.getElementById('filter-label'),
    searchInput: document.getElementById('search-input'),
    typeInput: document.getElementById('type-input'),
    clearSearch: document.getElementById('clear-search')
  });

  const params = new URLSearchParams(location.search);
  state.type = params.get('type') || 'people';
  state.cfg = SWAPI.TYPES[state.type];
  state.page = Math.max(1, parseInt(params.get('page'), 10) || 1);
  state.search = (params.get('search') || '').trim();

  if (!state.cfg) {
    els.title.textContent = 'Unknown category';
    UI.showError(els.main, `“${state.type}” isn't a category in the archives. Pick one from the menu above.`);
    return;
  }

  document.title = `${state.cfg.label} · Holocron`;
  els.title.innerHTML = `<i class="bi ${state.cfg.icon} text-warning me-2" aria-hidden="true"></i>${state.cfg.label}`;
  els.typeInput.value = state.type;
  els.searchInput.value = state.search;
  els.searchInput.placeholder = `Search ${state.cfg.label.toLowerCase()}…`;
  els.clearSearch.href = `list.html?type=${state.type}`;
  els.clearSearch.classList.toggle('d-none', !state.search);
  els.filterLabel.textContent = UI.labelize(state.cfg.filterKey);

  buildSortOptions();
  els.sort.addEventListener('change', render);
  els.filter.addEventListener('change', render);

  load();
}

function buildSortOptions() {
  const opts = [['default', 'API order'], ['name-asc', 'Name A → Z'], ['name-desc', 'Name Z → A']];
  state.cfg.sorts.forEach(([key, label]) => {
    opts.push([`${key}-desc`, `${label} (high → low)`], [`${key}-asc`, `${label} (low → high)`]);
  });
  els.sort.innerHTML = opts.map(([v, l]) => `<option value="${v}">${l}</option>`).join('');
}

async function load() {
  els.results.innerHTML = UI.spinner(`Loading ${state.cfg.label.toLowerCase()}…`);
  els.pagination.innerHTML = '';
  els.summary.textContent = '';

  try {
    const data = await SWAPI.getList(state.type, state.page, state.search);
    state.results = data.results;
    state.count = data.count;
    buildFilterOptions();
    render();
    renderPagination();
  } catch (err) {
    if (err.status === 404) {
      els.results.innerHTML = `
        <div class="alert alert-warning">
          Page ${state.page} doesn't exist. <a href="${pageHref(1)}" class="alert-link">Go to page 1</a>.
        </div>`;
    } else {
      UI.showError(els.results, UI.errorMessage(err), load);
    }
  }
}

// Filter options come from the values present on the current page.
function splitValues(value) {
  return String(value ?? '').split(',').map(v => v.trim()).filter(Boolean);
}

function buildFilterOptions() {
  const key = state.cfg.filterKey;
  const values = new Set();
  state.results.forEach(item => splitValues(item[key]).forEach(v => values.add(v)));
  const sorted = [...values].sort((a, b) => a.localeCompare(b));
  els.filter.innerHTML = `<option value="">All</option>` +
    sorted.map(v => `<option value="${UI.escapeHtml(v)}">${UI.escapeHtml(v)}</option>`).join('');
  els.filter.disabled = sorted.length < 2;
}

function getVisibleItems() {
  let items = [...state.results];

  const filterValue = els.filter.value;
  if (filterValue) {
    items = items.filter(item => splitValues(item[state.cfg.filterKey]).includes(filterValue));
  }

  const sort = els.sort.value;
  if (sort === 'name-asc' || sort === 'name-desc') {
    const dir = sort === 'name-asc' ? 1 : -1;
    items.sort((a, b) => dir * SWAPI.displayName(a).localeCompare(SWAPI.displayName(b)));
  } else if (sort !== 'default') {
    const dash = sort.lastIndexOf('-');
    const key = sort.slice(0, dash);
    const dir = sort.slice(dash + 1) === 'asc' ? 1 : -1;
    items.sort((a, b) => {
      // dates sort as strings, everything else numerically; unknowns always last
      if (key === 'release_date') return dir * a[key].localeCompare(b[key]);
      const x = UI.toNumber(a[key]), y = UI.toNumber(b[key]);
      if (x === null && y === null) return 0;
      if (x === null) return 1;
      if (y === null) return -1;
      return dir * (x - y);
    });
  }
  return items;
}

function render() {
  const items = getVisibleItems();
  const first = (state.page - 1) * 10 + 1;
  const last = first + state.results.length - 1;
  const searchNote = state.search ? ` matching “${state.search}”` : '';

  els.summary.textContent = state.count === 0
    ? ''
    : `Showing ${first}–${last} of ${state.count}${searchNote}` +
      (items.length !== state.results.length ? ` · ${items.length} after filter` : '');

  if (state.count === 0) {
    els.results.innerHTML = `
      <div class="alert alert-secondary">
        No ${state.cfg.label.toLowerCase()} found${UI.escapeHtml(searchNote)}.
        <a href="list.html?type=${state.type}" class="alert-link">Clear search</a>
      </div>`;
    return;
  }
  if (items.length === 0) {
    els.results.innerHTML = '<div class="alert alert-secondary">Nothing on this page matches that filter.</div>';
    return;
  }

  els.results.innerHTML = `<div class="row g-3">${items.map(cardHtml).join('')}</div>`;
}

function cardHtml(item) {
  const rows = state.cfg.fields.map(([key, label]) => `
    <div class="d-flex justify-content-between gap-3 border-top border-secondary-subtle py-1">
      <dt class="fw-normal text-body-secondary">${label}</dt>
      <dd class="mb-0 text-end">${UI.formatValue(key, item[key])}</dd>
    </div>`).join('');

  return `
    <div class="col-sm-6 col-lg-4">
      <article class="card item-card h-100">
        <div class="card-body">
          <h2 class="h5 card-title mb-3">
            <a href="${SWAPI.detailHref(item.url)}" class="stretched-link text-decoration-none">
              ${UI.escapeHtml(SWAPI.displayName(item))}
            </a>
          </h2>
          <dl class="small mb-0">${rows}</dl>
        </div>
      </article>
    </div>`;
}

function pageHref(page) {
  const p = new URLSearchParams({ type: state.type, page });
  if (state.search) p.set('search', state.search);
  return `list.html?${p}`;
}

function renderPagination() {
  const total = Math.ceil(state.count / 10);
  if (total <= 1) { els.pagination.innerHTML = ''; return; }

  const pages = [];
  for (let i = Math.max(1, state.page - 2); i <= Math.min(total, state.page + 2); i++) pages.push(i);

  const item = (page, label, { disabled = false, active = false, aria = '' } = {}) => `
    <li class="page-item ${disabled ? 'disabled' : ''} ${active ? 'active' : ''}">
      <a class="page-link" href="${disabled ? '#' : pageHref(page)}"
         ${aria ? `aria-label="${aria}"` : ''} ${active ? 'aria-current="page"' : ''}
         ${disabled ? 'tabindex="-1" aria-disabled="true"' : ''}>${label}</a>
    </li>`;

  els.pagination.innerHTML = `
    <nav aria-label="${state.cfg.label} pages">
      <ul class="pagination justify-content-center flex-wrap">
        ${item(state.page - 1, '&laquo;', { disabled: state.page === 1, aria: 'Previous page' })}
        ${pages[0] > 1 ? item(1, '1') + (pages[0] > 2 ? '<li class="page-item disabled"><span class="page-link">…</span></li>' : '') : ''}
        ${pages.map(p => item(p, p, { active: p === state.page })).join('')}
        ${pages.at(-1) < total ? (pages.at(-1) < total - 1 ? '<li class="page-item disabled"><span class="page-link">…</span></li>' : '') + item(total, total) : ''}
        ${item(state.page + 1, '&raquo;', { disabled: state.page === total, aria: 'Next page' })}
      </ul>
    </nav>`;
}
