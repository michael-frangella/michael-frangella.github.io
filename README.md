# SW Project

This is my final project. It is a Star Wars website where you can look up characters, movies, planets, species, starships and vehicles. All the data comes from the Star Wars API ([swapi.dev](https://swapi.dev)).

Made by: Michael Frangella

- **Live site:** https://michael-frangella.github.io/
- **Slides:** 

## Pages

| Page | File | What it does |
|------|------|--------------|
| Home | `index.html` | Category cards with live record counts, and a search across all categories |
| Browse | `list.html?type=people` | List for one category, with search, sort and filter |
| Detail | `detail.html?type=people&id=1` | Full stats for one record |
| Docs | `about.html` | Documentation |

## How to use

1. On the home page, click a category or type in the search bar.
2. On a Browse page:
   - **Search** is for finding something specififc.
   - **Sort** reorders the current page.
   - **Filter** narrows the current page by gender, climate, director, class, etc.
3. Click any card to open its Detail page. 
## API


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





- **Related data is only given as URLs.** A character's `homeworld` and `films` are API URLs rather than names. The Detail page fetches them all in parallel with `Promise.allSettled` and shows them as links.
- **Unreliable API uptime.** swapi.dev is a free service and sometimes goes down, so `api.js` falls back to a mirror automatically.
- **Inconsistent data.** Numbers arrive as strings such as `"1,000"`, `"unknown"` or `"n/a"`. Formatting and sorting clean these up, and unknown values always sort last.
- **Films use `title`, everything else uses `name`.** The helper `SWAPI.displayName()` handles both.
