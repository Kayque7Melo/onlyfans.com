import { caktoWebhook, json } from "../../lib/handlers.js";

// Preserva os bytes crus do corpo, exigidos na validação da origem.
export const config = { api: { bodyParser: false } };

export default function handler(req, res) {
  if (req.method !== "POST")
    return json(res, 405, { error: "Método não permitido." });
  return caktoWebhook(req, res);
}
