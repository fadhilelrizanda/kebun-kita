import styles from "./LeafMark.module.css";

type LeafMarkProps = {
  size?: number;
  className?: string;
};

/** Hand-drawn morning leaf: inline SVG so the shell never requests an image. */
export function LeafMark({ size = 40, className }: LeafMarkProps) {
  return (
    <svg
      className={className ? `${styles.mark} ${className}` : styles.mark}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M39.5 7C28.5 7.4 17.4 12 11.6 21.4c-3.1 5-2.7 10.4.4 13.5 3.1 3.1 8.3 3.4 13.4.3C34.8 29.4 39.1 18.4 39.5 7Z"
        fill="currentColor"
      />
      <path
        className={styles.vein}
        d="M12.5 38.5C18 29 25.6 21.3 34.5 14.8"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        className={styles.vein}
        d="M21.5 25.5c.6-3.3 1.9-6.2 3.9-8.7M25.4 30.6c3.1-.5 5.9-1.7 8.3-3.6"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
