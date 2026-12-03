# Gallery Grid

[Open the live gallery](https://gallery-grid-theta.vercel.app/)

A Next.js photo gallery with rotating grids, a browsable photo archive, local clocks, and current weather.

## Gallery views

| Route | What it shows |
| --- | --- |
| `/` | The main rotating grid, with a clock and weather. |
| `/small-grid` | A rotating grid of sample images from Picsum. |
| `/cloud-grid` | A rotating grid of 12 photos. Select the clock to open Time Grid, or the weekday to open the photo list. |
| `/time-grid` | A rotating grid of 11 photos and one clock card showing local time, the date, and the weekday. Every 15 seconds the grid can refresh a photo or swap the clock with a photo. |
| `/list` | The paginated combined catalogue in a stable order. |
| `/gallery` | Photos from the configured Cloudinary folder. |

The main, cloud, and time grids draw from the built-in catalogue and the configured Cloudinary folder, without duplicate photos visible at the same time. The list keeps the built-in order and appends Cloudinary photos from newest to oldest. The server caches the Cloudinary catalogue for five minutes. A Cloudinary webhook is optional.

The production service worker caches previously visited pages and Next.js static assets, including the local clock fonts. Remote photos and live weather require a connection to their providers.

## Run locally

Use Node.js 24 LTS and npm.

```sh
npm ci
cp -n .env.example .env.local
npm run dev
```

Open [localhost:3000](http://localhost:3000). Configure integrations in `.env.local`, which Git ignores.

| Variable | Purpose |
| --- | --- |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Credentials for loading the Cloudinary catalogue. The built-in catalogue is available without these credentials. |
| `CLOUDINARY_FOLDER` | Cloudinary folder to read. Defaults to `gallery`. |
| `OPENWEATHER_API_KEY` | Server-side key for current weather and city search. |
| `DEV_ALLOWED_ORIGINS` | Optional comma-separated hostnames or IP addresses for opening the dev server from another device. Use the host portion only and restart the dev server after changing it. |

The weather widget stays mounted during gallery navigation. The browser reuses each city's result for 30 minutes, including across reloads and tabs with the same browser storage. Once an update is due, the widget waits until a weather view is visible. It displays the last available reading if the update fails and waits another 30 minutes before retrying.

Production requests weather directly from OpenWeather and caches successful responses on the server for 30 minutes. In development, when the direct request times out or the provider fails, the dev server can query the live gallery's weather API using only the city name.

## Deploy to Vercel

Import the repository into Vercel and set the Cloudinary and OpenWeather variables for the integrations you want to enable under **Project Settings → Environment Variables**. `DEV_ALLOWED_ORIGINS` is for local development.

Legacy bookmarks redirect to the current routes.

- `/index.html` → `/`
- `/pages/cloud-grid.html` → `/cloud-grid`
- `/pages/list.html` → `/list`
- `/pages/small-grid.html` → `/small-grid`

## Checks

```sh
npm run lint
npm test
npm run build
```

The Node.js test suite covers photo rotation, Time Grid swaps, pagination, Cloudinary catalogue and webhook behavior, the weather API, and the service worker. The tests run without API keys or external requests.
