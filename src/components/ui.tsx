import type { ReactNode } from "react";

import styles from "./ui.module.css";

/** Tonal surface: cream page, warm panel, one-pixel border, no resting shadow. */
export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={className ? `${styles.card} ${className}` : styles.card}>
      {children}
    </section>
  );
}

export function PageHeader({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <header className={styles.pageHeader}>
      <h2 className={styles.sectionTitle}>{title}</h2>
      {description ? <p className={styles.pageDescription}>{description}</p> : null}
    </header>
  );
}

export function StatTile({
  label,
  value,
  note,
  loading = false,
}: {
  label: string;
  value?: ReactNode;
  note?: ReactNode;
  loading?: boolean;
}) {
  return (
    <div className={styles.statTile} aria-busy={loading || undefined}>
      <span className={styles.statLabel}>{label}</span>
      {loading ? (
        <span className={styles.skeletonGroup} aria-hidden="true">
          <span className={styles.skeletonValue} />
          <span className={styles.skeletonNote} />
        </span>
      ) : (
        <span className={styles.statValue}>{value}</span>
      )}
      {!loading && note ? <span className={styles.statNote}>{note}</span> : null}
    </div>
  );
}

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className={styles.emptyState} role="status">
      <svg
        className={styles.emptyIcon}
        viewBox="0 0 32 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M16 27v-9" />
        <path d="M16 18c0-4.4 3.6-8 8-8 0 4.4-3.6 8-8 8Z" />
        <path d="M16 21c0-3.3-2.7-6-6-6 0 3.3 2.7 6 6 6Z" />
        <path d="M8 27h16" />
      </svg>
      <h3 className={styles.emptyTitle}>{title}</h3>
      {description ? (
        <p className={styles.emptyDescription}>{description}</p>
      ) : null}
    </div>
  );
}
