import Link from "next/link";

import { LeafMark } from "./LeafMark";
import { NAV_ITEMS, isActivePath, type NavIconName } from "./navigation";
import styles from "./shell.module.css";

function NavIcon({ name }: { name: NavIconName }) {
  const common = {
    className: styles.navIcon,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    focusable: false,
  };

  switch (name) {
    case "overview":
      return (
        <svg {...common}>
          <path d="M3.5 10.6 12 3.5l8.5 7.1" />
          <path d="M5.5 9.4V20.5h13V9.4" />
          <path d="M9.75 20.5v-5.9h4.5v5.9" />
        </svg>
      );
    case "map":
      return (
        <svg {...common}>
          <rect x="3.5" y="3.5" width="7" height="7" rx="1.6" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="1.6" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="1.6" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="1.6" />
        </svg>
      );
    case "calendar":
      return (
        <svg {...common}>
          <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
          <path d="M3.5 9.5h17M8 3.5V7M16 3.5V7" />
          <path d="M7.5 13h3M13.5 13h3M7.5 16.5h3M13.5 16.5h3" />
        </svg>
      );
    case "harvest":
      return (
        <svg {...common}>
          <path d="M4 9.5h16l-1.7 9.2a2 2 0 0 1-2 1.8H7.7a2 2 0 0 1-2-1.8L4 9.5Z" />
          <path d="M8.2 9.5c0-3.1 1.6-5.2 3.8-5.2s3.8 2.1 3.8 5.2" />
          <path d="M9.5 13.5v2.8M14.5 13.5v2.8" />
        </svg>
      );
    case "season":
      return (
        <svg {...common}>
          <circle cx="12" cy="10" r="4" />
          <path d="M12 2.5V4M12 16v1.5M4.5 10H6M18 10h1.5M6.7 4.7l1 1M17.3 4.7l-1 1" />
          <path d="M7.5 20.5c0-1.4 1.1-2.5 2.5-2.5.4-1.2 1.5-2 2.8-2s2.4.8 2.8 2c1.3 0 2.4 1.1 2.4 2.5" />
        </svg>
      );
  }
}

/** Pure sidebar: the current path is an explicit prop so it renders anywhere. */
export function Sidebar({ currentPath }: { currentPath: string }) {
  return (
    <nav className={styles.sidebar} aria-label="Navigasi utama">
      <div className={styles.brand}>
        <LeafMark size={28} />
        <span className={styles.brandName}>Kebun Kita</span>
      </div>
      <ul className={styles.navList}>
        {NAV_ITEMS.map((item) => {
          const active = isActivePath(currentPath, item.href);
          return (
            <li key={item.href} className={styles.navItem}>
              <Link
                href={item.href}
                className={styles.navLink}
                aria-current={active ? "page" : undefined}
              >
                <NavIcon name={item.icon} />
                <span className={styles.navLabel}>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
