import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { fileURLToPath } from "node:url";

const read = (path) => {
  const file = fileURLToPath(new URL(path, import.meta.url));
  return existsSync(file) ? parseEnv(readFileSync(file, "utf8")) : {};
};

// Precedência: padrões (.env.example) < .env local < variáveis de ambiente (Vercel).
export const config = {
  ...read("../.env.example"),
  ...read("../.env"),
  ...process.env,
};

export const escape = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

export const number = (key, max = 1e9) => {
  const raw = String(config[key] ?? "");
  const n = Number(raw.replace(",", "."));
  if (!raw.trim() || !Number.isFinite(n) || n < 0 || n > max)
    throw Error("Valor inválido em " + key);
  return n;
};

const round2 = (n) => Math.round(n * 100) / 100;
const decimal = (n, locale) =>
  Number(n).toLocaleString(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export const price = number("MENSAL");
export const totals = {};
for (const months of [3, 6, 12]) {
  const discount = number("DESCONTO_" + months, 100);
  totals[months] = config["TOTAL_" + months]
    ? number("TOTAL_" + months)
    : (price * months * (100 - discount)) / 100;
}

// Valor nominal de cada plano (1, 3 e 6 meses) — igual em reais e em dólar.
export const planAmounts = {
  "1": round2(price),
  "3": round2(totals[3]),
  "6": round2(totals[6]),
};

// Renderização padrão (português) usada no build estático do index.html.
export const format = (n) => escape(config.MOEDA || "R$ ") + decimal(n, "pt-BR");

// --- Localização por país ---------------------------------------------------
// Brasil fala português; os demais países hispânicos, espanhol; o resto, inglês.
const SPANISH = new Set([
  "ES", "MX", "AR", "CO", "CL", "PE", "VE", "UY", "PY", "BO", "EC",
  "CR", "PA", "DO", "GT", "HN", "NI", "SV", "PR", "CU", "GQ",
]);

export const languageOf = (country) => {
  const code = String(country || "").toUpperCase();
  if (code === "BR" || code === "PT") return "pt";
  if (SPANISH.has(code)) return "es";
  return "en";
};

// Só o Brasil paga em real; o restante do mundo em dólar.
export const currencyOf = (country) =>
  String(country || "").toUpperCase() === "BR" ? "BRL" : "USD";

export const money = (amount, currency = "USD") => {
  const brl = currency === "BRL";
  return (
    (brl ? config.MOEDA || "R$ " : config.MOEDA_USD || "US$ ") +
    decimal(amount, brl ? "pt-BR" : "en-US")
  );
};

// --- Gateway Cakto ----------------------------------------------------------
const trimSlash = (value) => String(value || "").replace(/\/+$/, "");
export const cakto = {
  clientId: config.CAKTO_CLIENT_ID || "",
  clientSecret: config.CAKTO_CLIENT_SECRET || "",
  clubSecret: config.CAKTO_CLUB_WEBHOOK_SECRET || "",
  webhookSecret: config.CAKTO_WEBHOOK_SECRET || "",
  apiBase: trimSlash(config.CAKTO_API_BASE || "https://api.cakto.com.br"),
  offers: {
    USD: {
      "1": config.CAKTO_OFFER_1 || "",
      "3": config.CAKTO_OFFER_3 || "",
      "6": config.CAKTO_OFFER_6 || "",
    },
    BRL: {
      "1": config.CAKTO_OFFER_BR_1 || "",
      "3": config.CAKTO_OFFER_BR_3 || "",
      "6": config.CAKTO_OFFER_BR_6 || "",
    },
  },
};

// Oferta (produto na Cakto) correspondente ao plano e à moeda do comprador.
export const offerFor = (currency, plan) =>
  (cakto.offers[currency] || {})[String(plan)] || "";
