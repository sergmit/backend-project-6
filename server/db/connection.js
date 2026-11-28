// @ts-check

// Локальный запуск: переменные из .env не перезаписывают уже заданные выше.
try {
	process.loadEnvFile();
} catch {
	// .env отсутствует
}

export const getConnectionString = () => {
	if (process.env.DATABASE_URL) {
		return process.env.DATABASE_URL;
	}

	const host = process.env.DATABASE_HOST ?? 'db';
	const port = process.env.DATABASE_PORT ?? '5432';
	const user = process.env.DATABASE_USER ?? 'postgres';
	const password = process.env.DATABASE_PASSWORD ?? 'postgres';
	const name = process.env.DATABASE_NAME ?? 'app_development';

	return `postgres://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${name}`;
};
