import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { safeNext } from "@/lib/safe-redirect";

import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

type LoginPageProps = {
  searchParams: Promise<{ next?: string | string[] }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const cookieStore = await cookies();
  const session = await verifySessionToken(
    cookieStore.get(SESSION_COOKIE)?.value,
  );
  if (session) redirect("/");

  const params = await searchParams;
  const submittedNext = Array.isArray(params.next)
    ? params.next[0]
    : params.next;
  const next = safeNext(submittedNext);

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: "#F4EFE3",
        color: "#2A2218",
        padding: 24,
        boxSizing: "border-box",
      }}
    >
      <section
        style={{
          width: "100%",
          maxWidth: 380,
          background: "#FBF8F1",
          border: "1px solid #DED4C0",
          borderRadius: 18,
          padding: 32,
          boxSizing: "border-box",
        }}
      >
        <h1 style={{ margin: 0, fontSize: 28, color: "#2F5D3A" }}>
          Kebun Kita
        </h1>
        <p style={{ marginTop: 8, marginBottom: 24, color: "#6B5A47" }}>
          Masuk untuk mengelola kebun komunitas.
        </p>
        <LoginForm next={next} />
      </section>
    </main>
  );
}
