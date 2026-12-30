import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { renderHtml } from "./lib/render.js";

const dir = fileURLToPath(new URL("./public", import.meta.url));
if (!existsSync(dir)) mkdirSync(dir);
writeFileSync(dir + "/index.html", renderHtml());
console.log("index.html gerado a partir dos placeholders.");
