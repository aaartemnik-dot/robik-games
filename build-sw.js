// Собирает sw.js — офлайн-кэш сайта «Игры Робика».
// Запуск из папки сайта:  node build-sw.js   (после добавления новых файлов игр)
const fs = require("fs"), { execSync } = require("child_process");
const files = execSync("git ls-files", { encoding: "utf8" }).split("\n").filter(Boolean);
const keep = f =>
  /^games\//.test(f) && !/\.(md|txt)$/.test(f) ||
  /^vendor\//.test(f) ||
  /^media\/icons\//.test(f) || /^media\/[^/]+\/cover-\d\.jpg$/.test(f) || /^media\/videos\/.+\.jpg$/.test(f) ||
  ["index.html", "data.js", "robik.js", "robik-px.js", "online/net.js", "online/firebase-config.js", "manifest.webmanifest"].includes(f);
const list = ["./", ...files.filter(keep).map(f => "./" + f)];
const version = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 12);
const sw = fs.readFileSync("sw.template.js", "utf8").replace("__VERSION__", version).replace("__FILES__", JSON.stringify(list, null, 0));
fs.writeFileSync("sw.js", sw);
console.log("sw.js: версия " + version + ", файлов " + list.length);
