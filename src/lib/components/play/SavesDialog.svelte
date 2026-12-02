<script lang="ts">
	import { game } from "$lib/states/game.svelte";

	let dialog = $state<HTMLDialogElement>();
	let fileInput = $state<HTMLInputElement>();
	let slots = $state<(Date | null)[]>([]);
	let message = $state("");
	let uploadSlot = 0;
	let confirmingSlot = $state(0);

	export function open() {
		message = game.player ? "" : "The game hasn't loaded yet";
		confirmingSlot = 0;
		refresh();
		dialog?.showModal();
	}

	function refresh() {
		slots = game.readSlots();
	}

	function pickFile(slot: number) {
		uploadSlot = slot;
		fileInput?.click();
	}

	async function onFile() {
		const file = fileInput?.files?.[0];
		if (!file) return;

		const ok = game.upload(uploadSlot, new Uint8Array(await file.arrayBuffer()));
		message = ok ? "" : `${file.name} isn't a valid save`;
		fileInput!.value = "";
		refresh();
	}

	function askToDelete(slot: number) {
		confirmingSlot = slot;
	}

	function cancelDelete() {
		confirmingSlot = 0;
	}

	function remove(slot: number) {
		game.remove(slot);
		confirmingSlot = 0;
		refresh();
	}
</script>

<dialog
	bind:this={dialog}
	onclick={(e) => {
		if (e.target === dialog) dialog.close();
	}}
>
	<div id="saves">
		<h1>Saves</h1>
		<p class="warning">Temporary UI, only here so saves work for now. It will be replaced.</p>

		{#if message}
			<p class="message">{message}</p>
		{/if}

		<ul>
			{#each slots as saveTime, i}
				{@const slot = i + 1}
				<li>
					<span>File {slot}:</span>
					<span>{saveTime ? saveTime.toLocaleString() : "Empty"}</span>
					{#if saveTime}
						<button onclick={() => game.download(slot)}>Download</button>
					{/if}
					<button onclick={() => pickFile(slot)}>Upload</button>
					{#if confirmingSlot === slot}
						<span>Sure?</span>
						<button onclick={() => remove(slot)}>Yes</button>
						<button onclick={cancelDelete}>No</button>
					{:else if saveTime}
						<button onclick={() => askToDelete(slot)}>Delete</button>
					{/if}
				</li>
			{/each}
		</ul>

		<button onclick={() => dialog?.close()}>Close</button>
		<input bind:this={fileInput} onchange={onFile} type="file" accept=".lsd" hidden/>
	</div>
</dialog>

<style>
	#saves {
		padding: 1em 1.5em;
		max-width: 36em;
		max-height: 85vh;
		overflow-y: auto;
	}

	h1 {
		margin-top: 0;
	}

	.warning {
		color: var(--color-error);
	}

	ul {
		padding: 0;
		list-style: none;
	}

	li {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-bottom: 6px;
	}
	li > span:first-child {
		width: 5em;
	}
	li > span:nth-child(2) {
		flex: 1;
	}
</style>
