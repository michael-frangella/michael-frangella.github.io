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
I used SWAPI (the Star Wars API): https://swapi.dev

You don't need an API key or any login to use it.

Endpoints I used:
- `https://swapi.dev/api/` gets the list of categories 
- `https://swapi.dev/api/people/?page=1` gets one page of results, 10 at a time 
- `https://swapi.dev/api/people/?search=luke` searches by name 
- `https://swapi.dev/api/people/1/` gets one record 

You can swap `people` for `films`, `planets`, `species`, `starships` or `vehicles`.

## Project structure

```
index.html      home and search
list.html       browse / search / sort / filter
detail.html     single record + related records
about.html      documentation
css/styles.css  black background, white text
js/api.js       all API calls
js/ui.js        formatting, spinners, error alerts, active nav
js/home.js      for index.html
js/list.js      for list.html
js/detail.js    for detail.html
```







