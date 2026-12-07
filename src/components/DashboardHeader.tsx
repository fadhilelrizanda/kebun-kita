"use client";

import { usePathname } from "next/navigation";

import { Header, type HeaderProps } from "./Header";
import { pageTitle } from "./navigation";

/** Client adapter that turns the router pathname into the header title. */
export function DashboardHeader(props: Omit<HeaderProps, "title">) {
  const pathname = usePathname();
  return <Header title={pageTitle(pathname ?? "/")} {...props} />;
}
