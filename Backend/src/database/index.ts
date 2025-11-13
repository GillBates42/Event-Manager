import { drizzle } from "drizzle-orm/node-postgres";

import { ENV } from "../config/env.config";
import { databaseSchema } from "./schema";

export const db = drizzle({
  connection: ENV.DATABASE_URL,
  schema: databaseSchema,
  casing: "snake_case",
});

export type Database = typeof db;

/*
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema.js";
import "dotenv/config";

const connectionString = process.env["DATABASE_URL"];
if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}
const pool = new Pool({ connectionString });
export const db = drizzle(pool, { schema });

export type DB = typeof db;
export { schema };
*/
