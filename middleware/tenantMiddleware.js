import masterClient from "../master-db/masterClient.js";
import getTenantDB from "../tenant-db/tenantConnectionManager.js";

async function tenantMiddleware(req, res, next) {
  try {
    const tenantId = req.header("X-Tenant-ID");

    if (!tenantId) {
      return res.status(400).json({ error: "Missing X-Tenant-ID header" });
    }

    // tenant info from masterDB
    const tenant = await masterClient.tenant.findUnique({
      where: { id: tenantId }
    });

    if (!tenant) {
      return res.status(404).json({ error: "Tenant not found" });
    }

    // make connection with tenantDB
    const tenantDB = await getTenantDB(tenant);

    console.log("Tenant :", tenant);
    // console.log("Models available:", Object.keys(tenantDB));

    // attach to request for further use
    req.db = tenantDB;
    req.tenant = tenant;


    next();
  } catch (err) {
    console.error("Tenant middleware error:", err);
    res.status(500).json({ error: "Failed to initialize tenant context" });
  }
}

export default tenantMiddleware;
