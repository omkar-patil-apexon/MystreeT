# Repository commands

There are no pre-existing Ona application tasks/services in this repository. These commands use the same localhost workflows on any development machine.

- `./scripts/start-backend.sh`: start Spring Boot against PostgreSQL (database must be running).
- `./scripts/start-frontend.sh`: start the Angular development server (`npm ci` must have completed in `frontend`).
- `./scripts/check.sh`: backend verification, frontend build/lint/unit tests. Does not start servers or modify PostgreSQL.
- `python3 scripts/smoke-test.py`: test a running API including ten concurrent read/order requests. It creates test users/orders and soft-deletes its own product. Requires Python 3, with no third-party Python dependencies. Optional `API_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` environment overrides.

For Windows without Bash, run the underlying Maven/npm commands from the root README in separate PowerShell windows.
