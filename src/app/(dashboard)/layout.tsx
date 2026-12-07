import { cookies } from "next/headers";
import type { ReactNode } from "react";

import { logout } from "@/app/login/actions";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";

/**
 * Minimal dashboard shell installed here so the logout action has a real
 * caller. The full visual shell arrives in the UI plan.
 */
export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const cookieStore = await cookies();
  const session = await verifySessionToken(
    cookieStore.get(SESSION_COOKIE)?.value,
  );

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#F4EFE3",
        color: "#2A2218",
        boxSizing: "border-box",
      }}
    >
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          padding: "16px 24px",
          borderBottom: "1px solid #DED4C0",
          background: "#FBF8F1",
        }}
      >
        <strong style={{ color: "#2F5D3A" }}>Kebun Kita</strong>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          {session ? (
            <span style={{ color: "#6B5A47" }}>{session.username}</span>
          ) : null}
          <form action={logout} style={{ margin: 0 }}>
            <button
              type="submit"
              style={{
                minHeight: 44,
                border: "1px solid #DED4C0",
                borderRadius: 12,
                background: "transparent",
                color: "#2F5D3A",
                fontSize: 14,
                fontWeight: 700,
                padding: "0 16px",
                cursor: "pointer",
              }}
            >
              Keluar
            </button>
          </form>
        </div>
      </header>
      <main style={{ padding: 24 }}>{children}</main>
    </div>
  );
}
