import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "sm_admin";

/** Valor de la cookie: hash de la contraseña, así la contraseña nunca viaja ni se guarda en el navegador. */
export function sessionValue() {
  const pass = process.env.ADMIN_PASSWORD;
  return pass ? createHash("sha256").update(`sweet-mafia:${pass}`).digest("hex") : null;
}

export function passwordMatches(input: string) {
  const pass = process.env.ADMIN_PASSWORD;
  if (!pass) return false;
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(pass).digest();
  return timingSafeEqual(a, b);
}

export async function isAdmin() {
  const expected = sessionValue();
  if (!expected) return false;
  const got = (await cookies()).get(ADMIN_COOKIE)?.value;
  return got === expected;
}
