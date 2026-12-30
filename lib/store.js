import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Redis } from "@upstash/redis";
import { config } from "./config.js";

/*
 * Persistência: usa Upstash Redis / Vercel KV quando configurado.
 * Sem as credenciais, cai para memória + arquivo local (uso em dev).
 */
const url = config.KV_REST_API_URL || config.UPSTASH_REDIS_REST_URL || "";
const token = config.KV_REST_API_TOKEN || config.UPSTASH_REDIS_REST_TOKEN || "";
const redis = url && token ? new Redis({ url, token }) : null;
export const persistent = Boolean(redis);

const DIR = fileURLToPath(new URL("../data", import.meta.url));
const FILE = DIR + "/users.json";
const load = () => {
  try {
    return JSON.parse(readFileSync(FILE, "utf8"));
  } catch {
    return {};
  }
};
const save = () => {
  try {
    if (!existsSync(DIR)) mkdirSync(DIR);
    writeFileSync(FILE, JSON.stringify(mem.users, null, 2));
  } catch {}
};
const mem = { users: load(), sessions: new Map(), charges: new Map() };
const parse = (value) => (typeof value === "string" ? JSON.parse(value) : value);

export async function listUsers() {
  if (redis) {
    const all = (await redis.hgetall("users")) || {};
    const out = {};
    for (const [key, value] of Object.entries(all)) out[key] = parse(value);
    return out;
  }
  return mem.users;
}

export async function getUser(email) {
  if (redis) {
    const value = await redis.hget("users", email);
    return value ? parse(value) : null;
  }
  return mem.users[email] || null;
}

export async function saveUser(user) {
  if (redis) {
    await redis.hset("users", { [user.email]: user });
    return;
  }
  mem.users[user.email] = user;
  save();
}

export async function setSession(token, email) {
  if (redis) {
    await redis.set("session:" + token, email, { ex: 2592000 });
    return;
  }
  mem.sessions.set(token, email);
}

export async function getSession(token) {
  if (!token) return null;
  if (redis) return (await redis.get("session:" + token)) || null;
  return mem.sessions.get(token) || null;
}

export async function delSession(token) {
  if (redis) {
    await redis.del("session:" + token);
    return;
  }
  mem.sessions.delete(token);
}

export async function setCharge(id, record) {
  if (redis) {
    await redis.set("charge:" + id, record, { ex: 86400 });
    return;
  }
  mem.charges.set(id, record);
}

export async function getCharge(id) {
  if (redis) return (await redis.get("charge:" + id)) || null;
  return mem.charges.get(id) || null;
}
