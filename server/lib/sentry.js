// @ts-check

import * as Sentry from '@sentry/node';

/**
 * Включает отправку ошибок в Sentry.
 *
 * Используется официальный SDK @sentry/node: достаточно указать DSN проекта
 * из веб-интерфейса Sentry. Без SENTRY_DSN (локальная разработка, тесты) SDK
 * не инициализируется.
 *
 * Ошибки Fastify SDK перехватывает сам через diagnostics channel
 * (`tracing:fastify.request.handler:error`), отдельный error handler не нужен.
 *
 * @returns {boolean} true, если отправка ошибок включена
 */
export const setupErrorTracking = () => {
  const dsn = process.env.SENTRY_DSN;

  if (!dsn || process.env.NODE_ENV === 'test') {
    return false;
  }

  Sentry.init({
    dsn,
    environment: process.env.SENTRY_ENVIRONMENT ?? process.env.NODE_ENV,
    // Отправляем только ошибки, performance-трейсы не нужны
    tracesSampleRate: 0,
  });

  return true;
};
