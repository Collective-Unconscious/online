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
	// Created by Aunarky
	// September 28 2026

	import { onMount } from "svelte";
	import { beforeNavigate } from "$app/navigation";
	import { API_BASE_MAIN } from "$app/env/public";
	import { simd } from "wasm-feature-detect";
	import { game } from "$lib/states/game.svelte";

	const GAME = "default";
	const WS_URL = API_BASE_MAIN.replace(/^http/, "ws").replace(/\/?$/, "/");

	let canvas: HTMLCanvasElement;
	let status = $state("Loading...");

	function loadScript(src: string): Promise<void> {
		return new Promise((resolve, reject) => {
			const el = document.createElement("script");
			el.src = src;
			el.onload = () => resolve();
			el.onerror = () => reject(new Error(`failed to load ${src}`));
			document.head.appendChild(el);
		});
	}

	// For a clearer error than "failed import"
	async function findMissing(files: string[]): Promise<string[]> {
		const missing: string[] = [];

		for (const file of files) {
			const response = await fetch(file, { method: "HEAD" });
			if (!response.ok) missing.push(file);
		}

		return missing;
	}

	// ES6 builds export it, others put it on window
	async function loadEngine(url: string): Promise<(opts: object) => Promise<any>> {
		const engine = await import(/* @vite-ignore */ url);
		if (engine.default) return engine.default;

		await loadScript(url);
		return (window as any).createEasyRpgPlayer;
	}

	// The engine grabs #canvas right away
	onMount(async () => {
		try {
			// SOME browsers can't run the SIMD build
			const engine = (await simd()) ? "/bin/ynoengine-simd" : "/bin/ynoengine";

			const missing = await findMissing([`${engine}.js`, `${engine}.wasm`]);
			if (missing.length > 0) {
				console.error(`missing ${missing.join(" and ")}, the engine build goes in static/bin`);
				status = `Couldn't find the game engine (${missing.join(", ")})`;
				return;
			}

			await loadScript("/js/play.js");
			const createEasyRpgPlayer = await loadEngine(`${engine}.js`);

			const player = await createEasyRpgPlayer({ game: GAME, wsUrl: WS_URL });
			player.initApi();
			player.api.sessionReady();
			game.player = player;
			status = "";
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

	function onKeyDown(ev: KeyboardEvent) {
		if (ev.key.startsWith("Arrow")) ev.preventDefault();
	}
</script>

<div id="game-view">
	<canvas id="canvas" tabindex="-1" bind:this={canvas} onkeydown={onKeyDown}></canvas>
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

 