import { geo, json } from "../lib/handlers.js";

export default function handler(req, res) {
  if (req.method !== "GET")
    return json(res, 405, { error: "Método não permitido." });
  return geo(req, res);
}
