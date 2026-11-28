// @ts-check

import { defineConfig } from 'drizzle-kit';
import { getConnectionString } from './server/db/connection.js';

export default defineConfig({
  schema: './server/db/schema.js',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: getConnectionString(),
  },
});
