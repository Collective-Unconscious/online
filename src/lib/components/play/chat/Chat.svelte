<script lang="ts">
	import "./style.scss";

	import FilterChannelButton from "./buttons/FilterChannelButton.svelte";
	import TargetChannelButton from "./buttons/TargetChannelButton.svelte";
	import EmoteButton from "./buttons/EmoteButton.svelte";
	import ChatMessage from "./ChatMessage.svelte";

	import { onMount, tick } from "svelte";
	import { channels } from "$lib/types/channels";
	import { getUserContext } from "$lib/states/user";
	import { Chat } from "$lib/states/chat.svelte";

	const user = getUserContext();
	const connection = new Chat();
	let inputContent: string = $state("");
	let targetChannel: (typeof channels)[number] = $state("Global");
	let filteredChannels: (typeof channels)[number][] = $state([...channels]);

	onMount(() => {
		// Guests can't chat
		if (user) connection.connect();
		return () => connection.close();
	});

	// Scroll down when new messages come in
	$effect.pre(() => {
		connection.messages.length;
		tryScroll();
	});

	async function tryScroll() {
		const chat = document.getElementById("chat-main");
		if (!chat) return;

		const lowRegionSizePixels = 32;
		const isScrolledToBottom =
			chat.scrollHeight - chat.clientHeight <=
			chat.scrollTop + lowRegionSizePixels;

		await tick();
		if (isScrolledToBottom) {
			chat.scrollTop = chat.scrollHeight - chat.clientHeight;
		}
	}
	function sendMessage() {
		const content = inputContent.trim();
		if (!user || !content || !targetChannel) {
			return;
		}

		connection.send(targetChannel, content);
		inputContent = "";
	}
	function inputKeyDown(event: KeyboardEvent) {
		if (event.key === "Enter") {
			sendMessage();
		}
	}
</script>

<aside>
	<div id="chat-box">
		<div id="chat-main">
			{#each connection.messages as message (message.id)}
				{#if filteredChannels.includes(message.channel)}
					<ChatMessage {message}/>
				{/if}
			{/each}
		</div>

		<div id="chat-footer">
			<div class="chat-error">{connection.error}</div>
			<FilterChannelButton
				bind:selectedChannels={filteredChannels}
				onFilterChange={() => tryScroll()}
			/>
		</div>

		<div id="chat-input">
			<EmoteButton/>
			<input
				bind:value={inputContent}
				onkeydown={inputKeyDown}
				maxlength="150"
				disabled={!user}
				placeholder={user ? "" : "Log in to chat"}
			/>
			<TargetChannelButton bind:selectedChannel={targetChannel}/>
		</div>
	</div>
</aside>
