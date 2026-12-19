/** Login do painel: senha em ADMIN_PASSWORD, sessão em cookie assinado (só servidor). */
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const COOKIE = "kbau_admin";
const DAYS = 7;

export function adminPassword() {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  // em desenvolvimento local há uma senha padrão; em produção é obrigatório configurar
  return process.env.NODE_ENV === "production" ? null : "kbau";
}

const secret = () => process.env.ADMIN_SECRET || adminPassword() || "";
const sign = (v: string) => createHmac("sha256", secret()).update(v).digest("hex");

export function checkPassword(input: string) {
  const pw = adminPassword();
  if (!pw) return false;
  const a = Buffer.from(sign(`pw:${input}`));
  const b = Buffer.from(sign(`pw:${pw}`));
  return a.length === b.length && timingSafeEqual(a, b);
}

export function createToken() {
  const exp = Date.now() + DAYS * 864e5;
  return `${exp}.${sign(`session:${exp}`)}`;
}

export function validToken(token?: string) {
  if (!token || !adminPassword()) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const expected = sign(`session:${exp}`);
  return sig.length === expected.length && timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

export async function isAdmin() {
  const c = await cookies();
  return validToken(c.get(COOKIE)?.value);
}

export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  // COOKIE_SECURE=0 só se o site rodar sem HTTPS (ex.: teste por IP)
  secure: process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "0",
  path: "/",
  maxAge: DAYS * 86400,
};
