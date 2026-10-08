<script lang="ts">
	import Icon from "$lib/components/Icon.svelte";
	import SavesDialog from "./SavesDialog.svelte";
	import { game } from "$lib/states/game.svelte";

	let saves = $state<ReturnType<typeof SavesDialog>>();

	function fullscreen() {
		document.getElementById("canvas")?.requestFullscreen();
	}
</script>

<div class="game-buttons">
	<div class="group">
		<!-- TODO: screenshot and map -->
		<button aria-label="Screenshot"><Icon name="camera"/></button>
		<button aria-label="Save" onclick={() => saves?.open()}><Icon name="save"/></button>
		<button aria-label="Map"><Icon name="map"/></button>
	</div>

	<div class="group">
		<button
			aria-label="Toggle chat"
			aria-pressed={game.chatHidden}
			class:active={game.chatHidden}
			onclick={() => game.toggleChat()}
		>
			<Icon name="chat"/>
		</button>
		<button aria-label="Mute" aria-pressed={game.muted} onclick={() => game.toggleMute()}>
			<Icon name={game.muted ? "mute" : "volume"}/>
		</button>
		<button aria-label="Fullscreen" onclick={fullscreen}><Icon name="fullscreen"/></button>
	</div>
</div>

<SavesDialog bind:this={saves}/>

<style>
	.game-buttons {
		display: flex;
		flex-direction: column;
		justify-content: space-between;

		width: 32px;
		height: 480px;
		flex-shrink: 0;
	}

	.group {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	button {
		display: flex;
		justify-content: center;
		padding: 0;

		background: none;
		border: none;
		color: var(--color-text);
		cursor: pointer;
	}
	button:hover,
	button.active {
		color: var(--color-light);
	}
	button:focus-visible {
		outline: 2px solid var(--color-light);
		outline-offset: 2px;
	}

	@media (max-width: 1060px), (max-height: 600px) {
		.game-buttons {
			position: absolute;
			left: 16px;
		}
	}

	@media (max-width: 780px) {
		.game-buttons {
			position: static;
			flex-direction: row;
			width: 100%;
			height: auto;
		}
		.group {
			flex-direction: row;
			gap: 16px;
		}
	}
</style>

