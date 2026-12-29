import * as THREE from "three";
import { random } from "remotion";

// Texturas dibujadas en canvas, creadas una sola vez.
const cache = new Map<string, THREE.CanvasTexture>();

const make = (
  key: string,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
  repeat?: [number, number],
) => {
  const hit = cache.get(key);
  if (hit) return hit;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (repeat) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(...repeat);
  }
  cache.set(key, tex);
  return tex;
};

export const cobble = (rx: number, ry: number) =>
  make(
    `cobble${rx},${ry}`,
    512,
    512,
    (ctx) => {
      const n = 8;
      const img = ctx.createImageData(512, 512);
      const pts = Array.from({ length: n * n }, (_, i) => [
        0.15 + random(`cx${i}`) * 0.7,
        0.15 + random(`cy${i}`) * 0.7,
        random(`cs${i}`),
      ]);
      for (let y = 0; y < 512; y++) {
        for (let x = 0; x < 512; x++) {
          const u = (x / 512) * n;
          const v = (y / 512) * n;
          let d1 = 9;
          let d2 = 9;
          let shade = 0;
          for (let j = -1; j <= 1; j++) {
            for (let i = -1; i <= 1; i++) {
              const cx = Math.floor(u) + i;
              const cy = Math.floor(v) + j;
              const p = pts[((cy + n) % n) * n + ((cx + n) % n)];
              const d = Math.hypot(cx + p[0] - u, cy + p[1] - v);
              if (d < d1) {
                d2 = d1;
                d1 = d;
                shade = p[2];
              } else if (d < d2) d2 = d;
            }
          }
          const edge = Math.min(1, (d2 - d1) / 0.12);
          const c = (112 + shade * 34) * (0.5 + 0.5 * edge);
          img.data.set([c, c * 1.01, c * 1.07, 255], (y * 512 + x) * 4);
        }
      }
      ctx.putImageData(img, 0, 0);
    },
    [rx, ry],
  );

const speckle = (
  ctx: CanvasRenderingContext2D,
  size: number,
  count: number,
  colors: string[],
) => {
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(random(`sx${i}`) * size, random(`sy${i}`) * size, 2, 5);
  }
};

export const grass = () =>
  make(
    "grass",
    256,
    256,
    (ctx) => {
      ctx.fillStyle = "#4fa03a";
      ctx.fillRect(0, 0, 256, 256);
      speckle(ctx, 256, 5000, ["#5bb244", "#438f31", "#67bd4d", "#3c842c"]);
    },
    [40, 40],
  );

export const planks = (color: string, line: string) =>
  make(
    `planks${color}`,
    256,
    256,
    (ctx) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = line;
      for (let y = 0; y < 256; y += 32) ctx.fillRect(0, y, 256, 4);
    },
    [1, 1],
  );

export const tiles = (color: string, line: string) =>
  make(
    `tiles${color}`,
    256,
    256,
    (ctx) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = line;
      for (let r = 0; r < 8; r++) {
        ctx.fillRect(0, r * 32, 256, 5);
        for (let c = 0; c < 4; c++)
          ctx.fillRect(c * 64 + (r % 2) * 32, r * 32, 5, 32);
      }
    },
    [2, 1],
  );

export type Face =
  | "smile"
  | "scream"
  | "sleep"
  | "flat"
  | "grin"
  | "sad"
  | "wow";

export const face = (kind: Face, mustache?: string) =>
  make(`face${kind}${mustache ?? ""}`, 256, 256, (ctx) => {
    ctx.lineCap = "round";
    ctx.lineWidth = 11;
    ctx.strokeStyle = ctx.fillStyle = "#15151c";
    const eye = (x: number, rx: number, ry: number) => {
      ctx.fillStyle = "#15151c";
      ctx.beginPath();
      ctx.ellipse(x, 96, rx, ry, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(x + rx * 0.3, 96 - ry * 0.4, rx * 0.32, 0, 7);
      ctx.fill();
    };
    const curve = (
      x1: number,
      y1: number,
      cx: number,
      cy: number,
      x2: number,
      y2: number,
    ) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cx, cy, x2, y2);
      ctx.stroke();
    };
    const mouth = (y: number, rx: number, ry: number) => {
      ctx.fillStyle = "#5c1420";
      ctx.beginPath();
      ctx.ellipse(128, y, rx, ry, 0, 0, 7);
      ctx.fill();
      ctx.stroke();
    };
    if (kind === "sleep") {
      curve(56, 96, 78, 116, 100, 96);
      curve(156, 96, 178, 116, 200, 96);
      mouth(172, 12, 14);
    } else if (kind === "scream") {
      eye(78, 25, 34);
      eye(178, 25, 34);
      curve(46, 46, 72, 22, 100, 34);
      curve(156, 34, 184, 22, 210, 46);
      mouth(188, 36, 44);
    } else if (kind === "wow") {
      eye(78, 20, 27);
      eye(178, 20, 27);
      mouth(178, 17, 20);
    } else {
      eye(78, 17, 25);
      eye(178, 17, 25);
      if (kind === "smile") curve(82, 160, 128, 208, 174, 160);
      if (kind === "flat") curve(94, 178, 128, 178, 162, 178);
      if (kind === "sad") {
        curve(84, 194, 128, 152, 172, 194);
        curve(48, 62, 76, 44, 98, 38);
        curve(158, 38, 180, 44, 208, 62);
      }
      if (kind === "grin") {
        ctx.beginPath();
        ctx.moveTo(68, 154);
        ctx.quadraticCurveTo(128, 172, 188, 154);
        ctx.quadraticCurveTo(176, 224, 128, 224);
        ctx.quadraticCurveTo(80, 224, 68, 154);
        ctx.fillStyle = "#fff";
        ctx.fill();
        ctx.stroke();
      }
    }
    if (mustache) {
      ctx.fillStyle = mustache;
      ctx.beginPath();
      ctx.moveTo(128, 134);
      ctx.quadraticCurveTo(70, 118, 34, 164);
      ctx.quadraticCurveTo(84, 176, 128, 154);
      ctx.quadraticCurveTo(172, 176, 222, 164);
      ctx.quadraticCurveTo(186, 118, 128, 134);
      ctx.fill();
    }
  });

/** Cartel de texto: líneas centradas sobre un fondo de color. */
export const sign = (
  lines: string[],
  bg: string,
  fg: string,
  w = 512,
  h = 256,
) =>
  make(`sign${lines.join("|")}${bg}`, w, h, (ctx) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.fillStyle = fg;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const step = (h - 50) / lines.length;
    lines.forEach((l, i) => {
      let size = step * 0.8;
      do {
        ctx.font = `900 ${size}px Inter, sans-serif`;
        size -= 2;
      } while (ctx.measureText(l).width > w - 70);
      ctx.fillText(l, w / 2, 25 + step * (i + 0.5));
    });
  });

export const clock = (hora: number) =>
  make(`clock${hora}`, 256, 256, (ctx) => {
    ctx.fillStyle = "#fff6d8";
    ctx.fillRect(0, 0, 256, 256);
    ctx.translate(128, 128);
    ctx.strokeStyle = "#22222c";
    ctx.lineCap = "round";
    for (let i = 0; i < 12; i++) {
      ctx.lineWidth = i % 3 ? 5 : 11;
      ctx.beginPath();
      ctx.moveTo(0, -112);
      ctx.lineTo(0, i % 3 ? -100 : -92);
      ctx.stroke();
      ctx.rotate(Math.PI / 6);
    }
    ctx.lineWidth = 14;
    ctx.beginPath();
    const a = (hora * Math.PI) / 6;
    ctx.moveTo(Math.sin(a) * 58, -Math.cos(a) * 58);
    ctx.lineTo(0, 0);
    ctx.stroke();
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -84);
    ctx.stroke();
  });

/** Degradado cálido para halos de luz. */
export const halo = () =>
  make("halo", 128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    g.addColorStop(0, "rgba(255,214,130,.9)");
    g.addColorStop(0.3, "rgba(255,190,90,.35)");
    g.addColorStop(1, "rgba(255,170,60,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  });

/** Toldo a rayas de las tiendas. */
export const stripes = (color: string) =>
  make(`stripes${color}`, 512, 128, (ctx) => {
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = i % 2 ? "#ffffff" : color;
      ctx.fillRect((i * 512) / 12, 0, 43, 104);
      ctx.beginPath();
      ctx.arc((i + 0.5) * (512 / 12), 104, 21, 0, Math.PI);
      ctx.fill();
    }
  });

export const lava = () =>
  make(
    "lava",
    512,
    512,
    (ctx) => {
      ctx.fillStyle = "#d92a0c";
      ctx.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 90; i++) {
        const x = random(`lx${i}`) * 512;
        const y = random(`ly${i}`) * 512;
        const r = 14 + random(`lr${i}`) * 46;
        ctx.fillStyle = ["#ff5a14", "#ff8a1f", "#b71c08", "#ffb52e"][i % 4];
        ctx.globalAlpha = 0.6;
        // se repite en los bordes para que la textura empalme
        for (const ox of [-512, 0, 512]) {
          for (const oy of [-512, 0, 512]) {
            ctx.beginPath();
            ctx.ellipse(x + ox, y + oy, r, r * 0.5, i, 0, 7);
            ctx.fill();
          }
        }
      }
    },
    [2, 11],
  );
