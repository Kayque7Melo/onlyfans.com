import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  config,
  escape,
  number,
  format,
  price,
  totals,
  planAmounts,
} from "./config.js";

const at = (path) => fileURLToPath(new URL(path, import.meta.url));
const icon = (id) =>
  '<svg aria-hidden="true"><use href="#icon-' + id + '"/></svg>';

export function renderHtml() {
  const data = {
    icons: readFileSync(at("../icons.svg"), "utf8"),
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
  for (const key of ["CAPA", "AVATAR"])
    data[key] = encodeURIComponent(config[key]);
  return readFileSync(at("../index.html"), "utf8").replace(
    /\{\{([\w-]+)\}\}/g,
    (_, key) => {
      if (key.startsWith("i-")) return icon(key.slice(2));
      if (Object.hasOwn(data, key)) return data[key];
      if (config[key] !== undefined) return escape(config[key]);
      throw Error("Placeholder desconhecido: " + key);
    },
  );
}
