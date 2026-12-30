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

export const localize = (n) =>
  n.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export const money = (n) => config.MOEDA + localize(n);
export const format = (n) => escape(config.MOEDA) + localize(n);

export const price = number("MENSAL");
export const totals = {};
for (const months of [3, 6, 12]) {
  const discount = number("DESCONTO_" + months, 100);
  totals[months] = config["TOTAL_" + months]
    ? number("TOTAL_" + months)
    : (price * months * (100 - discount)) / 100;
}
export const planAmounts = {
  "1": price,
  "3": totals[3],
  "6": totals[6],
  "12": totals[12],
};

export const apiBase = () =>
  (config.TICHUPAY_API_BASE || "https://tichupay.com").replace(/\/+$/, "");
export const gateway = (path, options) =>
  fetch(apiBase() + path, {
    ...options,
    headers: {
      "x-api-key": config.TICHUPAY_API_KEY || "",
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });
