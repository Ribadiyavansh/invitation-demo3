// node build-single.js  → index.html (loads images/) and invitation-single.html (one file with everything inside)
const fs = require("fs"), path = require("path"), esbuild = require("esbuild");
const at = p => path.join(__dirname, p);
const names = ["door", "sky", "flowers", "wall", "cloth", ...["dusk", "wedding"].flatMap(n => [n, "sky-" + n]), ...["mehendi", "haldi", "brunch"].map(n => "sky-" + n), ...["mehendi", "haldi", "wedding", "brunch"].flatMap(n => ["crowd-" + n, "close-" + n]), ...[1, 2, 3, 4, 5, 6].map(n => "photo-" + n)];
const page = fs.readFileSync(at("src/page.html"), "utf8"), fonts = fs.readFileSync(at("src/fonts.css"), "utf8");
for (const [file, inline] of [["index.html", false], ["invitation-single.html", true]]) {
  const pics = Object.fromEntries(names.map(n => [n, inline ? "data:image/webp;base64," + fs.readFileSync(at(`images/${n}.webp`)).toString("base64") : `images/${n}.webp`]));
  const js = esbuild.buildSync({ entryPoints: [at("src/main.js")], bundle: true, define: { PHOTOS: JSON.stringify(pics) }, minify: true, format: "iife", target: "es2020", write: false, legalComments: "none" }).outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
  const out = page.replace("/*FONTS*/", () => fonts).replace("<!--SCRIPT-->", () => `<!-- includes three.js (MIT licence, threejs.org) -->\n<script>${js}</script>`);
  fs.writeFileSync(at(file), out); console.log(file, (out.length / 1024).toFixed(0), "KB");
}
