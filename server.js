import { createServer } from "node:http";
import {
  readFileSync,
  writeFileSync,
  existsSync,
  mkdirSync,
} from "node:fs";
import { parseEnv } from "node:util";
import { extname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  randomBytes,
  scryptSync,
  timingSafeEqual,
  createHash,
  createHmac,
} from "node:crypto";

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
const localize = (n) =>
  n.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const money = (n) => config.MOEDA + localize(n);
const format = (n) => escape(config.MOEDA) + localize(n);
const price = number("MENSAL");
const totals = {};
for (const months of [3, 6, 12]) {
  const discount = number("DESCONTO_" + months, 100);
  totals[months] = config["TOTAL_" + months]
    ? number("TOTAL_" + months)
    : (price * months * (100 - discount)) / 100;
}
const planAmounts = { "1": price, "3": totals[3], "6": totals[6], "12": totals[12] };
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
  data["plan" + months] =
    months + " MESES (" + discount.toLocaleString("pt-BR") + "% de desconto)";
  data["total" + months] = format(totals[months]);
}
for (const [plan, amount] of Object.entries(planAmounts))
  data["amount" + plan] = amount.toFixed(2);

/*
 * Autenticação e persistência local.
 * Usuários ficam em data/users.json com senha protegida por scrypt.
 * As sessões vivem em memória e no cookie HttpOnly "sid".
 */
if (!existsSync("data")) mkdirSync("data");
const users = (() => {
  try {
    return JSON.parse(readFileSync("data/users.json", "utf8"));
  } catch {
    return {};
  }
})();
const saveUsers = () =>
  writeFileSync("data/users.json", JSON.stringify(users, null, 2));
const sessions = new Map();
const charges = new Map();
const publicUser = (user) => ({
  email: user.email,
  username: user.username,
  subscription: user.subscription || null,
});
const hashPassword = (password) => {
  const salt = randomBytes(16).toString("hex");
  return salt + ":" + scryptSync(password, salt, 64).toString("hex");
};
const verifyPassword = (password, stored) => {
  const [salt, hash] = String(stored).split(":");
  const test = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return expected.length === test.length && timingSafeEqual(expected, test);
};
const parseCookies = (header = "") =>
  Object.fromEntries(
    header
      .split(";")
      .map((part) => part.trim().split("="))
      .filter(([key]) => key)
      .map(([key, ...rest]) => [key, decodeURIComponent(rest.join("="))]),
  );
const newSession = (email) => {
  const token = randomBytes(32).toString("hex");
  sessions.set(token, email);
  return token;
};
const currentUser = (req) => {
  const token = parseCookies(req.headers.cookie).sid;
  const email = token && sessions.get(token);
  return email ? users[email] : null;
};
const sessionCookie = (email) =>
  "sid=" +
  newSession(email) +
  "; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000";
const json = (res, status, body, headers = {}) =>
  res
    .writeHead(status, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...headers,
    })
    .end(JSON.stringify(body));
const readBody = (req) =>
  new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1e5) req.destroy();
    });
    req.on("end", () => resolve(raw));
  });
const readJson = async (req) => {
  try {
    return JSON.parse((await readBody(req)) || "{}");
  } catch {
    return null;
  }
};
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME = /^[\p{L}\p{N}._]{3,20}$/u;

const apiBase = () =>
  (config.TICHUPAY_API_BASE || "https://tichupay.com").replace(/\/+$/, "");
const gateway = (path, options) =>
  fetch(apiBase() + path, {
    ...options,
    headers: {
      "x-api-key": config.TICHUPAY_API_KEY || "",
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });
const monthsFor = (plan) => Number(plan);
const activate = (email, plan, amount) => {
  const user = users[email];
  if (!user) return;
  const paidAt = new Date();
  const expires = new Date(paidAt);
  expires.setMonth(expires.getMonth() + monthsFor(plan));
  user.subscription = {
    plan,
    status: "active",
    amount,
    paidAt: paidAt.toISOString(),
    expiresAt: expires.toISOString(),
  };
  saveUsers();
};

async function signup(req, res) {
  const body = await readJson(req);
  if (!body) return json(res, 400, { error: "Requisição inválida." });
  const email = String(body.email || "").trim().toLowerCase();
  const username = String(body.username || "").trim();
  const password = String(body.password || "");
  if (!EMAIL.test(email))
    return json(res, 400, { error: "Informe um e-mail válido." });
  if (!USERNAME.test(username))
    return json(res, 400, {
      error: "O nome de usuário deve ter de 3 a 20 caracteres.",
    });
  if (password.length < 6)
    return json(res, 400, { error: "A senha deve ter ao menos 6 caracteres." });
  if (users[email])
    return json(res, 409, { error: "Este e-mail já está cadastrado." });
  if (
    Object.values(users).some(
      (user) => user.username.toLowerCase() === username.toLowerCase(),
    )
  )
    return json(res, 409, { error: "Este nome de usuário já está em uso." });
  users[email] = {
    email,
    username,
    password: hashPassword(password),
    createdAt: new Date().toISOString(),
    subscription: null,
  };
  saveUsers();
  json(res, 200, { user: publicUser(users[email]) }, {
    "Set-Cookie": sessionCookie(email),
  });
}

async function login(req, res) {
  const body = await readJson(req);
  if (!body) return json(res, 400, { error: "Requisição inválida." });
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  const user = users[email];
  if (!user || !verifyPassword(password, user.password))
    return json(res, 401, { error: "E-mail ou senha incorretos." });
  json(res, 200, { user: publicUser(user) }, {
    "Set-Cookie": sessionCookie(email),
  });
}

async function createPix(req, res) {
  const user = currentUser(req);
  if (!user) return json(res, 401, { error: "Faça login para assinar." });
  const body = await readJson(req);
  const plan = String(body?.plan || "1");
  const amount = planAmounts[plan];
  if (!amount) return json(res, 400, { error: "Plano inválido." });
  if (!config.TICHUPAY_API_KEY)
    return json(res, 503, { error: "Gateway de pagamento não configurado." });
  const id = createHash("sha256").update(user.email).digest("hex").slice(0, 12);
  const external = "sub_" + id + "_" + plan + "_" + Date.now();
  const payload = {
    amount: Number(amount.toFixed(2)),
    description: "Assinatura " + config.NOME + " (" + plan + " mes(es))",
    external_id: external,
    expiration: 1800,
  };
  if (config.APP_BASE_URL)
    payload.webhook_url =
      config.APP_BASE_URL.replace(/\/+$/, "") + "/api/webhook/tichupay";
  let response;
  try {
    response = await gateway("/api/pix/create", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  } catch {
    return json(res, 502, { error: "Não foi possível contatar o gateway PIX." });
  }
  const result = await response.json().catch(() => null);
  const tx = result?.transaction;
  if (!response.ok || !tx)
    return json(res, 502, {
      error: result?.message || result?.error || "Falha ao gerar a cobrança PIX.",
    });
  const record = { email: user.email, plan, amount, date: Date.now() };
  charges.set(tx.id, record);
  if (tx.external_id) charges.set(tx.external_id, record);
  json(res, 200, {
    id: tx.id,
    status: tx.status,
    amount: tx.amount,
    amount_label: money(tx.amount),
    expires_at: tx.expires_at,
    pix: tx.pix_copia_cola,
    qr: tx.qr_code_base64,
  });
}

async function pixStatus(req, res, id) {
  const user = currentUser(req);
  if (!user) return json(res, 401, { error: "Sessão expirada." });
  if (!config.TICHUPAY_API_KEY)
    return json(res, 503, { error: "Gateway de pagamento não configurado." });
  let response;
  try {
    response = await gateway("/api/pix/" + encodeURIComponent(id), {
      method: "GET",
    });
  } catch {
    return json(res, 502, { error: "Não foi possível consultar o pagamento." });
  }
  const result = await response.json().catch(() => null);
  const tx = result?.transaction || result;
  if (!response.ok || !tx)
    return json(res, 502, { error: "Falha ao consultar a cobrança." });
  if (tx.status === "paid") {
    const record = charges.get(id);
    if (record && record.email === user.email)
      activate(record.email, record.plan, record.amount);
  }
  json(res, 200, {
    status: tx.status,
    subscription: publicUser(users[user.email]).subscription,
  });
}

async function webhook(req, res) {
  const raw = await readBody(req);
  const secret = config.TICHUPAY_WEBHOOK_SECRET;
  if (secret) {
    const header = req.headers["x-webhook-signature"] || "";
    const parts = Object.fromEntries(
      header.split(",").map((p) => p.split("=")),
    );
    const expected = createHmac("sha256", secret)
      .update((parts.t || "") + "." + raw)
      .digest("hex");
    const given = Buffer.from(parts.v1 || "");
    const want = Buffer.from(expected);
    if (given.length !== want.length || !timingSafeEqual(given, want))
      return json(res, 401, { error: "Assinatura inválida." });
  }
  let event;
  try {
    event = JSON.parse(raw || "{}");
  } catch {
    return json(res, 400, { error: "Payload inválido." });
  }
  const tx = event?.data?.transaction || event?.transaction || event?.data || {};
  const paid =
    event?.event === "payment.confirmed" ||
    event?.type === "payment.confirmed" ||
    tx?.status === "paid";
  if (paid) {
    const key = tx.external_id || tx.id;
    const record = charges.get(key);
    if (record) activate(record.email, record.plan, record.amount);
  }
  json(res, 200, { ok: true });
}

const api = (req, res, url) => {
  const { pathname } = url;
  if (pathname === "/api/me" && req.method === "GET") {
    const user = currentUser(req);
    return json(res, 200, { user: user ? publicUser(user) : null });
  }
  if (pathname === "/api/signup" && req.method === "POST") return signup(req, res);
  if (pathname === "/api/login" && req.method === "POST") return login(req, res);
  if (pathname === "/api/logout" && req.method === "POST") {
    const token = parseCookies(req.headers.cookie).sid;
    if (token) sessions.delete(token);
    return json(res, 200, { ok: true }, {
      "Set-Cookie": "sid=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0",
    });
  }
  if (pathname === "/api/pix" && req.method === "POST") return createPix(req, res);
  if (pathname.startsWith("/api/pix/") && req.method === "GET")
    return pixStatus(req, res, decodeURIComponent(pathname.slice(9)));
  if (pathname === "/api/webhook/tichupay" && req.method === "POST")
    return webhook(req, res);
  return json(res, 404, { error: "Rota não encontrada." });
};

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
const csp =
  "default-src 'self'; connect-src 'self'; img-src 'self' data:; " +
  "form-action 'self'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'";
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
