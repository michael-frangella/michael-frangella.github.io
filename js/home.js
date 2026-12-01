/* =========================================================
   home.js — index.html
   - Uses the ROOT endpoint to discover categories
   - Uses the LIST endpoint (page 1) to show record counts
   - Global search across every category at once
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  loadCategories();
  document.getElementById('global-search').addEventListener('submit', onGlobalSearch);
});

async function loadCategories() {
  const grid = document.getElementById('category-grid');
  grid.innerHTML = UI.spinner('Contacting the archives…');

  try {
    const root = await SWAPI.getRoot();                  // { people: url, planets: url, ... }
    const types = Object.keys(SWAPI.TYPES).filter(t => t in root);

    grid.innerHTML = types.map(type => {
      const cfg = SWAPI.TYPES[type];
      return `
        <div class="col-6 col-md-4">
          <a class="card category-card h-100 text-decoration-none" href="list.html?type=${type}">
            <div class="card-body text-center py-4">
              <i class="bi ${cfg.icon} display-5 text-warning" aria-hidden="true"></i>
              <h3 class="h5 mt-3 mb-1">${cfg.label}</h3>
              <p class="text-body-secondary small mb-0" id="count-${type}">
                <span class="placeholder col-4 rounded"></span>
              </p>
            </div>
          </a>
        </div>`;
    }).join('');

    // Fill in counts in parallel; one failure doesn't break the others.
    types.forEach(async type => {
      const el = document.getElementById(`count-${type}`);
      try {
        const data = await SWAPI.getList(type, 1);
        el.textContent = `${data.count} records`;
      } catch {
        el.textContent = 'Count unavailable';
      }
    });
  } catch (err) {
    UI.showError(grid, UI.errorMessage(err), loadCategories);
  }
}

async function onGlobalSearch(event) {
  event.preventDefault();
  const input = document.getElementById('global-query');
  const query = input.value.trim();
  const out = document.getElementById('search-results');

  if (query.length < 2) {
    out.innerHTML = '<div class="alert alert-warning">Type at least 2 characters to search.</div>';
    input.focus();
    return;
  }

  out.innerHTML = UI.spinner(`Searching every category for “${query}”…`);
  const types = Object.keys(SWAPI.TYPES);
  const settled = await Promise.allSettled(types.map(t => SWAPI.getList(t, 1, query)));

  const groups = [];
  let failures = 0;
  settled.forEach((result, i) => {
    if (result.status === 'rejected') { failures++; return; }
    if (result.value.count > 0) groups.push({ type: types[i], data: result.value });
  });

  if (failures === types.length) {
    UI.showError(out, 'Search failed — the Star Wars API could not be reached.', () => onGlobalSearch(event));
    return;
  }
  if (groups.length === 0) {
    out.innerHTML = `<div class="alert alert-secondary">No matches for “${UI.escapeHtml(query)}”. Try “sky”, “tatooine”, or “x-wing”.</div>`;
    return;
  }

  const q = encodeURIComponent(query);
  out.innerHTML = `
    <h2 class="h5 mb-3">Results for “${UI.escapeHtml(query)}”</h2>
    <div class="row g-3">
      ${groups.map(({ type, data }) => {
        const cfg = SWAPI.TYPES[type];
        return `
          <div class="col-md-6 col-lg-4">
            <div class="card h-100">
              <div class="card-header d-flex justify-content-between align-items-center">
                <span><i class="bi ${cfg.icon} text-warning me-2" aria-hidden="true"></i>${cfg.label}</span>
                <span class="badge text-bg-warning">${data.count}</span>
              </div>
              <ul class="list-group list-group-flush">
                ${data.results.slice(0, 5).map(item => `
                  <li class="list-group-item">
                    <a href="${SWAPI.detailHref(item.url)}">${UI.escapeHtml(SWAPI.displayName(item))}</a>
                  </li>`).join('')}
              </ul>
              ${data.count > 5 ? `
                <div class="card-footer">
                  <a href="list.html?type=${type}&search=${q}" class="small">See all ${data.count} →</a>
                </div>` : ''}
            </div>
          </div>`;
      }).join('')}
    </div>
    ${failures ? `<p class="small text-body-secondary mt-3">${failures} categor${failures === 1 ? 'y' : 'ies'} could not be searched.</p>` : ''}`;
}
