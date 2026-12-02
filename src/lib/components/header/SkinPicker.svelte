<script lang="ts">
	import type { Snippet } from "svelte";
	import { applySkin, savedSkin, skins } from "$lib/skin";

	let { children }: { children: Snippet } = $props();

	let open = $state(false);
	let skin = $state("");

	function toggle() {
		skin = savedSkin();
		open = !open;
	}
</script>

<div class="skin-picker">
	<button aria-label="settings" aria-expanded={open} onclick={toggle}>
		{@render children()}
	</button>
	{#if open}
		<div class="skin-picker-popup window">
			<label>
				skin
				<select value={skin} onchange={(e) => applySkin(e.currentTarget.value)}>
					{#each Object.keys(skins) as name (name)}
						<option value={name}>{name}</option>
					{/each}
				</select>
			</label>
		</div>
	{/if}
</div>

<style>
	.skin-picker {
		position: relative;
		display: flex;
	}

	button {
		display: flex;
		align-items: center;
		padding: 0;

		background: none;
		border: none;
		color: inherit;
		cursor: pointer;
	}

	.skin-picker-popup {
		position: absolute;
		top: 100%;
		right: 0;
		z-index: 10;
		margin-top: 4px;
	}

	label {
		display: flex;
		align-items: center;
		gap: 8px;
		white-space: nowrap;
	}

	select {
		max-width: 200px;
		background: var(--color-dark);
		border: 2px solid var(--skin-accent, var(--color-light));
		color: var(--color-text);
		font: inherit;
		text-shadow: none;
	}
</style>
