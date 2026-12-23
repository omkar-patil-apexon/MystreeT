# Architecture and code reference

```mermaid
flowchart LR
    Browser[Angular routes and components] --> State[AuthService / CartService / ApiService]
    State -->|same-origin /api proxy| Web[Spring REST controllers + validation]
    Web --> Security[Session cookie + CSRF + admin flag]
    Web --> Services[Auth / Product / Order services]
    Services --> JPA[Spring Data repositories]
    JPA --> DB[(PostgreSQL)]
    Flyway[Versioned SQL + startup admin seed] --> DB
    State --> Bag[Browser localStorage bag]
```

## Backend method reference

| Method | Inputs | Result / behavior |
| --- | --- | --- |
| `AuthService.register` | Validated email/password DTO | Normalizes email, rejects duplicates, BCrypt-hashes the password, inserts ordinary user, returns safe user DTO. |
| `AuthService.login` | Email/password DTO | Verifies stored hash and returns authenticated user to the controller; invalid credentials produce 401. |
| `AuthService.current` | Authenticated UUID string | Loads the database user or rejects an invalid session. |
| `AuthService.requireAdmin` | Authenticated UUID string | Checks the database flag; returns normally for admin, otherwise 403. |
| `ProductService.list` | Optional brand, size, search query | Returns active product DTOs matching all supplied filters. Size comparison uses full comma-separated elements. |
| `ProductService.get` | Product UUID | Returns active product DTO or 404. |
| `ProductService.create/update` | Validated product DTO, UUID for update | Persists product details; update locks the row to serialize with checkout. Controllers require admin. |
| `ProductService.delete` | Product UUID | Locks and marks the product deleted, preserving historical references. |
| `OrderService.place` | Current user UUID, items/address/payment DTO | Locks products in stable order, checks availability, uses stored prices, decrements stock and saves order/items in one transaction. Returns an order snapshot DTO. |
| `OrderService.mine/get` | Current user UUID, order UUID for detail | Returns only orders owned by that user. |
| `AdminSeed.run` | Configured admin email/password | Inserts a missing admin with a real password hash; repeat startup does not alter accounts. |
| `Api.*.of` | Managed entity | Creates a response DTO, excluding secrets and avoiding recursive entity serialization. |

Example: `ProductService.list("Nike", "9", "air")` returns only active Nike products whose available size list includes `9` and whose brand/name contains `air`. Controller input validation runs before invoking mutating service methods.

Repositories extend `JpaRepository` for persistence. `ProductRepository.lockById` uses `PESSIMISTIC_WRITE`; order repository queries include the owner's UUID. Hibernate's `ddl-auto=validate` checks the schema created by Flyway. `open-in-view=false` keeps entity loading in the service transaction; services convert order graphs to DTOs before returning.

## Frontend method reference

| Method / state | Inputs | Result / behavior |
| --- | --- | --- |
| `AuthService.initialize` | None | Gets CSRF and current session before routing; anonymous users remain guests. |
| `AuthService.login` | Email, password, optional register flag | Optionally registers, then creates the backend session and updates the user signal. |
| `AuthService.logout` | None | Invalidates backend session, clears user signal, refreshes CSRF cookie. |
| `CartService.add` | Product, selected size | Validates size/aggregate local stock, merges matching lines, persists bag. |
| `CartService.update/remove/clear` | Cart item and quantity as applicable | Updates signals and localStorage; totals recompute immediately. |
| `CartService.refresh` | None | Fetches current products, refreshes prices and stock, flags unavailable sizes/products. |
| `cartTotal` | Cart-item array | Computes display total with integer-cent arithmetic; empty bag returns zero. |
| `restoreCart` | Raw localStorage JSON or null | Safely restores supported items, rejecting malformed values, unsafe URLs and duplicate lines. |
| `ApiService.placeOrder` | Product IDs, selected sizes, quantities, address, payment | Posts to the backend; no client price is sent. |
| `errorMessage` | Unknown error | Extracts structured API messages or a useful connection/general fallback. |

Example: `cart.add(product, '9')` adds one pair in size 9. Calling `cart.update(item, 2)` changes that line to two pairs if the aggregate product quantity remains within stock. The server remains authoritative even when localStorage has been edited.

## Scope and trade-offs

A single Spring Boot app and database are sufficient for localhost. Sessions are in memory; a restart requires sign-in again. Product sizes are a CSV and inventory is per product, not per size. Product deletions preserve historical records. Prices are USD; mock payment means no gateway, refunds or notifications. No account recovery, delivery tracking, cancellation, full RBAC, analytics or payment credentials are introduced because the PDF excludes advanced account/payment features.

Catalog filtering is done in memory for eight demo products (on both the small API list and client state). The UI paginates eight products at a time and preserves the page in the URL. Server pagination/indexed filtering would be the next step for a large catalog. Transactional locking prevents overselling; durable payment idempotency is unnecessary for this mock-only scope but would be required for a real payment integration.
