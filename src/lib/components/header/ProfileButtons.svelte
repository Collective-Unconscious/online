<script lang="ts">
	import { getUserContext } from "$lib/states/user";
	import { page } from "$app/state";
	import { game } from "$lib/states/game.svelte";
	import AuthModal from "./AuthModal.svelte";
	import SkinPicker from "./SkinPicker.svelte";

	const user = getUserContext();

	function openProfile() {
		if (page.url.pathname === "/play") game.toggleProfile();
		else location.href = "/play";
	}

	let authModal = $state<ReturnType<typeof AuthModal>>();
</script>

{#if user}
	<div id="profile-buttons">
		<div id="profile-text">
			<div>{user.name}</div>
			<a href="/TODO">log out</a>
		</div>
		<button id="profile-icon" aria-label="profile" onclick={openProfile}>
			<img src="assets/minna.png" alt="profile" height="48px" width="48px"/>
		</button>
		<SkinPicker>
			<img src="assets/settings.svg" alt="settings" height="48px" width="48px"/>
		</SkinPicker>
	</div>
{:else}
	<div id="auth-links">
		<button onclick={() => authModal?.open("login")}>(log in..)</button>
		<button onclick={() => authModal?.open("signup")}>(sign up..)</button>
	</div>
	<AuthModal bind:this={authModal} />
{/if}
