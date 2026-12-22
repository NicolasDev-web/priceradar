# PriceRadar

Price intelligence for the Brazilian apartment resale and launch market. PriceRadar collects public listings from several real estate portals, cleans and deduplicates them, and answers two questions that are tedious to answer by hand:

- What is the price per square meter in a given city, neighborhood and price range?
- How much is a specific building asking, across the different listings and portals where it appears?

The interface is in Brazilian Portuguese.

## What it does

- Searches by city, price range, bedrooms, bathrooms, neighborhoods and building type.
- Collects from VivaReal, ZAP, OLX, ImovelWeb and ChavesNaMao (Mercado Livre, QuintoAndar and NetImoveis adapters exist but are disabled by default).
- Validates listings, removes duplicates by URL and across portals, and filters price outliers.
- Groups listings from the same building by address, coordinates or development name, with an explicit confidence level.
- Compares the market with a reference price per square meter that you enter.
- Keeps a local history: price changes between runs and price per square meter by neighborhood over time.
- Shows results as cards, charts and a map, and exports an Excel workbook with live formulas.

## Architecture

```text
React + Vite SPA
      |  REST
FastAPI ------------------------------ SQLite (searches, listings, caches)
      |
      |-- scraper/     one adapter per portal
      |-- services/    validation -> URL dedup -> cross-portal dedup
      |                -> reference comparison -> outlier refinement
      |                -> building grouping -> Excel export
      `-- proxies for map tiles and listing photos
```

Design decisions worth reading in the code:

- **Cross-portal deduplication** ([`deduplicador.py`](priceradar/backend/services/deduplicador.py)) uses blocking keys, a deterministic score and union-find. It replaced a Random Forest classifier whose labels came from the same heuristic it was meant to replace.
- **Outlier refinement** ([`rf_refiner.py`](priceradar/backend/services/rf_refiner.py)) imputes missing fields and drops a listing only when both an Isolation Forest and a Random Forest regressor reject it.
- **Building grouping** ([`agrupamento.py`](priceradar/backend/services/agrupamento.py)) prefers to keep records apart when in doubt, because merging two buildings produces an average that does not exist.
- **Progressive fetching** ([`http.py`](priceradar/backend/scraper/http.py)): an HTTP client with a browser TLS profile first, then ScraperAPI if a key is configured; individual scrapers may fall back to Playwright. Requests are capped per host and spaced with random delays.

## Stack

- Backend: Python, FastAPI, Pydantic, SQLAlchemy (async) with SQLite, curl-cffi, httpx, BeautifulSoup, Playwright, scikit-learn, NumPy, openpyxl
- Frontend: React, TypeScript, Vite, Tailwind CSS, Recharts, Leaflet
- Deployment files: Docker, Docker Compose, Caddy

## Running locally

Requirements: Python 3.13 and Node.js 20 (the versions used in the Dockerfile).

Backend, from `priceradar/backend`:

```bash
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
playwright install chromium
cp .env.example .env              # set MOCK=true to run on fake data, without network
uvicorn main:app --reload --port 8002
```

Frontend, from `priceradar/frontend`, in a second terminal:

```bash
npm install
npm run dev                       # http://localhost:5173
```

After `npm run build`, FastAPI also serves the compiled app at `http://localhost:8002`.

API keys are optional. `SCRAPERAPI_KEY` enables the second fetch level and `CARTO_API_KEY` enables the dark map tiles; without the latter the map uses OpenStreetMap.

With Docker, from the repository root: copy `.env.deploy.example` to `.env`, fill it in and run `docker compose up -d --build`.

A longer guide in Portuguese, including Windows helper scripts, is in [`COMO-RODAR.md`](COMO-RODAR.md).

## Tests

From `priceradar/backend`:

```bash
python -m pytest tests -q
```

The tests run offline, against fixtures and fake clients. The frontend has no automated tests; `npm run build` type-checks it.

## Limitations

- **Terms of use.** Each portal has its own terms, and some restrict automated collection. Check them before running the scrapers, keep the volume low and do not redistribute collected data. This project is for study and market analysis.
- **Fragile collection.** Scrapers depend on page formats that change without notice, and portals may refuse requests, especially from cloud IP addresses.
- **Asking prices.** Listings show what sellers ask, not what properties sell for.
- **Incomplete data.** Many listings lack a street number, coordinates or development name, so building grouping is partial and some positions are approximated by the neighborhood center.
- **Heuristics.** Deduplication and outlier removal can be wrong in both directions; there is no labeled dataset measuring their accuracy.
- **No user accounts.** The app has no login of its own. Do not expose it to the internet without authentication in front of it (the provided Caddy setup adds basic auth).

## Author

Designed and built by [Nicolas Santos](https://github.com/NicolasDev-web).
