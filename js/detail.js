/* =========================================================
   detail.js — detail.html?type=people&id=1
   - DETAIL endpoint for the main record
   - Follows every linked resource URL (homeworld, films,
     pilots, residents…) and shows them as clickable links
   ========================================================= */

const HIDDEN_KEYS = ['name', 'title', 'url', 'created', 'edited', 'opening_crawl'];

document.addEventListener('DOMContentLoaded', loadDetail);

async function loadDetail() {
  const main = document.getElementById('detail-main');
  const params = new URLSearchParams(location.search);
  const type = params.get('type');
  const id = params.get('id');
  const cfg = SWAPI.TYPES[type];

  if (!cfg || !/^\d+$/.test(id || '')) {
    UI.showError(main, 'This link is missing a valid category or ID. Head back to the home page and pick a record.');
    return;
  }

  main.innerHTML = UI.spinner(`Retrieving ${cfg.singular.toLowerCase()} #${id}…`);

  try {
    const item = await SWAPI.getItem(type, id);
    renderDetail(main, type, cfg, item);
  } catch (err) {
    UI.showError(main, UI.errorMessage(err), err.status === 404 ? null : loadDetail);
  }
}

function renderDetail(main, type, cfg, item) {
  const name = SWAPI.displayName(item);
  document.title = `${name} · Holocron`;

  const entries = Object.entries(item).filter(([k]) => !HIDDEN_KEYS.includes(k));
  const facts = entries.filter(([, v]) => !SWAPI.isResourceUrl(v) && !Array.isArray(v));
  const relations = entries.filter(([, v]) => SWAPI.isResourceUrl(v) || Array.isArray(v));

  main.innerHTML = `
    <nav aria-label="breadcrumb">
      <ol class="breadcrumb">
        <li class="breadcrumb-item"><a href="index.html">Home</a></li>
        <li class="breadcrumb-item"><a href="list.html?type=${type}">${cfg.label}</a></li>
        <li class="breadcrumb-item active" aria-current="page">${UI.escapeHtml(name)}</li>
      </ol>
    </nav>

    <header class="mb-4">
      <span class="badge text-bg-warning mb-2"><i class="bi ${cfg.icon} me-1" aria-hidden="true"></i>${cfg.singular}</span>
      <h1 class="display-6 brand-heading">${UI.escapeHtml(name)}</h1>
    </header>

    ${item.opening_crawl ? `
      <section class="crawl mb-4" aria-label="Opening crawl">
        <p class="mb-0">${UI.escapeHtml(item.opening_crawl).replace(/\r?\n/g, ' ')}</p>
      </section>` : ''}

    <div class="row g-4">
      <div class="col-lg-5">
        <section class="card h-100">
          <div class="card-header"><h2 class="h6 mb-0">Vital statistics</h2></div>
          <div class="table-responsive">
            <table class="table table-sm mb-0 align-middle">
              <tbody>
                ${facts.map(([k, v]) => `
                  <tr>
                    <th scope="row" class="fw-normal text-body-secondary ps-3">${UI.labelize(k)}</th>
                    <td class="text-end pe-3">${UI.formatValue(k, v)}</td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </section>
      </div>
      <div class="col-lg-7">
        <div class="vstack gap-3" id="relations">
          ${relations.map(([k, v]) => relationShell(k, v)).join('')}
        </div>
      </div>
    </div>`;

  relations.forEach(([key, value]) => fillRelation(key, value));
}

function relationShell(key, value) {
  const count = Array.isArray(value) ? value.length : (value ? 1 : 0);
  return `
    <section class="card">
      <div class="card-header d-flex justify-content-between align-items-center">
        <h2 class="h6 mb-0">${UI.labelize(key)}</h2>
        <span class="badge text-bg-secondary">${count}</span>
      </div>
      <div class="card-body" id="rel-${key}">
        ${count ? '<div class="spinner-border spinner-border-sm text-warning" role="status"><span class="visually-hidden">Loading</span></div>'
                : '<span class="text-body-secondary fst-italic small">None on record</span>'}
      </div>
    </section>`;
}

async function fillRelation(key, value) {
  const urls = (Array.isArray(value) ? value : [value]).filter(SWAPI.isResourceUrl);
  if (urls.length === 0) return;
  const box = document.getElementById(`rel-${key}`);

  const settled = await Promise.allSettled(urls.map(SWAPI.resolve));
  const links = settled.map((r, i) => {
    if (r.status === 'rejected') {
      return `<span class="badge rounded-pill text-bg-danger" title="Could not load">unavailable</span>`;
    }
    return `<a class="badge rounded-pill relation-pill text-decoration-none" href="${SWAPI.detailHref(urls[i])}">
              ${UI.escapeHtml(SWAPI.displayName(r.value))}</a>`;
  });

  box.innerHTML = `<div class="d-flex flex-wrap gap-2">${links.join('')}</div>`;
}
