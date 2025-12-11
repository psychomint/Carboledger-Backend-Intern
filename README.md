# Multi-Tenant Architecture (DB-per-Tenant)

### After researching several multi-tenant models, I chose the Database-per-Tenant approach because it provides the strongest data isolation while still using a single shared backend and API.

## How This Approach Works

### When a new tenant signs up, the system automatically creates a separate PostgreSQL database for that tenant.

### All tenant metadata (db name, host, plan, etc.) is stored in a Master Database.

### Each request includes X-Tenant-ID, and the backend dynamically connects to the correct tenant DB.

### All tenants use the same backend code, schema, and APIs — only their databases differ.

## Why I Chose This?

### Maximum data isolation & security
Each tenant’s data is fully separated at the database level.

### Better performance
One tenant cannot affect another since they don’t share a database.

### Scalable
Individual tenant databases can be moved, resized, or optimized independently.

## Cons

More operational overhead (managing DB creation, migrations, etc.)

### This approach is commonly used in enterprise SaaS platforms like Slack because it provides the highest level of isolation and flexibility.

## How to run This
## Clone the Repository

```bash
git clone <your-repo-url>
cd <project-folder>
```
## Run npm install

## Create a .env file in the project root:
```bash
# Master Database
DATABASE_URL="postgresql://postgres:<password>@localhost:5432/masterdb"

# Tenant DB creation credentials
TENANT_DB_USER="postgres"
TENANT_DB_PASSWORD="<password>"
TENANT_DB_HOST="localhost"

# Placeholder for tenant schema (used only at generate time)
DATABASE_URL="postgresql://placeholder"

```

## Run Master DB Migrations
```bash
npx prisma migrate dev --schema=master-db/prisma/schema.prisma
```

## Create Tenant Schema Migrations (One-time Setup)
Before creating tenants, generate migration files for tenant schema:

```bash
# TEMPORARILY point to a real db
DATABASE_URL="postgresql://postgres:<password>@localhost:5432/tenant_dev" \
npx prisma migrate dev --schema=tenant-db/prisma/schema.prisma

```
After migration files are created, you may restore DATABASE_URL to placeholder.

## Start the Server
```bash
npm run dev
```