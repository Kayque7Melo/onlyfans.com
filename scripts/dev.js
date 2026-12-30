import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { extname } from "node:path";
import { fileURLToPath } from "node:url";
import { config, number } from "../lib/config.js";
import { renderHtml } from "../lib/render.js";
import {
  me,
  signup,
  login,
  logout,
  geo,
  pay,
  caktoWebhook,
  json,
} from "../lib/handlers.js";

const at = (path) => fileURLToPath(new URL(path, import.meta.url));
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
  "site.js",
  "roboto-latin-wght-normal.woff2",
  config.CAPA,
  config.AVATAR,
]) {
  const type = types[extname(file).toLowerCase()];
  if (
    !type ||
    ([config.CAPA, config.AVATAR].includes(file) && !type.startsWith("image/")) ||
    /[\\/]/.test(file)
  )
    throw Error("Arquivo inválido em public: " + file);
  files.set("/" + encodeURIComponent(file), [
    type,
    readFileSync(at("../public/" + file)),
  ]);
}
files.set("/", ["text/html; charset=utf-8", renderHtml()]);

const csp =
  "default-src 'self'; " +
  "script-src 'self' https://cakto-sdk.pages.dev https://d354c9v5bptm0r.cloudfront.net https://mpi.braspag.com.br https://songbird.cardinalcommerce.com https://3ds2.pagar.me; " +
  "connect-src 'self' https://api.cakto.com.br https://d354c9v5bptm0r.cloudfront.net https://mpi.braspag.com.br https://songbird.cardinalcommerce.com https://3ds2.pagar.me https://kvnpji2t.jjysjnuego.com https://s.prod.fnswb.com; " +
  "img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; " +
  "frame-src https://mpi.braspag.com.br https://songbird.cardinalcommerce.com https://3ds2.pagar.me; " +
  "form-action 'self'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'";

const api = (req, res, url) => {
  const { pathname } = url;
  if (pathname === "/api/me" && req.method === "GET") return me(req, res);
  if (pathname === "/api/signup" && req.method === "POST") return signup(req, res);
  if (pathname === "/api/login" && req.method === "POST") return login(req, res);
  if (pathname === "/api/logout" && req.method === "POST") return logout(req, res);
  if (pathname === "/api/geo" && req.method === "GET") return geo(req, res);
  if (pathname === "/api/pay" && req.method === "POST") return pay(req, res);
  if (pathname === "/api/webhook/cakto" && req.method === "POST")
    return caktoWebhook(req, res);
  return json(res, 404, { error: "Rota não encontrada." });
};

createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  try {
    if (url.pathname.startsWith("/api/")) return await api(req, res, url);
    const entry = files.get(url.pathname);
    if (!entry || !["GET", "HEAD"].includes(req.method))
      return res.writeHead(404).end();
    res.writeHead(200, {
      "Content-Type": entry[0],
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": csp,
    });
    res.end(entry[1]);
  } catch {
    json(res, 500, { error: "Erro interno no servidor." });
  }
}).listen(number("PORT", 65535), "127.0.0.1", () =>
  console.log("http://127.0.0.1:" + config.PORT),
);
