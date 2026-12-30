import { createHmac, timingSafeEqual } from "node:crypto";
import { config, planAmounts, money, gateway } from "./config.js";
import {
  hashPassword,
  verifyPassword,
  publicUser,
  sessionCookie,
  currentEmail,
  parseCookies,
  subId,
} from "./auth.js";
import {
  getUser,
  listUsers,
  saveUser,
  setCharge,
  getCharge,
  delSession,
} from "./store.js";

export const json = (res, status, body, headers = {}) =>
  res
    .writeHead(status, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...headers,
    })
    .end(JSON.stringify(body));

const rawBody = (req) =>
  new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) req.destroy();
    });
    req.on("end", () => resolve(raw));
  });

// Usa req.body já analisado (Vercel) ou lê o stream (servidor Node local).
const readRaw = async (req) => {
  if (req.body !== undefined && req.body !== null)
    return typeof req.body === "string" ? req.body : JSON.stringify(req.body);
  return rawBody(req);
};

const readJson = async (req) => {
  if (req.body && typeof req.body === "object") return req.body;
  try {
    return JSON.parse((await readRaw(req)) || "{}");
  } catch {
    return null;
  }
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME = /^[\p{L}\p{N}._]{3,20}$/u;
const monthsFor = (plan) => Number(plan);

// A TichuPay só aceita webhook_url HTTPS. Sem APP_BASE_URL, a URL é derivada
// dos headers de proxy (Vercel); em conexão direta (dev local) o webhook é omitido
// e o status é confirmado pelo polling da tela de checkout.
const webhookBase = (req) => {
  let base = config.APP_BASE_URL;
  if (!base) {
    const proto = req.headers["x-forwarded-proto"];
    const host = req.headers["x-forwarded-host"] || req.headers.host;
    base = host && proto ? proto + "://" + host : "";
  }
  const clean = String(base).replace(/\/+$/, "");
  return clean.startsWith("https://") ? clean : "";
};

async function activate(email, plan, amount) {
  const user = await getUser(email);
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
  await saveUser(user);
}

export async function me(req, res) {
  const email = await currentEmail(req);
  const user = email ? await getUser(email) : null;
  json(res, 200, { user: user ? publicUser(user) : null });
}

export async function signup(req, res) {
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
  if (await getUser(email))
    return json(res, 409, { error: "Este e-mail já está cadastrado." });
  const users = await listUsers();
  if (
    Object.values(users).some(
      (user) => user.username.toLowerCase() === username.toLowerCase(),
    )
  )
    return json(res, 409, { error: "Este nome de usuário já está em uso." });
  const user = {
    email,
    username,
    password: hashPassword(password),
    createdAt: new Date().toISOString(),
    subscription: null,
  };
  await saveUser(user);
  json(
    res,
    200,
    { user: publicUser(user) },
    { "Set-Cookie": await sessionCookie(email) },
  );
}

export async function login(req, res) {
  const body = await readJson(req);
  if (!body) return json(res, 400, { error: "Requisição inválida." });
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  const user = await getUser(email);
  if (!user || !verifyPassword(password, user.password))
    return json(res, 401, { error: "E-mail ou senha incorretos." });
  json(
    res,
    200,
    { user: publicUser(user) },
    { "Set-Cookie": await sessionCookie(email) },
  );
}

export async function logout(req, res) {
  const token = parseCookies(req.headers.cookie).sid;
  if (token) await delSession(token);
  json(
    res,
    200,
    { ok: true },
    { "Set-Cookie": "sid=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0" },
  );
}

export async function createPix(req, res) {
  const email = await currentEmail(req);
  const user = email ? await getUser(email) : null;
  if (!user) return json(res, 401, { error: "Faça login para assinar." });
  const body = await readJson(req);
  const plan = String(body?.plan || "1");
  const amount = planAmounts[plan];
  if (!amount) return json(res, 400, { error: "Plano inválido." });
  if (!config.TICHUPAY_API_KEY)
    return json(res, 503, { error: "Gateway de pagamento não configurado." });
  const external = "sub_" + subId(email) + "_" + plan + "_" + Date.now();
  const payload = {
    amount: Number(amount.toFixed(2)),
    description: "Assinatura " + config.NOME + " (" + plan + " mes(es))",
    external_id: external,
    expiration: 1800,
  };
  const base = webhookBase(req);
  if (base) payload.webhook_url = base + "/api/webhook/tichupay";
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
  const record = { email, plan, amount, date: Date.now() };
  await setCharge(tx.id, record);
  if (tx.external_id) await setCharge(tx.external_id, record);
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

export async function pixStatus(req, res, id) {
  const email = await currentEmail(req);
  if (!email) return json(res, 401, { error: "Sessão expirada." });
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
    const record = await getCharge(id);
    if (record && record.email === email)
      await activate(record.email, record.plan, record.amount);
  }
  const user = await getUser(email);
  json(res, 200, {
    status: tx.status,
    subscription: user ? publicUser(user).subscription : null,
  });
}

export async function webhook(req, res) {
  const raw = await readRaw(req);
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
    const record = key ? await getCharge(key) : null;
    if (record) await activate(record.email, record.plan, record.amount);
  }
  json(res, 200, { ok: true });
}
