# PDF requirements traceability

Source: **MyStreeT (Foundation) Capstone Project For Certification.pdf**, all 11 pages. Section numbering below follows the original (which skips some numbers in its contents). Required application scope and the three optional stretch goals are implemented. Human process activities are called out separately rather than falsely marked as completed.

| PDF section / requirement | Implementation | Verification / reference |
| --- | --- | --- |
| Purpose, §1 About Us, §2 problem | Sneaker storefront, product discovery and complete mock checkout; About Us copy in catalog/footer | Browser shopping test; root README |
| §3 guest/user | Public catalog/detail/bag; authentication required for checkout/orders | Angular guards; API 401 tests; browser redirect test |
| §3 simple admin flag | `users.is_admin`; registrations default false; initial admin seed; no role/permission tables | `AuthService`, `AdminSeed`, privilege injection/403 tests |
| §3 frontend flag | User signal stores safe session DTO; admin link hidden; admin route guard | Browser customer forbidden-page test |
| §4A register/login/logout | BCrypt, persisted session cookie, CSRF, explicit logout | Unit/integration/browser tests; README credentials |
| §4B catalog name/price/thumbnail | Eight seeded products; bundled images; fallback images | Catalog/browser tests; V2 SQL |
| §4B brand + size filters | Combined client filters and `/api/products?brand=&size=` | Service and API filter tests; browser filter test |
| §4B detail description/price/sizes/image | Product detail page with explicit size choice | Browser add-to-bag flow |
| §4C add/remove/update quantity | Bag service merges product+size lines; controls update totals | Browser quantity persistence; cart unit tests; manual bag removal |
| §4C cart calculation/persistence | Integer-cent display total, validated localStorage, empty state | Five cart unit tests; mobile empty state; refresh test |
| §4D shipping address | Required full name/street/city/region/postal/country; optional apartment; formatting and API length validation | Browser form submission; validation tests |
| §4D mock payment | Cash on Delivery or Mock UPI radio controls; `MOCK` API alias; no real charge | Browser Mock UPI, unit COD, Postman MOCK workflow |
| §4D placed order | Atomic creation with status `PLACED`, ID and item summary | API and browser checkout tests |
| §4E admin product CRUD | Name, brand, description, price, sizes, stock, image URL; create/read/update/soft-delete | Admin API tests and browser CRUD |
| §4E inventory decrement | Shared per-product stock; decrement inside locked transaction | PostgreSQL 10-request stock race; rollback tests |
| §5 all seven happy-path flows | Browse → detail → bag → auth → checkout → confirmation; separate admin flow | Three Playwright tests |
| §7 Angular services/components + routing | Standalone lazy routes, typed services, signals, forms | Production build / ESLint |
| §7 Spring controllers/services/JPA | Separated controllers, DTOs, services, entities and repositories | Backend package/tests; architecture reference |
| §7 PostgreSQL, optional H2 | PostgreSQL default/prod; H2 dev/tests; Flyway scripts | Actual PostgreSQL smoke; repository H2 suite |
| §7 authentication choice/trade-offs | Session cookie; documented CSRF and restart/expiry behavior | backend README / architecture |
| §7 localhost deployment | Three-terminal database → API → Angular workflow | Native PostgreSQL/local API/browser verification |
| §8 stack | Angular/TypeScript, HTML/CSS, Java 21, Spring Web/Data/Validation, PostgreSQL, JUnit 5/Mockito | Lockfile and Maven POM |
| §8 tools/practices | Git workflow guidance, Swagger, Postman, AI provenance, staged delivery checklist | Root README; API and testing guides |
| §9 data relationships | User 1:M Order, Order 1:M OrderItem, Product 1:M OrderItem; `sizes_csv` | V1 SQL, entity mappings, repository tests |
| §10 auth API | Register 201; login 200; logout 204; extra `/me` and `/csrf` support routes | API tests; OpenAPI; Postman |
| §10 products API | GET list/detail, admin POST/PUT/DELETE | API/browser CRUD tests |
| §10 orders API | POST, GET mine, GET owner detail | API/browser tests; owner isolation check |
| §10 error format | `timestamp`, `path`, `error`, `message`; security/validation/business/fallback errors | Structured error assertions |
| §11 API <1s locally | Lightweight API; measured concurrent reads/checkouts | `scripts/smoke-test.py`; TESTING.md |
| §11 page <5s locally | Lazy routes; small initial bundle; local fonts/images | Browser paint measurement; TESTING.md |
| §11 availability | Best effort, local machine/process lifetime | Root README restart instructions |
| §11 password/input security | BCrypt, Bean Validation, admin/owner server checks, CSRF; no trusted client prices | Security/validation tests |
| §11 5–10 concurrent requests | Ten simultaneous reads and ten checkout attempts against one stock unit | Python smoke script; one placed/nine conflicts |
| §11 friendly errors | Alerts, loading/empty states, retry controls, structured API messages | UI inspection and failure paths |
| §11 console logging | Method/path/status/duration; no body/credential logging | `RequestLogging` |
| §11 setup/seed/run/OpenAPI docs | Root and component READMEs, migrations, Swagger, static OpenAPI snapshot | Links in root README |
| §12 service/repository JUnit/Mockito | Five Mockito service tests, three repository tests, fourteen HTTP integration tests | `mvn verify` |
| §12 >=60% method coverage | JaCoCo gate at 0.60; measured 96.67% | `target/site/jacoco/index.html` |
| §12 manual API/Postman/Swagger | Executable collection; live Swagger; curl/API smoke | API docs and testing evidence |
| §12 optional frontend tests | Five cart utility tests | `npm test` |
| §12 no e2e required | Three additional automated browser workflows included | `npm run test:e2e` |
| §13 service/DTO/code-quality basics | Separated responsibilities, transaction boundaries, formatted source, strict TS | Build/lint/unit checks |
| §13 branch/review practices | Recommended `feature/*` → review → main, described below | Human review/merge not performed by this task |
| §13 dependency scope | No UI component framework or payment SDK; lockfile and compatible patches | `npm audit`; Maven dependency management |
| §13 endpoint docs/Postman | Generated + checked-in OpenAPI, API guide, collection | docs directory |
| §14 three-sprint delivery plan | Foundations/catalog, auth/cart, checkout/admin/testing implemented | Completed functional scope above; not a claim of actual ceremonies |
| §15 acceptance criteria | Seed >=8, filters, auth refresh, persistent bag, totals, empty state, checkout/order ID, admin restrictions/create | API + browser + cart tests |
| §16 sample seed | Air Max 90 and Ultraboost plus six additional models; real admin hash | V2 SQL; AdminSeed |
| §17 wireframes | Grid/detail/bag/shipping form/admin table+editor | Responsive Angular pages; DESIGN.md |
| §18 four user stories | Discovery, bag editing, mock checkout, catalog administration | Browser workflows and manual checklist |
| §19 DoR | Acceptance criteria mapped, API/schema defined, design strategy documented | This matrix, API.md, DESIGN.md |
| §19 DoD technical | Compiles, service tests, UI/API checks, lint, documentation | TESTING.md |
| §19 DoD human review/merge | External maintainer/mentor review and merge still required | No peer-review or merge claim is made |
| §20 evaluation rubric | Frontend/backend/SQL/tests/docs evidence; AI assistance and original prompt cited | Root README and linked docs |
| §22 optional pagination | Eight products per catalog page with URL-preserved page and reset on filtering | Admin browser test creates ninth product and checks pagination |
| §22 optional search | Case-insensitive name/brand search | Browser and service tests |
| §22 optional address formatting | Separate autocomplete-enabled fields, postal validation, trimmed formatted address | Checkout/browser test |
| §23 run order/profiles | Database → backend (automatic seed) → frontend; dev H2/prod PostgreSQL | Root README |

## Repository process handoff

The application is ready for maintainer review. For the PDF's suggested Git exercise, use a `feature/*` branch, review the diff and test evidence with a peer/mentor, open a pull request, and merge after approval. No hosted PR or merge was requested, so this implementation does not claim those human workflow steps are complete. The source PDF and pre-existing environment configuration remain intact.
