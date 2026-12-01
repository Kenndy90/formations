// Extrait les textes lus de chaque vidéo de chapitre (videos.js) en JSON.
const out = {};
global.window = { Kit: { define(name, d) { d.init(null, null); out[name] = cur; }, video(body, ctx, cfg) { cur = cfg.scenes.map(s => s.dit); } } };
let cur = null;
require(process.argv[2]);
process.stdout.write(JSON.stringify(out, null, 1));
