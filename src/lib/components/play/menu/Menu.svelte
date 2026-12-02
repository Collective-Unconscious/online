<script lang="ts">
	import Icon from "$lib/components/Icon.svelte";
	import Chat from "$lib/components/play/chat/Chat.svelte";
	import Profile from "$lib/components/profile/Profile.svelte";
	import SkinPicker from "$lib/components/header/SkinPicker.svelte";
	import Friends from "./Friends.svelte";
	import { getUserContext } from "$lib/states/user";
	import { game } from "$lib/states/game.svelte";

	import "./style.scss";

	const user = getUserContext();

	// TODO: no player count or game connection in the API yet
	const playersOnline = 40;
	const connected = true;
</script>

<div id="menu">
	<div id="menu-top">
		<button id="menu-avatar" aria-label="profile" onclick={() => game.toggleProfile()}>
			<img src="assets/minna.png" alt=""/>
		</button>
		<div id="menu-name">
			<div>{user?.name ?? "guest"}</div>
			{#if user}<a href="/TODO">log out</a>{/if}
		</div>
		<div id="menu-icons">
			<button aria-label="chat" onclick={() => game.showView("chat")}>
				<Icon name="chat"/>
			</button>
			<button aria-label="friends" onclick={() => game.showView("friends")}>
				<Icon name="friends"/>
			</button>
			<SkinPicker>
				<Icon name="settings"/>
			</SkinPicker>
		</div>
	</div>

	<div id="menu-status">
		<span>{playersOnline} players online</span>
		<span>{connected ? "connected" : "disconnected"}</span>
	</div>

	<!-- Chat stays mounted so it keeps its connection -->
	<div class="menu-body window" hidden={game.sideView !== "chat"}>
		<Chat/>
	</div>
	{#if game.sideView === "friends"}
		<Friends/>
	{:else if game.sideView === "profile"}
		<div class="menu-body window">
			<Profile onBack={() => game.toggleProfile()}/>
		</div>
	{/if}
</div>
