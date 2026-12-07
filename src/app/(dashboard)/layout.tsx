import { cookies } from "next/headers";
import type { ReactNode } from "react";

import { logout } from "@/app/login/actions";
import { DashboardHeader } from "@/components/DashboardHeader";
import { SidebarNav } from "@/components/SidebarNav";
import styles from "@/components/shell.module.css";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { todayIso } from "@/lib/today";

/**
 * Dashboard frame: five-destination sidebar, sticky header and the content
 * column. Pages below it never declare their own chrome or colours.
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
    <div className={styles.shell}>
      <SidebarNav />
      <div className={styles.workspace}>
        <DashboardHeader
          today={formatDate(todayIso())}
          username={session?.username}
          logoutAction={logout}
        />
        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
