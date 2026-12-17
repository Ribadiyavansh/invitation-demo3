// Builds invitation-single.html: the same page with every image inlined,
// so it can be sent as one file (WhatsApp document, email, Drive).
// Usage, from this folder:  python make-single-images.py  then  node build-single.js
const fs = require("fs");
const path = require("path");

const root = __dirname;
let html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const MIME = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };
const cache = {};

html = html.replace(/images\/[\w-]+\.(jpg|jpeg|png|webp)/g, (ref) => {
  if (ref.includes("og-cover")) return ref; // link previews need a real URL
  if (!cache[ref]) {
    // prefer the light copy from make-single-images.py, so the file stays small enough to send
    const light = path.join("images", "single", path.basename(ref, path.extname(ref)) + ".webp");
    const file = fs.existsSync(path.join(root, light)) ? path.join(root, light) : path.join(root, ref);
    if (!fs.existsSync(file)) { console.warn("missing", ref); return ref; }
    cache[ref] = `data:${MIME[path.extname(file)]};base64,` + fs.readFileSync(file).toString("base64");
    console.log("inlined", ref);
  }
  return cache[ref];
});

// og:image must stay a real URL for link previews, so point it back to the file
html = html.replace(/(<meta property="og:image" content=")data:[^"]+(")/, "$1images/og-cover.jpg$2");
// the preload is pointless once the image is inline
html = html.replace(/<link rel="preload" as="image" href="data:[^"]+">\n?/, "");

const out = path.join(root, "invitation-single.html");
fs.writeFileSync(out, html);
console.log(`wrote invitation-single.html (${(fs.statSync(out).size / 1048576).toFixed(2)} MB)`);
