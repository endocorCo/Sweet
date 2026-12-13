"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ADMIN_COOKIE, isAdmin, passwordMatches, sessionValue } from "./auth";
import { getOrder, saveOrder } from "@/lib/orders";

export async function login(_: string | null, form: FormData): Promise<string | null> {
  const pass = String(form.get("password") ?? "");
  if (!passwordMatches(pass)) return "Contraseña incorrecta.";
  (await cookies()).set(ADMIN_COOKIE, sessionValue()!, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: "/admin" });
  redirect("/admin");
}

export async function setShipped(form: FormData) {
  if (!(await isAdmin())) return;
  const id = String(form.get("id") ?? "");
  const shipped = form.get("shipped") === "1";
  const order = await getOrder(id);
  if (!order) return;
  await saveOrder({ ...order, status: shipped ? "enviado" : "pagado", shippedAt: shipped ? new Date().toISOString() : undefined });
  revalidatePath("/admin");
}
