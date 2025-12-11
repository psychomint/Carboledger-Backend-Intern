import { v4 as uuidv4 } from 'uuid';
import { Client } from 'pg';
import { execSync } from "child_process";
import masterClient from '../master-db/masterClient.js';
// import { Pool } from 'pg';

// const createDatabase = async (name) => {
//     const pool = new Pool();
//     const client = await pool.connect();
//     try {
//         await client.query('BEGIN');
//         const tenantId = uuidv4();
//         const dbName = `${name}_tenant_${tenantId.replace(/-/g, "")}`;

//         // create new database for tenant
//         const adminClient = new Client({
//             user: process.env.TENANT_DB_USER,
//             password: process.env.TENANT_DB_PASSWORD,
//             host: process.env.TENANT_DB_HOST,
//             database: "postgres",
//         });

//         await adminClient.connect();
//         await adminClient.query(`CREATE DATABASE ${dbName}`);
//         await adminClient.end();
//         await client.query('COMMIT');
//     }
//     catch (e) {
//         await client.query('ROLLBACK')
//         throw e;
//     }
//     finally {
//         client.release();
//     }

// }

export const createTenate = async(req, res) => {
    let adminClient;
    let dbName;
    let tenantId;
    try {
        const {name, plan} = req.body;
        if (!name || !plan) {
            return res.status(400).json({ error: "name and plan are required" });
        }
        tenantId = uuidv4();
        dbName = `${name}_tenant_${tenantId.replace(/-/g, "")}`.toLowerCase();

        // create new database for tenant
        adminClient = new Client({
            user: process.env.TENANT_DB_USER,
            password: process.env.TENANT_DB_PASSWORD,
            host: process.env.TENANT_DB_HOST,
            database: "postgres",
        });

        await adminClient.connect();
        await adminClient.query(`CREATE DATABASE ${dbName}`);
        // await adminClient.end();
        execSync(
        `DATABASE_URL="postgresql://${process.env.TENANT_DB_USER}:${process.env.TENANT_DB_PASSWORD}@${process.env.TENANT_DB_HOST}/${dbName}" npx prisma migrate dev --schema=./tenant-db/prisma/schema.prisma --name init`,
        { stdio: "inherit" }
        );

        //store tenant information in masterDB
        const tenant = await masterClient.tenant.create({
            data: {
                id: tenantId,
                name,
                plan,
                db_host: process.env.TENANT_DB_HOST,
                db_name: dbName,
                db_user: process.env.TENANT_DB_USER,
                db_password: process.env.TENANT_DB_PASSWORD,
            },
            });

        delete tenant.db_password;

        res.status(201).json({
            message: "Tenant created",
            tenant
        });
    }
    catch(err) {
        console.log(err);
        console.error("Error during tenant creation:", err);

        // Manual rollback if DB was created but metadata failed
        if (adminClient && dbName) {
            try {
                console.log(`Rolling back — dropping database ${dbName}`);
                await adminClient.query(`DROP DATABASE "${dbName}" WITH (FORCE)`);
            } catch (dropErr) {
                console.error("Failed to drop database after error:", dropErr);
            }
        }
        res.status(500).send({error: "Failed to create new DB"});
    } finally {
        if (adminClient) {
            await adminClient.end();
        }
    }

}
