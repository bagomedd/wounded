Вот исправленный и улучшенный вариант README.md:

## Npm Commands (npm run *)

### Container Management
* **docker:test** – Stop, rebuild, and start the test database container (auth-db). Required for integration and e2e tests.
* **docker:test:up** – Start the test database container without stopping or rebuilding it.
* **docker:test:full** – Stop, rebuild, and start both the test database and backend containers. Useful for manual testing.
* **docker:test:psql** – Open psql shell inside the test database container (auth-db).
* **docker:prod** – Stop, rebuild, and start production containers (database + backend). **Not recommended for development.**
* **docker:prod:psql** – Open psql shell inside the production database container (auth-db).

### Testing Scenarios
* **test:e2e** – Run end-to-end tests from `/test/e2e/*.ts`.  
  ⚠️ *Make sure the test Docker containers are running.*
* **test:integration** – Run integration tests from `/test/integration.ts`.  
  ⚠️ *Requires the test Docker containers to be up.*
* **test:unit** – Run unit tests from `/test/unit/*.ts`.

### TypeORM Migrations
* **migration:generate** – Generate a new migration based on entity changes.
* **migration:run** – Run migrations in the production container.  
  ⚠️ *Avoid running this manually.*
* **migration:generate:test** – Generate a migration using the test environment configuration (`.env.local`).
* **migration:run:local** – Run migrations from the terminal for the test database.  
  ⚠️ *Requires the test container to be running.*
* **migration:run:test** – Run migrations inside the test container.  
  ⚠️ *For internal use only; avoid manual execution.*