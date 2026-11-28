// @ts-check

const connection = process.env.DATABASE_URL ? new URL(process.env.DATABASE_URL) : null;

export const testEnv = {
  DATABASE_HOST: connection?.hostname ?? process.env.DATABASE_HOST ?? 'localhost',
  DATABASE_PORT: connection?.port ?? process.env.DATABASE_PORT ?? '5432',
  DATABASE_USER: connection?.username || process.env.DATABASE_USER || 'postgres',
  DATABASE_PASSWORD: connection?.password || process.env.DATABASE_PASSWORD || 'postgres',
  DATABASE_NAME: 'app_test',
  SESSION_KEY: 'test_session_key_0123456789abcdef0123456789abcdef0123456789abcdef',
};

testEnv.DATABASE_URL = `postgres://${encodeURIComponent(testEnv.DATABASE_USER)}:${encodeURIComponent(testEnv.DATABASE_PASSWORD)}@${testEnv.DATABASE_HOST}:${testEnv.DATABASE_PORT}/${testEnv.DATABASE_NAME}`;

Object.assign(process.env, testEnv);
