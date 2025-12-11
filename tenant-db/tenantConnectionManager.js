import { PrismaClient } from "../tenantClientGenerated/index.js";

// Cache to avoid reconnecting again and again
const connectionCache = {};

/**
 * Returns a Prisma client connected to a specific tenant DB.
 */
async function getTenantDB(tenant) {
  try {
    // If tenant connection already exists → reuse it
    if (connectionCache[tenant.id]) {
      return connectionCache[tenant.id];
    }

    // Build tenant DB URL dynamically
    const dbUrl = `postgresql://${tenant.db_user}:${tenant.db_password}@${tenant.db_host}/${tenant.db_name}`;

    // Create Prisma client for this tenant
    const prisma = new PrismaClient({
      datasources: {
        db: { url: dbUrl },
      },
    });

    // Cache connection
    connectionCache[tenant.id] = prisma;

    return prisma;
  } catch (err) {
    console.error("❌ Tenant DB connection error:", err);
    throw new Error("Failed to connect to tenant database");
  }
}

export default getTenantDB;
