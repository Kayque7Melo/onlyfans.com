import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { parseEnv } from "node:util";
import { extname } from "node:path";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const defaults = parseEnv(readFileSync(".env.example", "utf8"));
const overrides = existsSync(".env")
  ? parseEnv(readFileSync(".env", "utf8"))
  : {};
const config = { ...defaults, ...overrides, ...process.env };
const escape = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const number = (key, max = 1e9) => {
  const n = Number(config[key].replace(",", "."));
  if (!config[key].trim() || !Number.isFinite(n) || n < 0 || n > max)
    throw Error("Valor inválido em " + key);
  return n;
};
const format = (n) =>
  escape(config.MOEDA) +
  n.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const price = number("MENSAL");
const icon = (id) =>
  '<svg aria-hidden="true"><use href="#icon-' + id + '"/></svg>';
const data = {
  icons: readFileSync("icons.svg", "utf8"),
  badge: config.VERIFICADO === "true" ? icon("verified") : "",
  bio: escape(config.DESCRICAO)
    .replaceAll("\\n", "\n")
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"),
  monthly: format(price) + " " + escape(config.SUFIXO),
};
for (const months of [3, 6, 12]) {
  const discount = number("DESCONTO_" + months, 100);
  const total = config["TOTAL_" + months]
    ? number("TOTAL_" + months)
    : (price * months * (100 - discount)) / 100;
  data["plan" + months] =
    months + " MESES (" + discount.toLocaleString("pt-BR") + "% de desconto)";
  data["total" + months] = format(total);
}
const types = {
  ".css": "text/css",
  ".js": "text/javascript",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
};
const files = new Map();
for (const file of [
  "style.css",
  "favicon.png",
  "app.js",
  "roboto-latin-wght-normal.woff2",
  config.CAPA,
  config.AVATAR,
]) {
  const type = types[extname(file).toLowerCase()];
  if (
    !type ||
    ([config.CAPA, config.AVATAR].includes(file) &&
      !type.startsWith("image/")) ||
    /[\\/]/.test(file)
  )
    throw Error("Arquivo inválido em public: " + file);
  files.set("/" + encodeURIComponent(file), [
    type,
    readFileSync("public/" + file),
  ]);
}
for (const key of ["CAPA", "AVATAR"])
  data[key] = encodeURIComponent(config[key]);
const html = readFileSync("index.html", "utf8").replace(
  /{{([\w-]+)}}/g,
  (_, key) => {
    if (key.startsWith("i-")) return icon(key.slice(2));
    if (Object.hasOwn(data, key)) return data[key];
    if (!/^[A-Z_]+$/.test(key) || !Object.hasOwn(defaults, key))
      throw Error(key);
    return escape(config[key]);
  },
);
files.set("/", ["text/html; charset=utf-8", html]);
createServer((req, res) => {
  const entry = files.get(req.url.split("?")[0]);
  if (!entry || !["GET", "HEAD"].includes(req.method))
    return res.writeHead(404).end();
  res.writeHead(200, {
    "Content-Type": entry[0],
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy":
      "default-src 'self'; connect-src 'none'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'",
  });
  res.end(entry[1]);
}).listen(number("PORT", 65535), "127.0.0.1", () =>
  console.log("http://127.0.0.1:" + config.PORT),
);
