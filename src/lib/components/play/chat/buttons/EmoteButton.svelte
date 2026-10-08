<script lang="ts">
	import Icon from "$lib/components/Icon.svelte";
</script>

<!-- TODO -->
<button aria-label="Emotes">
	<Icon name="emote" size={30}/>
</button>

<style>
	button {
		display: flex;
		padding: 0;

		background: none;
		border: none;
		color: var(--color-light);
	}
	button:hover {
		color: var(--color-text);
		cursor: pointer;
	}
</style>
