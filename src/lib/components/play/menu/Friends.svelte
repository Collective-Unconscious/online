<script lang="ts">
	import FriendCard from "./FriendCard.svelte";

	const tabs = ["friends", "party", "guilds", "events"] as const;
	let tab = $state<(typeof tabs)[number]>("friends");

	// mocked until the API has friends and guilds
	const friends = [
		{
			id: 1,
			name: "Sabitsuki",
			location: "Nexus",
			online: true,
			guild: { name: "Brutal Pipe-Murderers", skin: "delly_system_redblack", color: "#E8102A" },
		},
	];
</script>

<div id="menu-tabs" role="tablist">
	{#each tabs as name (name)}
		<button role="tab" aria-selected={tab === name} onclick={() => (tab = name)}>
			{name}
		</button>
	{/each}
</div>

<div class="menu-body window">
	{#if tab === "friends"}
		<ul id="friend-list">
			{#each friends as friend (friend.id)}
				<li><FriendCard {friend}/></li>
			{/each}
		</ul>
	{:else}
		<!-- TODO: party, guilds and events once the API has them -->
		<p class="menu-empty">nothing here yet</p>
	{/if}
</div>
