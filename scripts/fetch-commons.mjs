// Downloads freely licensed photos from Wikimedia Commons into public/media and
// records their credits, so the video can show the attribution the licence asks for.
//
//   node scripts/fetch-commons.mjs                 # every slot in the list below
//   node scripts/fetch-commons.mjs h07 e04         # only these slots
//
// Each slot is a narration line id (see guiones/peores-arbitrajes.json). The
// first search result with an accepted licence wins. Credits are merged into
// public/media/config.json ("credit") and listed in public/media/CREDITOS.md.
// Then run `node scripts/scan-media.mjs` and re-render. Re-running skips slots
// already downloaded. Node needs NODE_USE_ENV_PROXY=1 behind an HTTPS proxy.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const UA = "VideoIA-bot/1.0 (https://github.com/cintre4-stack/Video-ia)";
const API = "https://commons.wikimedia.org/w/api.php";
const OK_LICENSE =
  /^(cc0|public domain|pd|cc by(-sa)? [0-9.]+|cc-by(-sa)?-[0-9.]+)/i;

/** slot → Commons search queries, tried in order. */
const SLOTS = {
  a01: ["Graham Poll referee"],
  a03: ["Josip Šimunić"],
  b01: ["Frankenstadion Nürnberg 2006 World Cup", "Nuremberg stadium 2006"],
  b02: ["Cristiano Ronaldo 2006 Portugal"],
  b05: ["Deco Barcelona", "Deco footballer"],
  b06: ["Sepp Blatter"],
  c01: ["Free State Stadium Bloemfontein"],
  c02: ["Frank Lampard England"],
  c05: ["Wembley Stadium 1966", "1966 World Cup final"],
  d01: ["Stade de France"],
  d03: ["Thierry Henry France"],
  d04: ["Robbie Keane Ireland"],
  e01: ["Estadio Azteca"],
  e03: ["Diego Maradona 1986"],
  e06: ["Diego Maradona"],
  f01: ["Stamford Bridge stadium"],
  f05: ["Andrés Iniesta"],
  f06: ["Didier Drogba Chelsea"],
  g01: ["Gwangju World Cup Stadium"],
  g03: ["Fernando Morientes"],
  h01: ["Daejeon World Cup Stadium"],
  h04: ["Francesco Totti"],
  h06: ["Ahn Jung-hwan"],
  h07: ["Byron Moreno referee", "Byron Moreno"],
};

/** Lower-third name tag shown over each photo. */
const LABELS = {
  a01: "GRAHAM POLL",
  a03: "JOSIP ŠIMUNIĆ",
  b01: "NÚREMBERG",
  b02: "CRISTIANO RONALDO",
  b05: "DECO",
  b06: "SEPP BLATTER",
  c01: "BLOEMFONTEIN",
  c02: "FRANK LAMPARD",
  c05: "WEMBLEY 1966",
  d01: "STADE DE FRANCE",
  d03: "THIERRY HENRY",
  d04: "ROBBIE KEANE",
  e01: "ESTADIO AZTECA",
  e03: "DIEGO MARADONA",
  e06: "DIEGO MARADONA",
  f01: "STAMFORD BRIDGE",
  f05: "ANDRÉS INIESTA",
  f06: "DIDIER DROGBA",
  g01: "GWANGJU",
  g03: "FERNANDO MORIENTES",
  h01: "DAEJEON",
  h04: "FRANCESCO TOTTI",
  h06: "AHN JUNG-HWAN",
  h07: "BYRON MORENO",
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(params, tries = 10) {
  const url = `${API}?${new URLSearchParams({ format: "json", origin: "*", ...params })}`;
  for (let i = 0; i < tries; i++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.ok) return res.json();
    if (res.status !== 429 && res.status < 500)
      throw new Error(`${res.status} ${url}`);
    // Commons rate-limits shared cloud IPs; back off up to ~1 minute.
    await sleep(Math.min(60000, 5000 * 2 ** i));
  }
  throw new Error(`Rate limited: ${url}`);
}

const strip = (html = "") =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();

async function findPhoto(query) {
  const search = await api({
    action: "query",
    list: "search",
    srsearch: `${query} filetype:bitmap`,
    srnamespace: "6",
    srlimit: "10",
  });
  const titles = search.query.search.map((s) => s.title);
  if (!titles.length) return null;
  const info = await api({
    action: "query",
    titles: titles.join("|"),
    prop: "imageinfo",
    iiprop: "url|extmetadata|size|mime",
    iiurlwidth: "1920",
  });
  const pages = Object.values(info.query.pages);
  for (const title of titles) {
    const page = pages.find((p) => p.title === title);
    const ii = page?.imageinfo?.[0];
    if (!ii || !/jpeg|png/.test(ii.mime) || ii.width < 800) continue;
    const meta = ii.extmetadata ?? {};
    const license = strip(meta.LicenseShortName?.value);
    if (!OK_LICENSE.test(license)) continue;
    return {
      title,
      url: ii.thumburl ?? ii.url,
      page: ii.descriptionurl,
      author: strip(meta.Artist?.value) || "Autor desconocido",
      license,
    };
  }
  return null;
}

const only = process.argv.slice(2);
const dir = "public/media";
mkdirSync(dir, { recursive: true });
const cfgPath = `${dir}/config.json`;
const config = existsSync(cfgPath)
  ? JSON.parse(readFileSync(cfgPath, "utf8"))
  : {};
const credits = [];

for (const [slot, queries] of Object.entries(SLOTS)) {
  if (only.length && !only.includes(slot)) continue;
  if (!only.length && config[slot]?.source) {
    console.log(`${slot}: ya descargada`);
    continue;
  }
  let photo = null;
  try {
    for (const q of queries) {
      photo = await findPhoto(q);
      if (photo) break;
      await sleep(1500);
    }
  } catch (e) {
    console.log(`${slot}: ${e.message.split(":")[0]}, se reintentará en la próxima ejecución`);
    continue;
  }
  if (!photo) {
    console.log(`${slot}: sin foto con licencia libre`);
    continue;
  }
  const res = await fetch(photo.url, { headers: { "User-Agent": UA } });
  if (!res.ok) {
    console.log(`${slot}: descarga fallida (${res.status})`);
    continue;
  }
  const ext = photo.url.toLowerCase().endsWith(".png") ? "png" : "jpg";
  writeFileSync(`${dir}/${slot}.${ext}`, Buffer.from(await res.arrayBuffer()));
  const credit = `Foto: ${photo.author} · ${photo.license} · Wikimedia Commons`;
  config[slot] = {
    ...(config[slot] ?? {}),
    label: LABELS[slot],
    credit,
    source: photo.page,
  };
  credits.push(
    `| ${slot} | [${photo.title}](${photo.page}) | ${photo.author} | ${photo.license} |`,
  );
  console.log(`${slot}: ${photo.title} (${photo.license})`);
  await sleep(1500);
}

writeFileSync(cfgPath, JSON.stringify(config, null, 2) + "\n");
const all = Object.entries(config)
  .filter(([, c]) => c.source)
  .map(
    ([slot, c]) =>
      `| ${slot} | ${c.source} | ${c.credit.replace(/^Foto: /, "")} |`,
  );
writeFileSync(
  `${dir}/CREDITOS.md`,
  "# Créditos de las fotos (Wikimedia Commons)\n\nCópialos también en la descripción del vídeo de YouTube.\n\n| Plano | Fuente | Autor · licencia |\n| --- | --- | --- |\n" +
    all.join("\n") +
    "\n",
);
console.log(
  `\n${credits.length} foto(s) descargadas. Créditos en ${dir}/CREDITOS.md`,
);
