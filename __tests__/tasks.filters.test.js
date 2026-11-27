// @ts-check

import {
	afterAll,
	beforeAll,
	beforeEach,
	describe,
	expect,
	it,
} from "@jest/globals";
import { db } from "../server/db/index.js";
import { taskStatuses, tasks, users } from "../server/db/schema.js";
import { createStatus } from "../server/lib/statuses.js";
import { createTask, findTasks } from "../server/lib/tasks.js";
import { createUser, findUserByEmail } from "../server/lib/users.js";
import { buildApp } from "./helpers/app.js";

/** @type {import('fastify').FastifyInstance} */
let app;

beforeAll(async () => {
	app = await buildApp();
});

afterAll(async () => {
	await db.delete(tasks);
	await db.delete(taskStatuses);
	await db.delete(users);
	await app.close();
});

beforeEach(async () => {
	await db.delete(tasks);
	await db.delete(taskStatuses);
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
		method: "POST",
		url,
		headers: {
			"content-type": "application/x-www-form-urlencoded",
			...(cookie ? { cookie } : {}),
		},
		payload: encodeForm(data),
	});

const cookiesFrom = (
	/** @type {{ headers: Record<string, string | string[] | undefined> }} */ res,
) => {
	const setCookie = res.headers["set-cookie"] ?? [];
	const rawCookies = Array.isArray(setCookie) ? setCookie : [setCookie];
	return rawCookies.map((cookie) => cookie.split(";")[0]);
};

const mergeCookies = (/** @type {string[]} */ ...headers) => {
	const pairs = new Map();
	headers
		.filter(Boolean)
		.flatMap((header) => header.split("; "))
		.forEach((pair) => {
			const separator = pair.indexOf("=");
			pairs.set(pair.slice(0, separator), pair);
		});
	return [...pairs.values()].join("; ");
};

const registerAndLogin = async (/** @type {Record<string, string>} */ data) => {
	const registerRes = await postForm("/users", data);
	const loginRes = await postForm(
		"/sessions",
		{ email: data.email, password: data.password },
		mergeCookies(...cookiesFrom(registerRes)),
	);

	return mergeCookies(...cookiesFrom(registerRes), ...cookiesFrom(loginRes));
};

const taskNames = (/** @type {{ name: string }[]} */ items) =>
	items.map(({ name }) => name).sort();

const createFixture = async () => {
	const alice = await createUser({
		email: "alice@example.com",
		password: "secret123",
		firstName: "Alice",
		lastName: "Anderson",
	});
	const bob = await createUser({
		email: "bob@example.com",
		password: "secret123",
		firstName: "Bob",
		lastName: "Brown",
	});
	const todo = await createStatus({ name: "Todo" });
	const done = await createStatus({ name: "Done" });

	const aliceTodo = await createTask({
		name: "Alice todo",
		statusId: todo.id,
		creatorId: alice.id,
	});
	const aliceDoneByBob = await createTask({
		name: "Alice done by Bob",
		statusId: done.id,
		creatorId: alice.id,
		executorId: bob.id,
	});
	const bobTodo = await createTask({
		name: "Bob todo",
		statusId: todo.id,
		creatorId: bob.id,
	});

	return {
		alice,
		bob,
		todo,
		done,
		aliceTodo,
		aliceDoneByBob,
		bobTodo,
	};
};

describe("findTasks filters", () => {
	it("returns all tasks when no filters are given", async () => {
		await createFixture();

		const result = await findTasks();

		expect(taskNames(result)).toEqual([
			"Alice done by Bob",
			"Alice todo",
			"Bob todo",
		]);
	});

	it("filters tasks by creator", async () => {
		const { alice, bob } = await createFixture();

		const aliceTasks = await findTasks({ creatorId: alice.id });
		const bobTasks = await findTasks({ creatorId: bob.id });

		expect(taskNames(aliceTasks)).toEqual(["Alice done by Bob", "Alice todo"]);
		expect(taskNames(bobTasks)).toEqual(["Bob todo"]);
	});

	it("filters tasks by status", async () => {
		const { todo, done } = await createFixture();

		const todoTasks = await findTasks({ statusId: todo.id });
		const doneTasks = await findTasks({ statusId: done.id });

		expect(taskNames(todoTasks)).toEqual(["Alice todo", "Bob todo"]);
		expect(taskNames(doneTasks)).toEqual(["Alice done by Bob"]);
	});

	it("filters tasks by executor", async () => {
		const { bob } = await createFixture();

		const bobTasks = await findTasks({ executorId: bob.id });

		expect(taskNames(bobTasks)).toEqual(["Alice done by Bob"]);
	});

	it("returns an empty list when no task matches the executor", async () => {
		const { alice } = await createFixture();

		const result = await findTasks({ executorId: alice.id });

		expect(result).toHaveLength(0);
	});

	it("combines creator and status filters", async () => {
		const { alice, done } = await createFixture();

		const result = await findTasks({
			creatorId: alice.id,
			statusId: done.id,
		});

		expect(taskNames(result)).toEqual(["Alice done by Bob"]);
	});

	it("combines creator and executor filters", async () => {
		const { alice, bob } = await createFixture();

		const result = await findTasks({
			creatorId: alice.id,
			executorId: bob.id,
		});

		expect(taskNames(result)).toEqual(["Alice done by Bob"]);
	});

	it("combines all filters and returns an empty list when nothing matches", async () => {
		const { alice, bob, todo } = await createFixture();

		const result = await findTasks({
			creatorId: alice.id,
			statusId: todo.id,
			executorId: bob.id,
		});

		expect(result).toHaveLength(0);
	});

	it("ignores empty filter values", async () => {
		await createFixture();

		const result = await findTasks({
			creatorId: undefined,
			statusId: undefined,
			executorId: undefined,
		});

		expect(result).toHaveLength(3);
	});
});

describe("GET /tasks filters", () => {
	const setupPage = async () => {
		const cookie = await registerAndLogin({
			email: "owner@example.com",
			password: "secret123",
			firstName: "Owner",
			lastName: "User",
		});
		const owner = await findUserByEmail("owner@example.com");
		if (!owner) {
			throw new Error("Owner was not created");
		}
		const other = await createUser({
			email: "other@example.com",
			password: "secret123",
			firstName: "Other",
			lastName: "User",
		});
		const todo = await createStatus({ name: "Todo" });
		const done = await createStatus({ name: "Done" });

		await createTask({
			name: "Owner todo",
			statusId: todo.id,
			creatorId: owner.id,
		});
		await createTask({
			name: "Owner done by other",
			statusId: done.id,
			creatorId: owner.id,
			executorId: other.id,
		});
		await createTask({
			name: "Other todo",
			statusId: todo.id,
			creatorId: other.id,
		});

		return { cookie, owner, other, todo, done };
	};

	const getTasksPage = (
		/** @type {string} */ url,
		/** @type {string} */ cookie,
	) => app.inject({ method: "GET", url, headers: { cookie } });

	it("renders all tasks without filters", async () => {
		const { cookie } = await setupPage();

		const res = await getTasksPage("/tasks", cookie);

		expect(res.statusCode).toBe(200);
		expect(res.body).toContain("Owner todo");
		expect(res.body).toContain("Owner done by other");
		expect(res.body).toContain("Other todo");
	});

	it("shows only the current user's tasks when myTasks=true", async () => {
		const { cookie } = await setupPage();

		const res = await getTasksPage("/tasks?myTasks=true", cookie);

		expect(res.statusCode).toBe(200);
		expect(res.body).toContain("Owner todo");
		expect(res.body).toContain("Owner done by other");
		expect(res.body).not.toContain("Other todo");
	});

	it("filters tasks by status", async () => {
		const { cookie, todo } = await setupPage();

		const res = await getTasksPage(`/tasks?statusId=${todo.id}`, cookie);

		expect(res.statusCode).toBe(200);
		expect(res.body).toContain("Owner todo");
		expect(res.body).toContain("Other todo");
		expect(res.body).not.toContain("Owner done by other");
	});

	it("filters tasks by executor", async () => {
		const { cookie, other } = await setupPage();

		const res = await getTasksPage(`/tasks?executorId=${other.id}`, cookie);

		expect(res.statusCode).toBe(200);
		expect(res.body).toContain("Owner done by other");
		expect(res.body).not.toContain("Owner todo");
		expect(res.body).not.toContain("Other todo");
	});

	it("combines myTasks with the status filter", async () => {
		const { cookie, done } = await setupPage();

		const res = await getTasksPage(
			`/tasks?myTasks=true&statusId=${done.id}`,
			cookie,
		);

		expect(res.statusCode).toBe(200);
		expect(res.body).toContain("Owner done by other");
		expect(res.body).not.toContain("Owner todo");
		expect(res.body).not.toContain("Other todo");
	});

	it("renders the empty state when filters match nothing", async () => {
		const { cookie, other, todo } = await setupPage();

		const res = await getTasksPage(
			`/tasks?myTasks=true&statusId=${todo.id}&executorId=${other.id}`,
			cookie,
		);

		expect(res.statusCode).toBe(200);
		expect(res.body).toContain("No tasks yet");
	});

	it("marks the active filters as selected", async () => {
		const { cookie, other, done } = await setupPage();

		const res = await getTasksPage(
			`/tasks?myTasks=true&statusId=${done.id}&executorId=${other.id}`,
			cookie,
		);

		expect(res.statusCode).toBe(200);
		expect(res.body).toContain('name="myTasks"');
		expect(res.body).toContain("checked");
		expect(res.body).toContain(`value="${done.id}" selected`);
		expect(res.body).toContain(`value="${other.id}" selected`);
	});

	it("ignores an invalid status id", async () => {
		const { cookie } = await setupPage();

		const res = await getTasksPage("/tasks?statusId=not-a-number", cookie);

		expect(res.statusCode).toBe(200);
		expect(res.body).toContain("Owner todo");
		expect(res.body).toContain("Owner done by other");
		expect(res.body).toContain("Other todo");
	});
});
