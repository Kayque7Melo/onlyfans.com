import { createPix, json } from "../lib/handlers.js";

export default function handler(req, res) {
  if (req.method !== "POST") return json(res, 405, { error: "Método não permitido." });
  return createPix(req, res);
}
