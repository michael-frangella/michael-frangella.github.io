

const SWAPI = (() => {
 
  const BASES = ['https://swapi.dev/api', 'https://swapi.py4e.com/api'];
  const TIMEOUT_MS = 10000;

 
  const TYPES = {
    people: {
      label: 'People', singular: 'Character', icon: 'bi-person-fill',
      fields: [['birth_year', 'Born'], ['gender', 'Gender'], ['height', 'Height (cm)']],
      filterKey: 'gender',
      sorts: [['height', 'Height'], ['mass', 'Mass']]
    },
    films: {
      label: 'Films', singular: 'Film', icon: 'bi-film',
      fields: [['episode_id', 'Episode'], ['director', 'Director'], ['release_date', 'Released']],
      filterKey: 'director',
      sorts: [['episode_id', 'Episode'], ['release_date', 'Release date']]
    },
    planets: {
      label: 'Planets', singular: 'Planet', icon: 'bi-globe2',
      fields: [['climate', 'Climate'], ['terrain', 'Terrain'], ['population', 'Population']],
      filterKey: 'climate',
      sorts: [['population', 'Population'], ['diameter', 'Diameter']]
    },
    species: {
      label: 'Species', singular: 'Species', icon: 'bi-bug-fill',
      fields: [['classification', 'Class'], ['language', 'Language'], ['average_lifespan', 'Lifespan (yrs)']],
      filterKey: 'classification',
      sorts: [['average_height', 'Avg. height'], ['average_lifespan', 'Lifespan']]
    },
    starships: {
      label: 'Starships', singular: 'Starship', icon: 'bi-rocket-takeoff-fill',
      fields: [['model', 'Model'], ['starship_class', 'Class'], ['hyperdrive_rating', 'Hyperdrive']],
      filterKey: 'starship_class',
      sorts: [['cost_in_credits', 'Cost'], ['length', 'Length'], ['crew', 'Crew']]
    },
    vehicles: {
      label: 'Vehicles', singular: 'Vehicle', icon: 'bi-truck-front-fill',
      fields: [['model', 'Model'], ['vehicle_class', 'Class'], ['manufacturer', 'Manufacturer']],
      filterKey: 'vehicle_class',
      sorts: [['cost_in_credits', 'Cost'], ['length', 'Length'], ['crew', 'Crew']]
    }
  };


  function cacheGet(key) {
    try { const raw = sessionStorage.getItem(key); return raw ? JSON.parse(raw) : null; }
    catch { return null; }
  }
  function cacheSet(key, value) {
    try { sessionStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or blocked — ignore */ }
  }

 
  function orderedBases() {
    const preferred = cacheGet('swapi:base');
    return preferred && BASES.includes(preferred)
      ? [preferred, ...BASES.filter(b => b !== preferred)]
      : BASES;
  }

  async function fetchWithTimeout(url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      return await fetch(url, { signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  }

 
  async function get(path) {
    const key = 'swapi:' + path;
    const cached = cacheGet(key);
    if (cached) return cached;

    let lastError;
    for (const base of orderedBases()) {
      try {
        const res = await fetchWithTimeout(base + path);
        if (res.status === 404) {
          const err = new Error('Not found');
          err.status = 404;
          throw err;
        }
        if (!res.ok) throw new Error(`The API responded with HTTP ${res.status}`);
        const data = await res.json();
        cacheSet('swapi:base', base);
        cacheSet(key, data);
        return data;
      } catch (err) {
        if (err.status === 404) throw err;           
        lastError = err.name === 'AbortError'
          ? new Error('The request timed out')
          : err;
      }
    }
    throw lastError || new Error('Unable to reach the Star Wars API');
  }


  function parseUrl(url) {
    const m = String(url).match(/\/api\/([a-z]+)\/(\d+)\/?$/);
    return m ? { type: m[1], id: m[2] } : null;
  }
  function isResourceUrl(value) {
    return typeof value === 'string' && parseUrl(value) !== null;
  }
  function detailHref(url) {
    const p = parseUrl(url);
    return p ? `detail.html?type=${p.type}&id=${p.id}` : '#';
  }
  function displayName(item) {
    return item.name || item.title || 'Unknown';
  }


  const getRoot = () => get('/');

 
  function getList(type, page = 1, search = '') {
    const params = new URLSearchParams({ page });
    if (search) params.set('search', search);
    return get(`/${type}/?${params}`);
  }

 
  const getItem = (type, id) => get(`/${type}/${id}/`);

 
  function resolve(url) {
    const p = parseUrl(url);
    if (!p) return Promise.reject(new Error('Bad resource URL'));
    return getItem(p.type, p.id);
  }

  return { TYPES, get, getRoot, getList, getItem, resolve, parseUrl, isResourceUrl, detailHref, displayName };
})();
