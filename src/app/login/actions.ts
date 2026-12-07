"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  authenticate,
  createSessionToken,
} from "@/lib/auth";
import { safeNext } from "@/lib/safe-redirect";

export type LoginState = { error?: string };

/**
 * Server Action behind the login form. A failed attempt returns one generic
 * message and never sets a session cookie.
 */
export async function login(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const username = String(formData.get("username") ?? "");
  const password = String(formData.get("password") ?? "");
  const submittedNext = formData.get("next");
  const next = safeNext(
    typeof submittedNext === "string" ? submittedNext : undefined,
  );

  const user = await authenticate(username, password);
  if (!user) {
    return { error: "Username atau password salah" };
  }

  const token = await createSessionToken({
    sub: String(user.id),
    username: user.username,
  });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  redirect(next);
}

/** Clears the session cookie and returns to the login page. */
export async function logout(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  redirect("/login");
}
