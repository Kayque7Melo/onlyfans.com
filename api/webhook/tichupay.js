import { webhook, json } from "../../lib/handlers.js";

// Desativa o parser de corpo para preservar os bytes crus exigidos pelo HMAC.
export const config = { api: { bodyParser: false } };

export default function handler(req, res) {
  if (req.method !== "POST") return json(res, 405, { error: "Método não permitido." });
  return webhook(req, res);
}
