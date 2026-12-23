# API contract

Base URL: `http://localhost:8080`. JSON bodies, UUID IDs, ISO-8601 timestamps, USD decimal prices, US shoe sizes represented as strings. OpenAPI is generated at `/v3/api-docs`; interactive Swagger is at `/swagger-ui/index.html`. Import `MyStreeT.postman_collection.json` into Postman for an ordered demo workflow.

## Session and CSRF

First `GET /api/auth/csrf`. Preserve cookies, and send the returned `token` as `X-XSRF-TOKEN` for every POST/PUT/DELETE, including registration/login/logout. Login sets an HttpOnly `JSESSIONID`. Swagger's CSRF support reads the token cookie after the initial GET; the supplied Postman collection fetches a token automatically before each mutation. No Authorization bearer header is used.

Example with curl (POSIX shell):

```bash
curl -c cookies.txt http://localhost:8080/api/auth/csrf
# Copy the returned token into the following header value.
curl -b cookies.txt -c cookies.txt -H 'Content-Type: application/json' \
  -H 'X-XSRF-TOKEN: PASTE_TOKEN_HERE' \
  -d '{"email":"admin@mystreet.com","password":"AdminLocal123!"}' \
  http://localhost:8080/api/auth/login
curl -b cookies.txt http://localhost:8080/api/auth/me
```

Use a fresh token after logout. Do not commit cookie files; delete your local `cookies.txt` after testing.

## Routes

| Method | Route | Access | Success |
| --- | --- | --- | --- |
| GET | `/api/auth/csrf` | Public | 200 `{token}` + XSRF cookie |
| POST | `/api/auth/register` | Public + CSRF | 201 safe user DTO |
| POST | `/api/auth/login` | Public + CSRF | 200 safe user DTO + session cookie |
| POST | `/api/auth/logout` | CSRF | 204, invalidates session |
| GET | `/api/auth/me` | Signed in | 200 safe user DTO |
| GET | `/api/products?brand=Nike&size=9&q=air` | Public | 200 product array; filters optional and combined |
| GET | `/api/products/{id}` | Public | 200 product |
| POST | `/api/products` | Admin + CSRF | 201 created product |
| PUT | `/api/products/{id}` | Admin + CSRF | 200 updated product |
| DELETE | `/api/products/{id}` | Admin + CSRF | 204; removed from catalog |
| POST | `/api/orders` | Signed in + CSRF | 201 order with status `PLACED` |
| GET | `/api/orders/mine` | Signed in | 200 own orders, newest first |
| GET | `/api/orders/{id}` | Signed in, owner | 200 own order; 404 for another owner's order |

Register/login body: `{"email":"you@example.com","password":"Password123!"}`. Email is case-normalized. Password: 8–72 characters, at most 72 UTF-8 bytes. Response: `{"id":"uuid","email":"you@example.com","isAdmin":false}`. Registration does not create a session; the frontend immediately follows it with login.

Product create/update body:

```json
{
  "name": "Everyday Sneaker",
  "brand": "MyStreeT",
  "description": "An easy pair for everyday movement.",
  "price": 99.99,
  "imageUrl": "/images/air.svg",
  "sizes": ["7", "8", "9", "9.5", "10"],
  "stockQty": 25
}
```

Product response adds `id`. Price must be 0.01–999999.99 with at most two decimals; stock is 0–1000000. Name, brand, description, image and at least one size are required. Images must be HTTP(S) URLs or a `/images/filename` path. Sizes use whole/half US size strings. Update replaces all mutable product fields.

Order request:

```json
{
  "items": [
    {"productId":"00000000-0000-0000-0000-000000000001","size":"9","quantity":1}
  ],
  "shippingAddress":"Alex Street, 10 Green Street, Boston, MA, 02110, USA",
  "paymentMode":"MOCK_UPI"
}
```

The UI collects full name, street, optional apartment, city, region, postal code and country, and formats them into the required address string. The API accepts a nonblank address of 15–2000 characters. Payment modes: `COD`, `MOCK_UPI`, or the PDF-compatible alias `MOCK`. All are simulated successes after stock/input validation. Items: 1–100 lines, quantity 1–99 per line. The client never supplies price, user ID, total, status, or admin privileges.

Order response:

```json
{
  "id":"order-uuid",
  "status":"PLACED",
  "shippingAddress":"Alex Street, 10 Green Street, Boston, MA, 02110, USA",
  "paymentMode":"MOCK_UPI",
  "total":119.99,
  "createdAt":"2026-12-17T12:00:00Z",
  "items":[{"productId":"product-uuid","name":"Air Max 90","imageUrl":"/images/air.svg","size":"9","quantity":1,"unitPrice":119.99}]
}
```

## Errors

```json
{
  "timestamp":"2026-12-17T12:00:00Z",
  "path":"/api/orders",
  "error":"VALIDATION_ERROR",
  "message":"shippingAddress must not be blank"
}
```

400: malformed/invalid input or unavailable size. 401: missing session or invalid credentials. 403: non-admin mutation or missing/invalid CSRF. 404: unavailable product/order/endpoint. 409: duplicate email, insufficient stock, or removed product during checkout. 500: generic failure without internal details. Unsupported methods/media types also receive structured errors.

Unknown JSON fields are rejected to prevent accidental reliance on ignored price/admin/status fields. Failed checkout transactions leave stock and orders unchanged.
