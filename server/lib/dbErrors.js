// @ts-check

/**
 * @typedef {{ code?: unknown, cause?: { code?: unknown } }} DbErrorShape
 */

/**
 * Drizzle wraps driver errors in a generic Error, keeping the PostgreSQL
 * error (and its `code`) in `cause`.
 * @param {unknown} err
 * @returns {string | undefined}
 */
export const getDbErrorCode = (err) => {
  /** @type {DbErrorShape | null} */
  const error = err && typeof err === 'object' ? /** @type {DbErrorShape} */ (err) : null;
  const code = error?.code ?? error?.cause?.code;
  return typeof code === 'string' ? code : undefined;
};
