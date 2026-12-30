import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Redis } from "@upstash/redis";
import { createClient } from "@supabase/supabase-js";
import { config } from "./config.js";

/*
 * Persistência em cascata:
 *   1. Supabase (Postgres) — contas, sessões e cobranças (preferido).
 *   2. Upstash Redis / Vercel KV — fallback quando o Supabase não está
 *      configurado ou ainda não está pronto (ex.: tabelas não criadas).
 *   3. Memória + data/users.json — apenas desenvolvimento local.
 */

// --- Supabase ---------------------------------------------------------------
const supabaseUrl = config.SUPABASE_URL || config.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = config.SUPABASE_SECRET_KEY || "";
const db =
  supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;

const SESSION_TTL = 2592000; // 30 dias

const fromRow = (row) => ({
  email: row.email,
  username: row.username,
  password: row.password,
  createdAt: row.created_at,
  subscription: row.subscription || null,
});

// Executa a operação no Supabase; se falhar (indisponível ou tabela ausente),
// registra o erro e sinaliza para usar o backend de fallback.
const viaSupabase = async (run) => {
  if (!db) return { ready: false };
  try {
    return { ready: true, value: await run(db) };
  } catch (error) {
    console.error(
      "[store] Supabase indisponível, usando fallback:",
      error?.message || String(error),
    );
    return { ready: false };
  }
};

// --- Redis / KV -------------------------------------------------------------
const url = config.KV_REST_API_URL || config.UPSTASH_REDIS_REST_URL || "";
const token = config.KV_REST_API_TOKEN || config.UPSTASH_REDIS_REST_TOKEN || "";
const redis = url && token ? new Redis({ url, token }) : null;

// --- Memória (dev) ----------------------------------------------------------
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
  const sb = await viaSupabase(async (d) => {
    const { data, error } = await d.from("users").select("*");
    if (error) throw error;
    return data;
  });
  if (sb.ready) {
    const out = {};
    for (const row of sb.value) out[row.email] = fromRow(row);
    return out;
  }
  if (redis) {
    const all = (await redis.hgetall("users")) || {};
    const out = {};
    for (const [key, value] of Object.entries(all)) out[key] = parse(value);
    return out;
  }
  return mem.users;
}

export async function getUser(email) {
  const sb = await viaSupabase(async (d) => {
    const { data, error } = await d
      .from("users")
      .select("*")
      .eq("email", email)
      .maybeSingle();
    if (error) throw error;
    return data;
  });
  if (sb.ready) return sb.value ? fromRow(sb.value) : null;
  if (redis) {
    const value = await redis.hget("users", email);
    return value ? parse(value) : null;
  }
  return mem.users[email] || null;
}

export async function saveUser(user) {
  const sb = await viaSupabase(async (d) => {
    const { error } = await d.from("users").upsert({
      email: user.email,
      username: user.username,
      password: user.password,
      created_at: user.createdAt,
      subscription: user.subscription || null,
    });
    if (error) throw error;
  });
  if (sb.ready) return;
  if (redis) {
    await redis.hset("users", { [user.email]: user });
    return;
  }
  mem.users[user.email] = user;
  save();
}

export async function setSession(token, email) {
  const sb = await viaSupabase(async (d) => {
    const { error } = await d.from("sessions").upsert({
      token,
      email,
      created_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + SESSION_TTL * 1000).toISOString(),
    });
    if (error) throw error;
  });
  if (sb.ready) return;
  if (redis) {
    await redis.set("session:" + token, email, { ex: SESSION_TTL });
    return;
  }
  mem.sessions.set(token, email);
}

export async function getSession(token) {
  if (!token) return null;
  const sb = await viaSupabase(async (d) => {
    const { data, error } = await d
      .from("sessions")
      .select("email, expires_at")
      .eq("token", token)
      .maybeSingle();
    if (error) throw error;
    return data;
  });
  if (sb.ready) {
    if (!sb.value || new Date(sb.value.expires_at).getTime() < Date.now())
      return null;
    return sb.value.email;
  }
  if (redis) return (await redis.get("session:" + token)) || null;
  return mem.sessions.get(token) || null;
}

export async function delSession(token) {
  if (!token) return;
  const sb = await viaSupabase(async (d) => {
    const { error } = await d.from("sessions").delete().eq("token", token);
    if (error) throw error;
  });
  if (sb.ready) return;
  if (redis) {
    await redis.del("session:" + token);
    return;
  }
  mem.sessions.delete(token);
}

export async function setCharge(id, record) {
  const sb = await viaSupabase(async (d) => {
    const { error } = await d.from("charges").upsert({
      id,
      email: record.email,
      plan: String(record.plan),
      amount: record.amount,
      created_at: new Date(record.date || Date.now()).toISOString(),
    });
    if (error) throw error;
  });
  if (sb.ready) return;
  if (redis) {
    await redis.set("charge:" + id, record, { ex: 86400 });
    return;
  }
  mem.charges.set(id, record);
}

export async function getCharge(id) {
  const sb = await viaSupabase(async (d) => {
    const { data, error } = await d
      .from("charges")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return data;
  });
  if (sb.ready)
    return sb.value
      ? {
          email: sb.value.email,
          plan: sb.value.plan,
          amount: Number(sb.value.amount),
          date: new Date(sb.value.created_at).getTime(),
        }
      : null;
  if (redis) return (await redis.get("charge:" + id)) || null;
  return mem.charges.get(id) || null;
}
