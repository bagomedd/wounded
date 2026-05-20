"migration:generate": "npm run typeorm -- migration:generate src/migrations/Init",
"migration:run": "npm run typeorm -- migration:run",
"migration:revert": "npm run typeorm -- migration:revert",
"migration:run:test": "npm run typeorm migration:run -- -d src/database/data-source.ts",
"migration:generate:test": "npx ts-node -r tsconfig-paths/register ./node_modules/typeorm/cli.js migration:generate src/database/migrations -d src/database/data-source.ts"
