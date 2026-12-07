import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { Card } from "@/components/ui";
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
        minHeight: "100dvh",
        display: "grid",
        placeItems: "center",
        background: "var(--bg)",
        color: "var(--ink)",
        padding: "var(--space-6)",
      }}
    >
      <div style={{ width: "100%", maxWidth: 380 }}>
        <Card>
          <h1
            style={{
              fontSize: "var(--text-xl)",
              color: "var(--leaf)",
              letterSpacing: "-0.01em",
            }}
          >
            Kebun Kita
          </h1>
          <p
            style={{
              marginTop: "var(--space-2)",
              marginBottom: "var(--space-6)",
              color: "var(--muted)",
            }}
          >
            Masuk untuk mengelola kebun komunitas.
          </p>
          <LoginForm next={next} />
        </Card>
      </div>
    </main>
  );
}
