"use client";

import { usePathname } from "next/navigation";

import { Sidebar } from "./Sidebar";

/** Client adapter that feeds the router pathname into the pure sidebar. */
export function SidebarNav() {
  const pathname = usePathname();
  return <Sidebar currentPath={pathname ?? "/"} />;
}
