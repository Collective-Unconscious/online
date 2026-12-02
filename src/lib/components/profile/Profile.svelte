<script lang="ts">
	import { getUserContext } from "$lib/states/user";

	import "./style.scss";

	let { onBack }: { onBack?: () => void } = $props();

	const user = getUserContext();

	// mocked until the API has profiles :(
	const profile = {
		name: user?.name ?? "akizefrsche",
		guild: "whisper",
		status: "online",
		favoriteBadge: "assets/minna.png",
		banner: null as string | null,
		badges: Array.from({ length: 6 }, (_, i) => ({ id: i, name: `badge ${i + 1}`, icon: null as string | null })),
		screenshots: Array.from({ length: 4 }, (_, i) => ({ id: i, src: null as string | null })),
		theme: { accent: "#FF02E6", accentAlt: "#00E5FF" },
	};
</script>

<div
	id="profile-card"
	style:--profile-accent={profile.theme.accent}
	style:--profile-accent-alt={profile.theme.accentAlt}
>
	<section id="profile-banner">
		{#if profile.banner}
			<img src={profile.banner} alt="" />
		{/if}
		<span id="profile-stamps" title="stamps"></span>
		{#if onBack}
			<button id="profile-back" aria-label="Back" onclick={onBack}>
				<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
					<path d="M9 7L4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 0 8h-3"/>
				</svg>
			</button>
		{/if}
	</section>

	<section id="profile-identity">
		<div id="profile-favorite-badge" class="face">
			<img src={profile.favoriteBadge} alt="favorite badge" />
		</div>
		<div id="profile-names">
			<h1>{profile.name}</h1>
			<a href="/TODO" id="profile-guild">{profile.guild}</a>
		</div>
		<div id="profile-status">
			<span class="dot"></span>
			{profile.status}
		</div>
	</section>

	<section>
		<h2>Badges</h2>
		<ul id="badge-grid">
			{#each profile.badges as badge (badge.id)}
				<li title={badge.name}>
					{#if badge.icon}<img src={badge.icon} alt={badge.name} />{/if}
				</li>
			{/each}
		</ul>
		<a class="view-all" href="/TODO">view all</a>
	</section>

	<section>
		<h2>Screenshots</h2>
		<ul id="screenshot-grid">
			{#each profile.screenshots as shot (shot.id)}
				<li>
					{#if shot.src}<img src={shot.src} alt="screenshot" />{/if}
				</li>
			{/each}
		</ul>
		<a class="view-all" href="/TODO">view all</a>
	</section>
</div>
