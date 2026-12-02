# Digital Heroes client

React 19 and Vite frontend for the Digital Heroes golf-and-charity platform.

## Run locally

From the repository root, install the server and client dependencies with `npm ci` in each folder, copy `client/.env.example` to `client/.env`, and set up `server/.env` using the root README. Then run:

```bash
cd server && npm run dev
```

In another terminal:

```bash
cd client && npm run dev
```

The client uses `/api` by default, and Vite proxies API and upload requests to `http://localhost:5000`. Override `VITE_API_URL` with the deployed backend URL ending in `/api` for production.

## Scripts

- `npm run dev` — start Vite with hot reload
- `npm run build` — create the production bundle in `dist/`
- `npm run preview` — preview the production bundle locally
- `npm run lint` — run ESLint
