<script module lang="ts">
	// BUG FIX
	// A hot reload would start a second engine on top of the running one
	if (import.meta.hot) {
		import.meta.hot.on("vite:beforeUpdate", ({ updates }) => {
			for (const update of updates) {
				const isEngineFile = update.path.includes("Game.svelte") || update.path.includes("game.svelte.ts");
				if (isEngineFile) location.reload();
			}
		});
	}
</script>

<script lang="ts">
	import { onMount } from "svelte";
	import { beforeNavigate } from "$app/navigation";
	import { API_BASE_MAIN } from "$app/env/public";
	import { game } from "$lib/states/game.svelte";
	import { createEasyRpgPlayer } from "$lib/engine";

	const GAME = "default";
	const WS_URL = API_BASE_MAIN.replace(/^http/, "ws").replace(/\/?$/, "/");

	let canvas: HTMLCanvasElement;
	let status = $state("Loading...");

	// The engine grabs #canvas right away
	onMount(async () => {
		try {
			// Init player
			const player = await createEasyRpgPlayer({ game: GAME, wsUrl: WS_URL });
			(player as any).initApi();
			player.api.sessionReady();

			// Set vars
			game.player = player;
			status = "";

			// Focus canvas for player
			canvas.focus();
		} catch (err) {
			console.error("couldn't start the game:", err);
			status = "Couldn't load the game, try refreshing the page";
		}
	});

	// The engine can't be shut down, so do a full page load
	beforeNavigate(({ to, type, cancel }) => {
		if (type === "leave" || !to) return;
		cancel();
		location.href = to.url.href;
	});
</script>

<div id="game-view">
	<canvas id="canvas" tabindex="-1" bind:this={canvas}></canvas>
	{#if status}
		<p class="status">{status}</p>
	{/if}
</div>

<style>
	#game-view {
		position: relative;
	}

	.status {
		position: absolute;
		max-width: 90%;
		margin: 0;
		text-align: center;
		pointer-events: none;
	}
</style>
