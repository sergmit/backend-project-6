// @ts-check

import * as Sentry from "@sentry/node";

/**
 * Включает отправку ошибок в Bugsink.
 *
 * Bugsink совместим с протоколом Sentry, поэтому используется официальный
 * SDK @sentry/node: достаточно указать DSN проекта из веб-интерфейса Bugsink.
 * Без SENTRY_DSN (локальная разработка, тесты) SDK не инициализируется.
 *
 * Ошибки Fastify SDK перехватывает сам через diagnostics channel
 * (`tracing:fastify.request.handler:error`), отдельный error handler не нужен.
 *
 * @returns {boolean} true, если отправка ошибок включена
 */
export const setupErrorTracking = () => {
	const dsn = process.env.SENTRY_DSN;

	if (!dsn || process.env.NODE_ENV === "test") {
		return false;
	}

	Sentry.init({
		dsn,
		environment: process.env.SENTRY_ENVIRONMENT ?? process.env.NODE_ENV,
		// Bugsink хранит только ошибки, performance-трейсы ему не нужны
		tracesSampleRate: 0,
	});

	return true;
};
