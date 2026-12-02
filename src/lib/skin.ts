// System graphics from the game, the site is themed with whichever one is picked
const files = import.meta.glob<string>("./assets/skins/*.png", { query: "?url", import: "default" });

export const skins = Object.fromEntries(
	Object.entries(files).map(([path, load]) => [path.slice(path.lastIndexOf("/") + 1, -4), load]),
);

export const DEFAULT_SKIN = "system";

// Where things are on a 160x80 RPG Maker 2003 system graphic
const pieces = {
	bg: [0, 0, 32, 32],
	frame: [32, 0, 32, 32],
};

export function savedSkin() {
	try {
		const name = localStorage.getItem("skin");
		if (name && name in skins) return name;
	} catch {}
	return DEFAULT_SKIN;
}

// CSS variables for a skin, so anything can be themed with one
export async function skinVars(name: string) {
	const url = await skins[name]();
	const buffer = await (await fetch(url)).arrayBuffer();
	const sheet = sheetCanvas(await createImageBitmap(new Blob([buffer])), keyColour(buffer));
	const context = sheet.getContext("2d")!;

	const vars: Record<string, string> = {};
	for (const [piece, [x, y, w, h]] of Object.entries(pieces)) {
		const canvas = document.createElement("canvas");
		canvas.width = w;
		canvas.height = h;
		canvas.getContext("2d")!.drawImage(sheet, x, y, w, h, 0, 0, w, h);
		vars[`--skin-${piece}`] = `url(${canvas.toDataURL()})`;
	}

	// first two text colours and the text shadow colour
	vars["--skin-text"] = pixel(context, 8, 56);
	vars["--skin-accent"] = pixel(context, 24, 56);
	vars["--skin-shadow"] = pixel(context, 8, 40);
	return vars;
}

export async function applySkin(name: string) {
	const vars = await skinVars(name);
	const root = document.documentElement;
	root.dataset.skin = name;
	for (const [key, value] of Object.entries(vars)) root.style.setProperty(key, value);

	try {
		localStorage.setItem("skin", name);
	} catch {}
}

function sheetCanvas(image: ImageBitmap, key?: Uint8Array) {
	const canvas = document.createElement("canvas");
	canvas.width = image.width;
	canvas.height = image.height;
	const context = canvas.getContext("2d")!;
	context.drawImage(image, 0, 0);
	if (!key) return canvas;

	const data = context.getImageData(0, 0, canvas.width, canvas.height);
	const px = data.data;
	for (let i = 0; i < px.length; i += 4) {
		if (px[i] === key[0] && px[i + 1] === key[1] && px[i + 2] === key[2]) px[i + 3] = 0;
	}
	context.putImageData(data, 0, 0);
	return canvas;
}

// RPG Maker treats palette colour 0 as see-through (truecolor pngs just have alpha)
function keyColour(buffer: ArrayBuffer) {
	const bytes = new Uint8Array(buffer);
	const view = new DataView(buffer);
	let pos = 8;
	while (pos < bytes.length) {
		const length = view.getUint32(pos);
		const type = String.fromCharCode(...bytes.subarray(pos + 4, pos + 8));
		if (type === "PLTE") return bytes.subarray(pos + 8, pos + 11);
		if (type === "IDAT") return;
		pos += length + 12;
	}
}

function pixel(context: CanvasRenderingContext2D, x: number, y: number) {
	const [r, g, b] = context.getImageData(x, y, 1, 1).data;
	return `rgb(${r} ${g} ${b})`;
}
