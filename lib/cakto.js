import { randomUUID } from "node:crypto";
import { cakto } from "./config.js";

// Cliente da API pública da Cakto. O token OAuth2 é reutilizado entre
// invocações da mesma instância e renovado perto de expirar.
let cached = { token: "", expiresAt: 0 };

export const caktoToken = async () => {
  if (cached.token && Date.now() < cached.expiresAt) return cached.token;
  const response = await fetch(cakto.apiBase + "/public_api/token/", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: cakto.clientId,
      client_secret: cakto.clientSecret,
    }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.access_token)
    throw Error(data?.detail || "Não foi possível autenticar na Cakto.");
  const ttl = Number(data.expires_in || 3600);
  cached = {
    token: data.access_token,
    expiresAt: Date.now() + Math.max(60, ttl - 120) * 1000,
  };
  return cached.token;
};

// Cria a cobrança. A chave de idempotência identifica cada intenção de compra
// (janela de 24h na Cakto), evitando cobranças duplicadas em retentativas.
export const createCharge = async (payload) => {
  const response = await fetch(cakto.apiBase + "/public_api/payments/", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + (await caktoToken()),
      "Content-Type": "application/json",
      "X-Idempotency-Key": randomUUID(),
    },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => null);
  return { ok: response.ok, status: response.status, data };
};
