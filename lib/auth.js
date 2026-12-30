import {
  randomBytes,
  scryptSync,
  timingSafeEqual,
  createHash,
} from "node:crypto";
import { getSession, setSession } from "./store.js";

export const hashPassword = (password) => {
  const salt = randomBytes(16).toString("hex");
  return salt + ":" + scryptSync(password, salt, 64).toString("hex");
};

export const verifyPassword = (password, stored) => {
  try {
    const [salt, hash] = String(stored).split(":");
    const test = scryptSync(password, salt, 64);
    const expected = Buffer.from(hash, "hex");
    return expected.length === test.length && timingSafeEqual(expected, test);
  } catch {
    return false;
  }
};

export const parseCookies = (header = "") =>
  Object.fromEntries(
    header
      .split(";")
      .map((part) => part.trim().split("="))
      .filter(([key]) => key)
      .map(([key, ...rest]) => [key, decodeURIComponent(rest.join("="))]),
  );

export const isActive = user => user?.subscription?.status === "active"
  && Date.parse(user.subscription.expiresAt) > Date.now();

export const publicUser = (user) => ({
  email: user.email,
  username: user.username,
  subscription: isActive(user) ? user.subscription : null,
});

export const sessionCookie = async (email) => {
  const token = randomBytes(32).toString("hex");
  await setSession(token, email);
  return "sid=" + token + "; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000";
};

export const currentEmail = async (req) =>
  getSession(parseCookies(req.headers.cookie).sid);

export const subId = (email) =>
  createHash("sha256").update(email).digest("hex").slice(0, 12);
