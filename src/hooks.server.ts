import { API_BASE_LOCAL } from "$app/env/private";
import { API_BASE_MAIN } from "$app/env/public";
import { UserTransform, type User } from "$lib/types/user";
import { randomBytes } from "node:crypto";
import * as v from "valibot";

const GUEST = "guest";

export async function handleFetch({ request, fetch }) {
	// If it is an API request and we have a locally-available API server,
	// rewrite the URL to use the local server
	if (request.url.startsWith(API_BASE_MAIN) && API_BASE_LOCAL !== undefined) {
		request = new Request(
			request.url.replace(API_BASE_MAIN, API_BASE_LOCAL),
			request,
		);
	}

	return fetch(request);
}

export async function handle({ event, resolve }) {
	// Make sure user has guest value
	const guest = event.cookies.get(GUEST);
	if (!guest || !guest.trim()) {
		const newGuest = randomBytes(20).toHex();
		event.cookies.set(GUEST, newGuest, {
			// It's not much of a security risk to have guest value
			// last a long time, but there also isn't much of a reason
			// to have it last a long time either
			// As it stands the value is just used to coordinate the
			// room & chat connections of a logged-out user
			maxAge: 3600 * 24 * 3,
			sameSite: "strict",
			httpOnly: true,
			secure: true,
			partitioned: true,
			path: "/",
		})
	}

	// Page will not load if this fails
	const res = await event.fetch(`${API_BASE_MAIN}/users/me`);
	if (res.ok) {
		const json = await res.json();
		const user: User = v.parse(UserTransform, json);
		event.locals.user = user;
	}

	return await resolve(event);
}
