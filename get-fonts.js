// node get-fonts.js  → downloads the web fonts once into src/fonts.css (open licence, OFL)
const fs = require("fs"), path = require("path");
const url = "https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,500&family=Spectral:ital,wght@0,400;0,500;1,400&family=Tiro+Devanagari+Hindi&display=swap";
(async () => {
  const css = await (await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36" } })).text();
  let out = "";
  for (const m of css.matchAll(/\/\* ([\w-]+) \*\/\s*(@font-face \{[^}]+\})/g)) {
    const deva = m[2].includes("Tiro"); if (m[1] !== (deva ? "devanagari" : "latin")) continue;
    const src = m[2].match(/url\(([^)]+)\)/)[1], buf = Buffer.from(await (await fetch(src)).arrayBuffer());
    console.log(m[1], (buf.length / 1024).toFixed(0), "KB", m[2].match(/family: '([^']+)/)[1]);
    out += m[2].replace(src, "data:font/woff2;base64," + buf.toString("base64")).replace(/\s+/g, " ") + "\n";
  }
  fs.writeFileSync(path.join(__dirname, "src/fonts.css"), out);
})();
