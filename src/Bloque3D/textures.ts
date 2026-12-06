import { CanvasTexture, NearestFilter, RepeatWrapping, SRGBColorSpace } from "three";

/** Canvas helpers for the blocky style. Every texture is drawn once and cached. */
const cache = new Map<string, CanvasTexture>();

const make = (key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void, pixel = false) => {
  const hit = cache.get(key);
  if (hit) return hit;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas not available");
  draw(ctx);
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  if (pixel) {
    tex.magFilter = NearestFilter;
  }
  cache.set(key, tex);
  return tex;
};

const roundRect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
};

export type Mood = "neutral" | "happy" | "shout" | "worried" | "sad";

/** Flat cartoon face printed on the front of the head block. */
export const faceTexture = (skin: string, mood: Mood) =>
  make(`face-${skin}-${mood}`, 256, 256, (ctx) => {
    ctx.fillStyle = skin;
    ctx.fillRect(0, 0, 256, 256);
    const ink = "#15110E";
    ctx.fillStyle = ink;
    // eyes: tall rounded bars
    const eyeH = mood === "happy" ? 30 : mood === "shout" ? 54 : 46;
    const eyeY = mood === "happy" ? 100 : 86;
    roundRect(ctx, 78, eyeY, 26, eyeH, 13);
    roundRect(ctx, 152, eyeY, 26, eyeH, 13);
    ctx.fillStyle = "#FFFFFF";
    roundRect(ctx, 84, eyeY + 6, 9, 11, 4);
    roundRect(ctx, 158, eyeY + 6, 9, 11, 4);
    ctx.strokeStyle = ink;
    ctx.lineCap = "round";
    ctx.lineWidth = 11;
    // brows
    if (mood === "worried" || mood === "sad") {
      ctx.beginPath();
      ctx.moveTo(70, 70);
      ctx.lineTo(108, 60);
      ctx.moveTo(186, 70);
      ctx.lineTo(148, 60);
      ctx.stroke();
    }
    if (mood === "shout") {
      ctx.beginPath();
      ctx.moveTo(70, 58);
      ctx.lineTo(108, 70);
      ctx.moveTo(186, 58);
      ctx.lineTo(148, 70);
      ctx.stroke();
    }
    // mouth
    ctx.beginPath();
    if (mood === "happy") {
      ctx.fillStyle = ink;
      ctx.moveTo(72, 160);
      ctx.quadraticCurveTo(128, 240, 184, 160);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#E8485A";
      ctx.beginPath();
      ctx.ellipse(128, 194, 22, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (mood === "shout") {
      ctx.fillStyle = ink;
      ctx.ellipse(128, 182, 26, 32, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (mood === "sad") {
      ctx.moveTo(92, 196);
      ctx.quadraticCurveTo(128, 160, 164, 196);
      ctx.stroke();
    } else if (mood === "worried") {
      ctx.moveTo(96, 184);
      ctx.quadraticCurveTo(112, 172, 128, 184);
      ctx.quadraticCurveTo(144, 196, 160, 184);
      ctx.stroke();
    } else {
      ctx.moveTo(88, 168);
      ctx.quadraticCurveTo(128, 204, 168, 168);
      ctx.stroke();
    }
  });

export type Kit3D = {
  shirt: string;
  shirt2?: string;
  pattern?: "stripes";
  shorts: string;
  socks: string;
  number?: number;
  numberColor?: string;
};

/** Torso panel: shirt colour, optional stripes and a chunky number. */
export const shirtTexture = (kit: Kit3D, side: "front" | "back") =>
  make(`shirt-${kit.shirt}-${kit.shirt2}-${kit.pattern}-${kit.number}-${kit.numberColor}-${side}`, 256, 256, (ctx) => {
    ctx.fillStyle = kit.shirt;
    ctx.fillRect(0, 0, 256, 256);
    if (kit.pattern === "stripes" && kit.shirt2) {
      ctx.fillStyle = kit.shirt2;
      for (let x = 16; x < 256; x += 64) ctx.fillRect(x, 0, 32, 256);
    }
    // collar
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.fillRect(0, 0, 256, 14);
    if (kit.number === undefined) return;
    const big = side === "back";
    ctx.font = `${big ? 150 : 64}px 'Lilita One', 'Arial Black', sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const x = big ? 128 : 186;
    const y = big ? 138 : 80;
    ctx.lineJoin = "round";
    ctx.lineWidth = big ? 16 : 9;
    ctx.strokeStyle = "rgba(0,0,0,0.55)";
    ctx.strokeText(String(kit.number), x, y);
    ctx.fillStyle = kit.numberColor ?? "#FFFFFF";
    ctx.fillText(String(kit.number), x, y);
  });

/** Pitch: mown stripes plus the markings of one half, drawn on a canvas.
 * World x in [-halfLength, 0] maps to canvas x; world z in [-halfWidth, halfWidth] maps to canvas y. */
export const PITCH = { halfLength: 120, halfWidth: 78 };
export const pitchTexture = () =>
  make("pitch", 2048, 2662, (ctx) => {
    const W = 2048;
    const H = 2662;
    const s = W / PITCH.halfLength;
    const toPx = (wx: number, wz: number): [number, number] => [(wx + PITCH.halfLength) * s, (wz + PITCH.halfWidth) * s];
    const stripes = 12;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 ? "#3FAE4A" : "#4CBF55";
      ctx.fillRect((W / stripes) * i, 0, W / stripes + 1, H);
    }
    // stud grid, the plastic baseplate look
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    for (let y = 8; y < H; y += 26) for (let x = 8; x < W; x += 26) ctx.fillRect(x, y, 10, 10);
    ctx.strokeStyle = "#F4FFF2";
    ctx.lineWidth = 12;
    const rect = (x0: number, z0: number, x1: number, z1: number) => {
      const [ax, ay] = toPx(x0, z0);
      const [bx, by] = toPx(x1, z1);
      ctx.strokeRect(Math.min(ax, bx), Math.min(ay, by), Math.abs(bx - ax), Math.abs(by - ay));
    };
    const arc = (wx: number, wz: number, r: number, a0: number, a1: number) => {
      const [cx, cy] = toPx(wx, wz);
      ctx.beginPath();
      ctx.arc(cx, cy, r * s, a0, a1);
      ctx.stroke();
    };
    rect(-0.4, -PITCH.halfWidth + 1, -PITCH.halfLength - 1, PITCH.halfWidth - 1);
    rect(-0.4, -46, -38, 46); // penalty area
    rect(-0.4, -21, -12.6, 21); // six-yard box
    ctx.fillStyle = "#F4FFF2";
    const [px, py] = toPx(-25.3, 0);
    ctx.beginPath();
    ctx.arc(px, py, 12, 0, Math.PI * 2);
    ctx.fill();
    const d = Math.acos((38 - 25.3) / 21);
    arc(-25.3, 0, 21, Math.PI - d, Math.PI + d); // the D
    arc(-0.4, -PITCH.halfWidth + 1, 2.3, Math.PI / 2, Math.PI); // corner arcs
    arc(-0.4, PITCH.halfWidth - 1, 2.3, Math.PI, Math.PI * 1.5);
    arc(-PITCH.halfLength, 0, 21, -Math.PI / 2, Math.PI / 2); // centre circle
  });

/** Goal net: a tiling square mesh. */
export const netTexture = () => {
  const tex = make("net", 64, 64, (ctx) => {
    ctx.clearRect(0, 0, 64, 64);
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, 64, 64);
  });
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  return tex;
};

/** Low-res sign boards around the pitch. */
export const boardTexture = (text: string, bg: string, fg: string) =>
  make(`board-${text}-${bg}`, 512, 64, (ctx) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 64);
    ctx.font = "44px 'Lilita One', 'Arial Black', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = fg;
    ctx.fillText(text, 256, 34);
  }, true);
