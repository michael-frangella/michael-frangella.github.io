/* =========================================================
   ui.js — shared rendering helpers used by every page
   ========================================================= */

const UI = (() => {
  const UNITS = {
    height: 'cm', mass: 'kg', diameter: 'km', rotation_period: 'hrs', orbital_period: 'days',
    length: 'm', cost_in_credits: 'credits', average_height: 'cm', average_lifespan: 'yrs',
    surface_water: '%', max_atmosphering_speed: 'km/h'
  };
  const UNKNOWN = ['unknown', 'n/a', 'none', 'indefinite', ''];

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // "birth_year" -> "Birth year"
  function labelize(key) {
    const s = key.replace(/_/g, ' ');
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  // Turn a raw API value into readable HTML (commas in numbers, muted "unknown", units)
  function formatValue(key, value) {
    const raw = String(value ?? '').trim();
    if (UNKNOWN.includes(raw.toLowerCase())) {
      return `<span class="text-body-secondary fst-italic">${escapeHtml(raw || 'unknown')}</span>`;
    }
    const num = Number(raw.replace(/,/g, ''));
    if (raw !== '' && !Number.isNaN(num) && key !== 'episode_id') {
      const unit = UNITS[key] ? ` <span class="text-body-secondary small">${UNITS[key]}</span>` : '';
      return num.toLocaleString() + unit;
    }
    return escapeHtml(raw);
  }

  // Numeric value for sorting; unknowns become null so they sort last.
  function toNumber(value) {
    const n = Number(String(value ?? '').replace(/,/g, ''));
    return Number.isNaN(n) ? null : n;
  }

  function spinner(message = 'Loading…') {
    return `
      <div class="d-flex align-items-center gap-3 py-5 justify-content-center text-body-secondary" role="status">
        <div class="spinner-border text-warning" aria-hidden="true"></div>
        <span>${escapeHtml(message)}</span>
      </div>`;
  }

  function errorMessage(err) {
    if (err && err.status === 404) return 'That record could not be found in the archives.';
    if (err instanceof TypeError || /timed out|reach/i.test(err?.message)) {
      return 'We could not reach the Star Wars API. Check your connection and try again.';
    }
    return err?.message || 'Something went wrong.';
  }

  // Show a Bootstrap alert with an optional "Try again" button.
  function showError(container, message, retry) {
    container.innerHTML = `
      <div class="alert alert-danger d-flex flex-wrap align-items-center gap-3" role="alert">
        <i class="bi bi-exclamation-triangle-fill fs-4" aria-hidden="true"></i>
        <div class="flex-grow-1">${escapeHtml(message)}</div>
        ${retry ? '<button type="button" class="btn btn-outline-light btn-sm" data-retry>Try again</button>' : ''}
      </div>`;
    if (retry) container.querySelector('[data-retry]').addEventListener('click', retry);
  }

  // Highlight the current category in the navbar.
  function markActiveNav() {
    const type = new URLSearchParams(location.search).get('type');
    const page = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.navbar .nav-link').forEach(link => {
      const href = link.getAttribute('href');
      const active = (type && href.includes(`type=${type}`)) || (!type && href === page);
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    markActiveNav();
    const year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();
  });

  return { escapeHtml, labelize, formatValue, toNumber, spinner, errorMessage, showError };
})();
