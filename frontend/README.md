# Frontend

Angular 22 standalone components, TypeScript 6, signals, services, lazy routes, template-driven forms, and plain CSS. No component library or global Angular CLI is required.

## Run

1. Install Node 24.15+ (24.x) / npm 11+; use the root `.nvmrc` with nvm if available.
2. Start PostgreSQL and Spring Boot using the [root README](../README.md).
3. In this directory run `npm ci`, then `npm start`.
4. Open **http://localhost:4200**.

`proxy.conf.json` forwards `/api` to `http://localhost:8080`. Use relative `/api` URLs to retain Angular's automatic XSRF header. If you change the backend port, update the proxy and restart Angular.

## Commands

```bash
npm run build          # Strict production compilation; output: dist/mystreet/browser
npm run lint           # TypeScript ESLint
npm test               # Five pure cart unit tests
npm run format         # Prettier for frontend source/config
npx playwright install --with-deps chromium
npm run test:e2e        # Running API + UI required; real local database is modified
```

The production output needs an HTTP server with Angular route fallback and a same-origin `/api` reverse proxy. The supported end-to-end localhost workflow is `npm start`; simply opening the build's index file is insufficient.

## Routes

| URL | Page | Access |
| --- | --- | --- |
| `/` | Catalog, search, brand/size filters, pagination | Public |
| `/products/:id` | Product details and size selection | Public |
| `/cart` | Persistent bag and quantities | Public |
| `/login`, `/register` | Account forms; checkout return URL | Public |
| `/checkout` | Shipping, mock payment, order summary | Signed in |
| `/orders`, `/orders/:id` | History, details and confirmation | Signed in, owner only on API |
| `/admin/products` | Product CRUD table/editor | Admin |
| `/forbidden`, unmatched routes | Clear access/not-found states | Public |

## State and UI decisions

- `AuthService`: fetches CSRF and the current session before routing, stores user data in a signal, registers/logs in, and logs out through the API. It stores no password or authentication token in localStorage.
- `CartService`: owns the bag signal, uses `mystreet.cart.v1` localStorage, validates restored data, computes totals in cents, and refreshes prices/availability before checkout. Local prices are estimates; the backend calculates the final total.
- `ApiService`: typed product/order HTTP calls and friendly error messages.
- Page components: own loading/error/form state and use shared services. `ProductImageComponent` supplies a local image fallback.
- Catalog filters are reflected in URL query parameters; browser Back restores them. Brand and size filtering are also available directly on the API.
- Auth redirects preserve the checkout return URL. A native confirmation dialog traps focus for admin deletion. Labels, keyboard focus indicators, a skip link, live status messages, semantic tables and reduced-motion styles support accessibility.
- Cart localStorage is device/browser-scoped, shared by accounts using the same browser. Logout deliberately keeps the bag; it contains no shipping/payment details. Storage failures show a warning.
- Default images and licensed fonts are bundled under `public`; no remote runtime asset request is needed. External images entered by an admin remain external.

[Design specification](../docs/DESIGN.md) · [Architecture](../docs/ARCHITECTURE.md)
