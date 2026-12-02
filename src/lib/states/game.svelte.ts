const SAVE_SLOTS = 15;

// Just what we use from the engine module
interface Player {
	FS: {
		analyzePath(path: string): { exists: boolean };
		stat(path: string): { mtime: Date | number };
		unlink(path: string): void;
		readFile(path: string): Uint8Array;
		writeFile(path: string, data: Uint8Array): void;
		syncfs(populate: boolean, callback: (err?: unknown) => void): void;
	};
	api: {
		setMusicVolume(volume: number): void;
		setSoundVolume(volume: number): void;
	};
}

// MAGIC Every .lsd starts with this (a length byte and then the name)
const LSD_HEADER = "\x0bLcfSaveData";

const CONFIG_PATH = "/home/web_user/.config/EasyRPG/Player/config.ini";

type SideView = "chat" | "friends" | "profile";

function saveName(slot: number) {
	const number = String(slot).padStart(2, "0");
	return `Save${number}.lsd`;
}

function savePath(slot: number) {
	return `Save/${saveName(slot)}`;
}

function readIniNumber(ini: string, key: string) {
	const match = ini.match(new RegExp(`^${key}=(\\d+)`, "m"));
	if (!match) return 100;
	return Number(match[1]);
}

class Game {
	player = $state.raw<Player>();
	muted = $state(false);
	chatHidden = $state(false);
	sideView = $state<SideView>("chat");
	#lastView: SideView = "chat";
	#volumes = { music: 100, sound: 100 };

	toggleMute() {
		const player = this.player;
		if (!player) return;

		if (!this.muted) this.#volumes = this.#readVolumes(player);
		this.muted = !this.muted;

		if (this.muted) {
			player.api.setMusicVolume(0);
			player.api.setSoundVolume(0);
		} else {
			player.api.setMusicVolume(this.#volumes.music);
			player.api.setSoundVolume(this.#volumes.sound);
		}
	}

	showView(view: SideView) {
		this.sideView = view;
		this.chatHidden = false;
	}

	// Back from the profile goes to whatever was open before
	toggleProfile() {
		if (this.sideView === "profile" && !this.chatHidden) {
			this.sideView = this.#lastView;
			return;
		}
		if (this.sideView !== "profile") this.#lastView = this.sideView;
		this.showView("profile");
	}

	toggleChat() {
		this.chatHidden = !this.chatHidden;
	}

	#readVolumes(player: Player) {
		const volumes = { music: 100, sound: 100 };
		if (!player.FS.analyzePath(CONFIG_PATH).exists) return volumes;

		const ini = new TextDecoder().decode(player.FS.readFile(CONFIG_PATH));
		volumes.music = readIniNumber(ini, "MusicVolume");
		volumes.sound = readIniNumber(ini, "SoundVolume");
		return volumes;
	}

	readSlots(): (Date | null)[] {
		const fs = this.player?.FS;
		const slots: (Date | null)[] = [];

		for (let slot = 1; slot <= SAVE_SLOTS; slot++) {
			const path = savePath(slot);
			if (fs?.analyzePath(path).exists) {
				slots.push(new Date(fs.stat(path).mtime));
			} else {
				slots.push(null);
			}
		}

		return slots;
	}

	download(slot: number) {
		const data = this.player?.FS.readFile(savePath(slot));
		if (!data) return;

		const link = document.createElement("a");
		link.href = URL.createObjectURL(new Blob([data]));
		link.download = saveName(slot);
		link.click();
		URL.revokeObjectURL(link.href);
	}

	upload(slot: number, data: Uint8Array) {
		const player = this.player;
		if (!player) return false;

		const start = data.slice(0, LSD_HEADER.length);
		const header = new TextDecoder().decode(start);
		if (header !== LSD_HEADER) return false;

		player.FS.writeFile(savePath(slot), data);
		this.#persist();
		return true;
	}

	remove(slot: number) {
		const player = this.player;
		if (!player) return;

		player.FS.unlink(savePath(slot));
		this.#persist();
	}

	// Saves live in IndexedDB, so write changes out too
	#persist() {
		this.player?.FS.syncfs(false, () => {});
	}
}

export const game = new Game();
