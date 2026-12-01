# SW Project

This is my final project for Web Dev. It is a Star Wars website where you can look up characters, movies, planets, species, starships and vehicles. I made it with **HTML, Bootstrap and plain JavaScript**, and all the data comes from the Star Wars API ([swapi.dev](https://swapi.dev)).

Made by: YOUR NAME

- **Live site:** https://YOUR-USERNAME.github.io/
- **Slides:** _add your Google Slides link here_

## Pages

| Page | File | What it does |
|------|------|--------------|
| Home | `index.html` | Category cards with live record counts, plus a global search across all six categories |
| Browse | `list.html?type=people` | Paginated list for one category, with search, sort and filter |
| Detail | `detail.html?type=people&id=1` | Full stats for one record, plus clickable links to every related record |
| Docs | `about.html` | In-app documentation |

## How to use

1. On the home page, click a category or type in the search bar (try `skywalker`).
2. On a Browse page:
   - **Search** queries the API, so it covers every record.
   - **Sort** reorders the current page (name, height, population, cost…). Unknown values sort last.
   - **Filter** narrows the current page by gender, climate, director, class, etc.
   - Use the pagination to move through all the records.
3. Click any card to open its Detail page. Related items (homeworld, films, pilots, residents…) are links, so you can follow them from one record to the next.

## API

**SWAPI: The Star Wars API.** Free and read-only. **No API key or authentication is needed.** It sends CORS headers, so the browser can call it directly.

| Endpoint | Used on | Purpose |
|----------|---------|---------|
| `GET /api/` | Home | Root endpoint, used to discover the categories |
| `GET /api/{type}/?page=N` | Home, Browse | Paginated list (10 per page) with a total `count` |
| `GET /api/{type}/?search=Q` | Home, Browse | Server-side search |
| `GET /api/{type}/{id}/` | Detail | A single record, plus its related records |

`{type}` is one of `people`, `films`, `planets`, `species`, `starships`, `vehicles`.

**Fallback:** if `swapi.dev` errors or takes longer than 10 seconds, the app retries the request on the mirror `swapi.py4e.com`, which has the same data and URL structure. Responses are cached in `sessionStorage`.

## Third-party libraries

- [Bootstrap 5.3.3](https://getbootstrap.com): CSS and JS bundle, from the jsDelivr CDN
- [Bootstrap Icons 1.11.3](https://icons.getbootstrap.com): from the jsDelivr CDN

Everything else is plain JavaScript: `fetch`, `async/await`, `Promise.allSettled`, `URLSearchParams` and `AbortController`. There is no framework and no build step.

## Project structure

```
index.html      home + global search
list.html       browse / search / sort / filter
detail.html     single record + related records
about.html      documentation
css/styles.css  my styles (black background, white text)
js/api.js       all API calls: fetch, timeout, mirror fallback, caching
js/ui.js        shared helpers: formatting, spinners, error alerts, active nav
js/home.js      logic for index.html
js/list.js      logic for list.html
js/detail.js    logic for detail.html
```

## Error handling

- Network errors and timeouts show an alert with a **Try again** button.
- A bad category, bad ID, missing record or out-of-range page shows a clear message.
- Empty search and filter results explain that nothing matched and link back.
- On a Detail page, a related item that fails to load is marked "unavailable", and the rest of the page still works.

## Running locally

Open the folder in VS Code and use the **Live Server** extension, or run `python -m http.server` and go to `http://localhost:8000`.

## Deploying to GitHub Pages

1. Create a repository named `YOUR-USERNAME.github.io`.
2. Upload every file in this folder to the repository root, so `index.html` is at the top level.
3. Visit `https://YOUR-USERNAME.github.io/index.html`.

## Challenges and solutions

- **Related data is only given as URLs.** A character's `homeworld` and `films` are API URLs rather than names. The Detail page fetches them all in parallel with `Promise.allSettled` and shows them as links.
- **Unreliable API uptime.** swapi.dev is a free service and sometimes goes down, so `api.js` falls back to a mirror automatically.
- **Inconsistent data.** Numbers arrive as strings such as `"1,000"`, `"unknown"` or `"n/a"`. Formatting and sorting clean these up, and unknown values always sort last.
- **Films use `title`, everything else uses `name`.** The helper `SWAPI.displayName()` handles both.
