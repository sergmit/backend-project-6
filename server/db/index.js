// @ts-check

import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { getConnectionString } from "./connection.js";
import * as schema from "./schema.js";

// Схема передаётся клиенту целиком: без неё не работает `db.query`, то есть
// выборка со связями (`with: { status: true }`).
const pool = new pg.Pool({ connectionString: getConnectionString() });

export const db = drizzle({ client: pool, schema });
