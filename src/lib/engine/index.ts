import { simd } from "wasm-feature-detect";

let isSimdSupported = await simd();

declare global {
	function onRequestFile(url: string): void;
	function onUpdateSystemGraphic(name: string): void;
	function onUpdateConnectionStatus(status: number): void;
	function onLoadMap(mapName: string): void;
	function onPlayerSpriteUpdated(sprite: string, idx: number, id: number): void;
	function onPlayerTeleported(mapId: number, x: number, y: number): void;
	function syncPlayerData(
		uuid: string,
		rank: number,
		accountBin: number,
		badge: string,
		medals: number[],
		id: number,
	): void;
	function onRoomSwitch(): void;
	function shouldConnectPlayer(uuid: string): boolean;
	function onPlayerConnectedOrUpdated(
		sysName: string,
		name: string,
		id: number,
	): void;
	function onPlayerDisconnected(id: number): void;
	function onReceiveInputFeedback(type: number): void;
	function onNametagModeUpdated(mode: number): void;
	function onBadgeUpdateRequested(): void;
	function showClientToastMessage(msg: string, icon: string): void;
}

globalThis.onRequestFile = (url) => {
	console.log("stub onRequestFile:", url);
};

globalThis.onUpdateSystemGraphic = (name) => {
	console.log("stub onUpdateSystemGraphic:", name);
};

globalThis.onUpdateConnectionStatus = (status) => {
	let statusText;
	switch (status) {
		case 0:
			statusText = "disconnected";
			break;
		case 1:
			statusText = "connected";
			break;
		case 2:
			statusText = "connecting";
			break;
		default:
			statusText = "unknown";
			break;
	}

	console.log("stub onUpdateConnectionStatus:", statusText);
};

globalThis.onLoadMap = (mapName) => {
	console.log("stub onLoadMap:", mapName);
};

globalThis.onPlayerSpriteUpdated = (sprite, idx, id) => {
	console.log("stub onPlayerSpriteUpdated:", sprite, idx, id);
};

globalThis.onPlayerTeleported = (mapId, x, y) => {
	console.log("stub onPlayerTeleported:", mapId, x, y);
};

globalThis.syncPlayerData = (uuid, rank, accountBin, badge, medals, id) => {
	console.log("stub syncPlayerData:", uuid, rank, accountBin, badge, medals, id);
};

globalThis.onRoomSwitch = () => {
	console.log("stub onRoomSwitch");
};

globalThis.shouldConnectPlayer = (uuid) => {
	console.log("stub shouldConnectPlayer:", uuid);
	return true;
};

globalThis.onPlayerConnectedOrUpdated = (sysName, name, id) => {
	console.log("stub onPlayerConnectedOrUpdated:", sysName, name, id);
};

globalThis.onPlayerDisconnected = (id) => {
	console.log("stub onPlayerDisconnected:", id);
};

globalThis.onReceiveInputFeedback = (type) => {
	console.log("stub onReceiveInputFeedback", type)
};

globalThis.onNametagModeUpdated = (mode) => {
	console.log("stub onNametagModeUpdated:", mode)
};

globalThis.onBadgeUpdateRequested = () => {
	console.log("stub onBadgeUpdateRequested")
};

globalThis.showClientToastMessage = (msg, icon) => {
	console.log("stub showClientToastMessage:", msg, icon);
};

export type EngineModule = import("./ynoengine-simd.js").MainModule;
export const { default: createEasyRpgPlayer } = await (isSimdSupported
	? import("./ynoengine-simd.js")
	: import("./ynoengine.js"));
