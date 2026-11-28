# WareTrack

WareTrack is an interactive warehouse operations dashboard with a real-time 3D view of a multi-site logistics campus. Explore simulated truck arrivals, dock activity, forklift work, inventory levels, and shipment progress from one screen.

> **Demo:** WareTrack currently runs on generated simulation data. It is not connected to a warehouse management system, telematics provider, or other live operational data source.

## Screenshots

![WareTrack 3D campus dashboard](screenshots/waretrack-dashboard.png)

*3D warehouse campus with site KPIs, alerts, and the facility map.*

![WareTrack warehouse details](screenshots/waretrack-details.png)

*Selected-site view with live inventory, dock usage, and forklift activity.*

## Features

- Interactive 3D warehouse and logistics campus, with orbit, zoom, and selectable facilities, trucks, and forklifts.
- Five warehouse sites with live inventory, dock, and fleet summaries.
- Truck and forklift activity simulated on a two-second update cycle.
- Shipment status and estimated delivery progress.
- Search for trucks, forklifts, shipments, or sites.
- Capacity, low-stock, battery, and dock-wait alerts, including acknowledgement.
- Responsive layout with mobile navigation and light/dark system theme support.
- JSON REST API and a WebSocket stream for state updates.

## Requirements

- Node.js 18 or newer
- npm

## Run locally

From the project root:

```bash
npm run install:all
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The development command starts the API on port `3001` and the Vite client on port `5173`; Vite proxies API and WebSocket requests to the server.

To create and serve a production client build:

```bash
npm run build
npm start
```

The production server runs on port `3001` by default. Set the `PORT` environment variable to use a different port.

## How to use

- Choose a warehouse site from the chips in the header.
- Drag the 3D view to orbit; use the on-screen controls to zoom, rotate, or reset the camera.
- Select a truck, forklift, or facility in the scene to inspect its details.
- Switch between Trucks, Docks, and Forklifts in the fleet panel.
- Search by a truck ID, forklift ID, shipment ID, warehouse ID, or site name. Press Enter to select a result.
- Open Alerts to review and acknowledge current alerts.

## API

The Express API exposes:

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/state` | Current sites, docks, trucks, shipments, forklifts, inventory, and alerts |
| `GET` | `/api/sites` | Warehouse site summaries |
| `GET` | `/api/trucks/:id` | A truck and its associated shipment |
| `POST` | `/api/alerts/:id/ack` | Acknowledge an alert |
| WebSocket | `/ws` | Initial state and live state snapshots |

The simulator and API are implemented in `server/index.js`. Replace the simulation step with an authorized WMS or telematics integration before using real operational data.

## Project structure

```text
client/
  src/
    App.jsx       Dashboard UI and live data interactions
    Scene.jsx     Three.js warehouse and campus visualization
    styles.css    Responsive dashboard styling
  index.html
  vite.config.js  Vite development server and API/WebSocket proxy
server/
  index.js        Express API, WebSocket server, and demo simulation
```

## Technology

- React 18 and Vite
- Three.js with React Three Fiber and Drei
- Node.js, Express, and `ws`

## License

No license has been specified yet. Unless a license is added, standard copyright restrictions apply.
