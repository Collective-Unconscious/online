<script lang="ts">
	import { onMount } from "svelte";
	import { skinVars } from "$lib/skin";

	type Friend = {
		name: string;
		location: string;
		online: boolean;
		guild: { name: string; skin: string; color: string };
	};

	let { friend }: { friend: Friend } = $props();

	// the card is framed with the guild's skin
	let guildStyle = $state("");
	onMount(async () => {
		const vars = await skinVars(friend.guild.skin);
		guildStyle = Object.entries(vars).map(([key, value]) => `${key}: ${value}`).join(";");
	});
</script>

<div class="friend-card window" style={guildStyle}>
	<img src="assets/minna.png" alt=""/>
	<div class="friend-info">
		<div class="friend-name">{friend.name}</div>
		<div class="friend-location" class:online={friend.online}>
			{friend.online ? friend.location : "offline"}
		</div>
	</div>
	<span class="friend-guild" style:color={friend.guild.color}>{friend.guild.name}</span>
</div>
