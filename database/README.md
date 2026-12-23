# PostgreSQL

## Start and connect

Recommended, from the repository root:

```bash
docker compose up -d --wait db
docker compose exec db psql -U mystreet -d mystreet
```

Alternatively start a local PostgreSQL 16/17 service and run `psql -U postgres -h localhost -f database/create-database.sql` once. It creates the role and database; it is a provisioning script, not a repeatable migration. The default local password is `mystreet_local`.

Backend connection: `jdbc:postgresql://localhost:5432/mystreet`, user `mystreet`, password `mystreet_local`. Override with `DB_URL`, `DB_USER`, `DB_PASSWORD`. Start Spring Boot to apply migrations. All tables/data persist in PostgreSQL; H2 is only the optional temporary profile and automated-test database.

## Versioned scripts

- [V1__schema.sql](../backend/src/main/resources/db/migration/V1__schema.sql): users, product, orders and order_item, foreign keys, checks and lookup indexes.
- [V2__seed_catalog.sql](../backend/src/main/resources/db/migration/V2__seed_catalog.sql): eight products across Nike, Adidas, New Balance, Converse, Vans, Reebok, Puma and ASICS.
- [create-database.sql](create-database.sql): initial PostgreSQL role/database provisioning.
- [queries.sql](queries.sql): commented CRUD examples and inspection queries.

Flyway owns the schema history. Do not manually apply V1/V2 before starting the backend: Flyway applies them once and verifies their checksums. Add V3, V4, etc. for future changes rather than editing migrations already applied to a retained database.

`AdminSeed` creates the initial admin through JPA with a real BCrypt hash. Unlike the PDF's `$2a$10$hash_here` placeholder, it produces a usable login. Configure the seed password before first startup; it never overwrites an existing account.

## Model

```mermaid
erDiagram
    users ||--o{ orders : places
    orders ||--|{ order_item : contains
    product ||--o{ order_item : referenced_by
```

UUIDs identify all records. Money uses `NUMERIC(12,2)` / `BigDecimal`. Timestamps use time zone-aware types. Sizes use a simple comma-separated string as suggested in the PDF, exposed as an array in JSON. Stock is an integer shared across sizes.

Product deletion is soft (`deleted=true`), so foreign keys remain valid and order history stays readable. Order items snapshot the name, image URL and unit price. Users and orders have create/read workflows only; deleting accounts or modifying placed orders is outside the PDF's scope.

Checkout acquires pessimistic product row locks in UUID order inside one transaction. It validates sizes, decrements stock, creates the order and its items, or rolls everything back. Stable lock ordering avoids multi-product deadlocks. Check constraints provide another guard against negative inventory and invalid totals.

## Inspect data

```sql
SELECT name, brand, price, sizes_csv, stock_qty FROM product WHERE NOT deleted ORDER BY name;
SELECT email, is_admin, created_at FROM users ORDER BY created_at;
SELECT id, status, payment_mode, total, created_at FROM orders ORDER BY created_at DESC;
SELECT order_id, name, size, quantity, unit_price FROM order_item;
SELECT version, description, success FROM flyway_schema_history ORDER BY installed_rank;
```

See the root README for intentional reset instructions. Database passwords, authentication and schema changes for any public deployment require separate production configuration; this project targets localhost.
