import { PrismaClient } from "@prisma/client";

const masterClient = new PrismaClient({
    log: ["query"],
});

export default masterClient;
