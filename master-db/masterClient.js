import { PrismaClient } from "../masterClientGenerated/index.js";

const masterClient = new PrismaClient({
    log: ["query"],
});

export default masterClient;
