<script lang="ts">
	import Game from "$lib/components/play/Game.svelte";
	import GameButtons from "$lib/components/play/GameButtons.svelte";
	import Menu from "$lib/components/play/menu/Menu.svelte";
	import Header from "$lib/components/header/Header.svelte";
	import { game } from "$lib/states/game.svelte";

	// styling
	import "./style.scss";
</script>

<svelte:head>
	<title>Collective Unconscious</title>
</svelte:head>

<div id="site-contents">
	<main>
		<Header/>

		<div id="panes" class:chat-hidden={game.chatHidden}>
			<div id="game-pane">
				<GameButtons/>

				<div class="game-window">
					<Game/>
					<div class="subtitle"><span id="world-name">World Name</span></div>
				</div>
			</div>
			<div id="chat-pane">
				<Menu/>
			</div>
		</div>
	</main>

	<footer>Collective Unconscious v1.0.0</footer>
</div>
