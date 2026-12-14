# Drone flight check map

Click where you plan to fly a drone and see the Temporary Flight Restrictions (TFRs) active at or near that spot right now: inside or how far away, type, floor and ceiling, start and end times, and a link to the official notice. A Next.js + Leaflet starter for drone apps, flight-planning tools and operator dashboards.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Ftensorust-ai%2Fdrone-flight-check-map&project-name=drone-flight-check-map&repository-name=drone-flight-check-map)
[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/tensorust-ai/drone-flight-check-map)
[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/tensorust-ai/drone-flight-check-map)
[![Run on Replit](https://replit.com/badge/github/tensorust-ai/drone-flight-check-map)](https://replit.com/github/tensorust-ai/drone-flight-check-map)
[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/tensorust-ai/drone-flight-check-map)

Live demo: https://drone-flight-check-map.vercel.app

## What it does

- Click the map or use your location; pick a search radius (3 to 50 nm).
- The verdict comes back as **inside an active TFR**, **inside a TFR not active now**, **TFRs nearby** or **no TFRs in range**, with each TFR listed once (closest area first).
- `GET /api/check?lat=38.8977&lon=-77.0365&radius_nm=10` returns the same answer as JSON for your own app or a pre-flight script.
- If the check cannot run, the API answers `502` with no verdict. It never shows "clear" on a failure.

Free, no key, no account.

## Optional: full airspace check

TFRs are one part of the airspace picture. Set `UAS_PRO_KEY` (a [UAS Pro](https://uas.tensorust.com/?channel=github-starter&utm_source=drone-flight-check-map) key) and every click also checks controlled airspace and LAANC ceilings, special use and national defense airspace, and stadium restrictions at that point. UAS Pro also covers whole flight tracks, Remote ID spoof detection and Part 89 compliance reports.

## Run it locally

```sh
npm install
npm run dev     # http://localhost:3000
npm test
```

| Variable | Required | What it does |
|---|---|---|
| `UAS_PRO_KEY` | no | Adds the full airspace check to every click. |
| `TENSORUST_CHANNEL` | no | Overrides the tag on upgrade links (by default the host you deployed to). |

Not for navigation: get an official briefing before every flight. Map tiles © OpenStreetMap contributors; for production traffic use your own tile provider. MIT licence.
