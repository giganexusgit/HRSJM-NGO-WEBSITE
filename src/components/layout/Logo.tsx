import Image from "next/image";
import Link from "next/link";
import styles from "./layout.module.css";

interface LogoProps {
  onNavigate?: () => void;
}

export default function Logo({ onNavigate }: LogoProps) {
  return (
    <Link
      className={styles.logo}
      href="/"
      aria-label="Human Rights and Social Justice Mission home"
      onClick={onNavigate}
    >
      <Image
        className={styles.logoMark}
        src="/logo.png"
        alt="HRSJM official crest"
        width={557}
        height={448}
        priority
        unoptimized
      />
      <span className={styles.logoCopy}>
        <small className={styles.logoTitle}>Human Rights And Social Justice Mission</small>
        <span className={styles.logoHindi} lang="hi">
          मानव अधिकार एवं सामाजिक न्याय मिशन
        </span>
      </span>
    </Link>
  );
}