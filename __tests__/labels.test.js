// @ts-check

import { afterAll, beforeAll, beforeEach, describe, expect, it } from '@jest/globals';
import { eq } from 'drizzle-orm';
import { db } from '../server/db/index.js';
import { labels, users } from '../server/db/schema.js';
import { createLabel } from '../server/lib/labels.js';
import { buildApp } from './helpers/app.js';

/** @type {import('fastify').FastifyInstance} */
let app;

beforeAll(async () => {
  app = await buildApp();
});

afterAll(async () => {
  await app.close();
});

beforeEach(async () => {
  await db.delete(labels);
  await db.delete(users);
});

const encodeForm = (/** @type {Record<string, string>} */ data) =>
  new URLSearchParams(
    Object.entries(data).map(([key, value]) => [`data[${key}]`, value]),
  ).toString();

const postForm = (
  /** @type {string} */ url,
  /** @type {Record<string, string>} */ data,
  /** @type {string | undefined} */ cookie,
) =>
  app.inject({
    method: 'POST',
    url,
    headers: {
      'content-type': 'application/x-www-form-urlencoded',
      ...(cookie ? { cookie } : {}),
    },
    payload: encodeForm(data),
  });

const patchForm = (
  /** @type {string} */ url,
  /** @type {Record<string, string>} */ data,
  /** @type {string | undefined} */ cookie,
) =>
  app.inject({
    method: 'PATCH',
    url,
    headers: {
      'content-type': 'application/x-www-form-urlencoded',
      ...(cookie ? { cookie } : {}),
    },
    payload: encodeForm(data),
  });

const cookiesFrom = (
  /** @type {{ headers: Record<string, string | string[] | undefined> }} */ res,
) => {
  const setCookie = res.headers['set-cookie'] ?? [];
  const rawCookies = Array.isArray(setCookie) ? setCookie : [setCookie];
  return rawCookies.map((cookie) => cookie.split(';')[0]);
};

const mergeCookies = (/** @type {string[]} */ ...headers) => {
  const pairs = new Map();
  headers
    .filter(Boolean)
    .flatMap((header) => header.split('; '))
    .forEach((pair) => {
      const separator = pair.indexOf('=');
      pairs.set(pair.slice(0, separator), pair);
    });
  return [...pairs.values()].join('; ');
};

const registerAndLogin = async (/** @type {Record<string, string>} */ data) => {
  const registerRes = await postForm('/users', data);
  const loginRes = await postForm(
    '/sessions',
    { email: data.email, password: data.password },
    mergeCookies(...cookiesFrom(registerRes)),
  );

  return mergeCookies(...cookiesFrom(registerRes), ...cookiesFrom(loginRes));
};

describe('labels uniqueness', () => {
  it('rejects a duplicate name when creating a label', async () => {
    const cookie = await registerAndLogin({
      email: 'john@example.com',
      password: 'secret123',
    });
    await createLabel({ name: 'urgent' });

    const res = await postForm('/labels', { name: 'urgent' }, cookie);

    expect(res.statusCode).toBe(422);
    expect(res.body).toContain('Метка с таким наименованием уже существует');
    expect(res.body).toContain('value="urgent"');

    const allLabels = await db.query.labels.findMany();
    expect(allLabels).toHaveLength(1);
  });

  it('rejects renaming a label to an existing name', async () => {
    const cookie = await registerAndLogin({
      email: 'john@example.com',
      password: 'secret123',
    });
    const urgent = await createLabel({ name: 'urgent' });
    await createLabel({ name: 'important' });

    const res = await patchForm(`/labels/${urgent.id}`, { name: 'important' }, cookie);

    expect(res.statusCode).toBe(422);
    expect(res.body).toContain('Метка с таким наименованием уже существует');

    const unchanged = await db.query.labels.findFirst({
      where: eq(labels.id, urgent.id),
    });
    expect(unchanged?.name).toBe('urgent');
  });
});
