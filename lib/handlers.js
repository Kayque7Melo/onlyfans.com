import qrcode from "qrcode-generator";
import { randomUUID } from "node:crypto";
import {
  cakto,
  config,
  planAmounts,
  money,
  currencyOf,
  languageOf,
  offerFor,
  number,
} from "./config.js";
import { hostedOffers, marketFor } from "./checkout-offers.js";
import { createCharge } from "./cakto.js";
import {
  hashPassword,
  verifyPassword,
  publicUser,
  isActive,
  sessionCookie,
  currentEmail,
  parseCookies,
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

// SVG do QR Code gerado a partir do texto copia-e-cola (BR Code).
const qrSvg = (text) => {
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  return qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
};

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

// País do comprador (Vercel injeta o header). Sem proxy, assume Brasil.
const countryOf = (req) =>
  String(req.headers["x-vercel-ip-country"] || "BR").toUpperCase();

const clientIp = (req) => {
  const forwarded = String(req.headers["x-forwarded-for"] || "")
    .split(",")[0]
    .trim();
  const ip =
    forwarded || req.headers["x-real-ip"] || req.socket?.remoteAddress || "";
  return String(ip).replace(/^::ffff:/, "");
};

// Telefone no formato aceito pela Cakto (só dígitos, com DDI).
const e164 = (raw, country) => {
  let digits = String(raw || "").replace(/\D/g, "");
  if (country === "BR" && digits && digits.length <= 11) digits = "55" + digits;
  return digits;
};

const firstError = (data) => {
  if (!data || typeof data !== "object") return "";
  if (typeof data.detail === "string") return data.detail;
  for (const value of Object.values(data))
    if (Array.isArray(value) && value.length) return String(value[0]);
  return "";
};

async function activate(email, plan, amount, orderId) {
  const user = await getUser(email);
  if (!user) return;
  if (orderId && user.subscription?.orderId === orderId) return;
  const paidAt = new Date();
  const expires = new Date(paidAt);
  expires.setMonth(expires.getMonth() + monthsFor(plan));
  user.subscription = {
    orderId,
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
  if (new URL(req.url || "/", "https://localhost").searchParams.get("access") === "telegram") {
    const invite = config.CLUB_INVITE_URL?.trim();
    if (!isActive(user) || !/^https:\/\/t\.me\/\+[A-Za-z0-9_-]+$/.test(invite))
      return res.writeHead(303, { Location: "/", "Cache-Control": "no-store" }).end();
    return res.writeHead(303, {
      Location: invite,
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
    }).end();
  }
  json(res, 200, { user: user ? publicUser(user) : null });
}

// País, idioma, moeda e valores para o front-end se adaptar ao visitante.
let fxCache;
async function referenceRate(currency) {
  if (!["EUR", "MXN"].includes(currency)) return null;
  if (!fxCache || Date.now() >= fxCache.expires) {
    try {
      const response = await fetch("https://api.frankfurter.dev/v1/latest?base=USD&symbols=EUR,MXN",
        { signal: AbortSignal.timeout(1500) });
      if (!response.ok) return null;
      const { rates, base } = await response.json();
      if (base !== "USD" || ![rates?.EUR, rates?.MXN].every(n => Number.isFinite(n) && n > 0)) return null;
      fxCache = { rates, expires: Date.now() + 3600000 };
    } catch { return null; }
  }
  return fxCache.rates[currency];
}

export async function geo(req, res) {
  const country = countryOf(req);
  const currency = currencyOf(country);
  const market = marketFor(country);
  const rate = await referenceRate(market.local);
  const formatter = rate && new Intl.NumberFormat(languageOf(country) + "-" + country, {
    style: "currency", currency: market.local, currencyDisplay: market.local === "MXN" ? "code" : "symbol",
  });
  const plans = {};
  for (const [plan, amount] of Object.entries(planAmounts)) {
    const months = Number(plan);
    plans[plan] = {
      methods: cakto.clubSecret ? market.methods.filter(key =>
        key === "international" ? offerFor(currency, plan) : hostedOffers[currency][key]?.[plan]
      ) : [],
      months,
      discount: months > 1 ? number("DESCONTO_" + months, 100) : 0,
      amount,
      baseLabel: money(amount, currency),
      label: rate ? "≈ " + formatter.format(amount * rate) : money(amount, currency),
    };
  }
  json(res, 200, {
    country,
    language: languageOf(country),
    localCurrency: market.local,
    currency,
    clientId: cakto.clientId,
    plans,
  });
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

// Cria a cobrança on-page (PIX ou cartão) e devolve os dados para o modal.
export async function pay(req, res) {
  const email = await currentEmail(req);
  const user = email ? await getUser(email) : null;
  if (!user) return json(res, 401, { error: "Faça login para assinar." });
  if (isActive(user)) return json(res, 409, { error: "Esta conta já tem acesso ativo." });
  const body = await readJson(req);
  if (!body) return json(res, 400, { error: "Requisição inválida." });
  if (!cakto.clientId || !cakto.clientSecret)
    return json(res, 503, { error: "Gateway de pagamento não configurado." });

  const plan = String(body.plan || "1");
  const amount = planAmounts[plan];
  if (!Object.hasOwn(planAmounts, plan) || !amount) return json(res, 400, { error: "Plano inválido." });

  const country = countryOf(req);
  const currency = currencyOf(country);
  const method = String(body.method || "");
  if (!["pix", "card", "wallet"].includes(method))
    return json(res, 400, { error: "Forma de pagamento inválida." });
  if (method === "pix" && currency !== "BRL")
    return json(res, 400, { error: "PIX disponível apenas para o Brasil." });

  const wallet = String(body.wallet || "");
  const hosted = method === "wallet";
  if (hosted && (!cakto.clubSecret || !marketFor(country).methods.includes(wallet)))
    return json(res, 400, { error: "Método indisponível para este país." });
  const offer = hosted && wallet !== "international"
    ? hostedOffers[currency][wallet]?.[plan]
    : offerFor(currency, plan);
  if (!offer)
    return json(res, 503, {
      error: "Este plano não está disponível para a sua região.",
    });

  if (hosted) {
    const callback = ["club", currency, wallet, randomUUID()].join("-");
    await setCharge(callback, { email, plan, amount, date: Date.now() });
    const url = new URL("https://pay.cakto.com.br/" + encodeURIComponent(offer));
    url.search = new URLSearchParams({ callback, email, confirmEmail: email });
    return json(res, 200, { url: url.href });
  }

  const name = String(body.name || user.username || "").trim();
  const phone = e164(body.phone, country);
  const doc = String(body.doc || "").replace(/\D/g, "");
  const fingerprint = String(body.fingerprint || "").trim().slice(0, 120);
  if (!name) return json(res, 400, { error: "Informe o nome completo." });
  if (phone.length < 10)
    return json(res, 400, { error: "Informe um telefone válido." });
  if (!fingerprint)
    return json(res, 400, { error: "Sessão inválida. Recarregue a página." });
  if (method === "pix" && doc.length !== 11)
    return json(res, 400, { error: "Informe um CPF válido para pagar com PIX." });

  const customer = {
    name,
    email: user.email,
    phone,
    fingerprint,
    ip: clientIp(req),
  };
  if (doc) {
    customer.docType = "cpf";
    customer.docNumber = doc;
  }

  const items = [{ offerId: offer, quantity: 1, offerType: "main" }];
  let payload;
  if (method === "pix") {
    payload = { paymentMethod: "pix", pixExpiresIn: 1800, customer, items };
  } else {
    const cardToken = String(body.cardToken || "").trim();
    const antifraud = String(body.antifraud || "").trim();
    if (!cardToken)
      return json(res, 400, { error: "Não foi possível validar o cartão." });
    payload = {
      paymentMethod: "credit_card",
      installments: 1,
      customer,
      card: { token: cardToken },
      antifraud_profiling_attempt_reference: antifraud,
      items,
    };
  }

  let result;
  try {
    result = await createCharge(payload);
  } catch (error) {
    return json(res, 502, {
      error: error.message || "Não foi possível contatar o gateway.",
    });
  }
  const order = result.data;
  if (!result.ok || !order?.id)
    return json(res, 502, {
      error: firstError(order) || "Não foi possível gerar a cobrança.",
    });

  const record = {
    email: user.email,
    plan,
    amount,
    currency,
    method,
    date: Date.now(),
  };
  await setCharge(order.id, record);
  if (order.refId) await setCharge(order.refId, record);

  if (method === "card" && order.status === "paid")
    await activate(user.email, plan, amount, order.id);

  const response = {
    id: order.id,
    refId: order.refId || "",
    status: order.status,
    method,
    amount,
    currency,
    label: money(amount, currency),
  };
  if (method === "pix") {
    const code = order.pix?.qrCode || "";
    response.pix = {
      code,
      svg: code ? qrSvg(code) : "",
      expiresAt: order.pix?.expirationDate || "",
    };
  }
  json(res, 200, response);
}

// Webhook da Cakto: confirma pagamentos e libera a assinatura.
export async function caktoWebhook(req, res) {
  const raw = await readRaw(req);
  let event;
  try {
    event = JSON.parse(raw || "{}");
  } catch {
    return json(res, 400, { error: "Payload inválido." });
  }
  if (![cakto.clubSecret, cakto.webhookSecret].filter(Boolean).includes(event?.secret))
    return json(res, 401, { error: "Origem não autorizada." });
  const data = event.data || {};
  if (event.event === "purchase_approved" && data.status === "paid") {
    const key = data.id || data.refId;
    const match = /^club-(BRL|USD)-([a-z_]+)-[a-f0-9-]{36}$/.exec(data.callback || "");
    if (match) {
      const [, currency, method] = match;
      const intent = await getCharge(data.callback);
      if (!intent) return json(res, 200, { ok: true });
      const expected = method === "international" ? offerFor(currency, intent.plan)
        : hostedOffers[currency][method]?.[intent.plan];
      if (expected && data.offer?.id === expected && key && data.currency === currency
          && Number(data.amount) >= intent.amount)
        await activate(intent.email, intent.plan, intent.amount, key);
      return json(res, 200, { ok: true });
    }
    if (cakto.webhookSecret && /^wallet-[a-f0-9-]{36}$/i.test(data.callback || "")) {
      const intent = await getCharge(data.callback);
      if (intent && data.currency === "BRL" && data.offer?.id === offerFor("BRL", intent.plan)
          && Number(data.amount) >= intent.amount && data.id) {
        await activate(intent.email, intent.plan, intent.amount, data.id);
      }
      return json(res, 200, { ok: true });
    }
    const record = key ? await getCharge(key) : null;
    if (record) await activate(record.email, record.plan, record.amount, key);
  }
  json(res, 200, { ok: true });
}
