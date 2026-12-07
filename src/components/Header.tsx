import { LeafMark } from "./LeafMark";
import { ThemeToggle } from "./ThemeToggle";
import styles from "./shell.module.css";

export type HeaderProps = {
  title: string;
  today: string;
  username?: string;
  logoutAction: () => Promise<void>;
};

/** Pure header: page title, date, theme control and logout live here. */
export function Header({ title, today, username, logoutAction }: HeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.headerIdentity}>
        <LeafMark size={40} className={styles.headerLeaf} />
        <div className={styles.titleBlock}>
          <h1 className={styles.pageTitle}>{title}</h1>
          <p className={styles.today}>{today}</p>
        </div>
      </div>
      <div className={styles.headerActions}>
        {username ? <span className={styles.userName}>{username}</span> : null}
        <ThemeToggle />
        <form action={logoutAction} className={styles.logoutForm}>
          <button type="submit" className={styles.logoutButton}>
            Keluar
          </button>
        </form>
      </div>
    </header>
  );
}
