"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  primaryNavigation,
  secondaryNavigation,
  type NavigationItem,
} from "@/config/navigation";
import { socialLinks } from "@/config/footer";
import Icon, { type IconName } from "@/components/ui/Icon";
import Logo from "./Logo";
import { maintenanceConfig } from "@/config/maintenance";
import styles from "./layout.module.css";

interface HeaderProps {
  className?: string;
}

function isActiveRoute(pathname: string, item: NavigationItem): boolean {
  if (item.href === "/") return pathname === "/";
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function NavList({
  items,
  pathname,
  linkClassName,
  onNavigate,
}: {
  items: NavigationItem[];
  pathname: string;
  linkClassName: string;
  onNavigate?: () => void;
}) {
  return (
    <ul>
      {items.map((item) => {
        const active = isActiveRoute(pathname, item);
        return (
          <li key={item.href}>
            <Link
              className={`${linkClassName} ${active ? styles.active : ""}`}
              href={item.href}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default function Header({ className }: HeaderProps) {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOfflineModalOpen, setIsOfflineModalOpen] = useState(false);

  useEffect(() => {
    if (pathname === "/maintenance" || maintenanceConfig.enabled) return;
    const handleScroll = () => setIsScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  useEffect(() => {
    if (!isMenuOpen && !isOfflineModalOpen) {
      document.body.style.overflow = "";
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
        setIsOfflineModalOpen(false);
      }
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen, isOfflineModalOpen]);

  if (pathname === "/maintenance" || maintenanceConfig.enabled) {
    return null;
  }

  const closeMenu = () => setIsMenuOpen(false);

  const handleDownloadOfflineForm = () => {
    closeMenu();
    const link = document.createElement("a");
    link.href = "/hrsjm-offline-membership-form.pdf";
    link.download = "HRSJM-Membership-Application-Form.pdf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const socialByIcon = new Map(socialLinks.map((item) => [item.icon, item]));
  const utilitySocials: Array<{ label: string; href: string; icon: IconName }> = [
    {
      label: "YouTube",
      href: socialByIcon.get("youtube")?.href ?? "https://www.youtube.com/@humanrightssocialjustice",
      icon: "youtube",
    },
    {
      label: "Facebook",
      href: socialByIcon.get("facebook")?.href ?? "https://www.facebook.com/HumanRightsSocialJusticeMissionNgo",
      icon: "facebook",
    },
    {
      label: "Instagram",
      href: socialByIcon.get("instagram")?.href ?? "https://www.instagram.com/humanrights_hrsjm/",
      icon: "instagram",
    },
    {
      label: "LinkedIn",
      href: socialByIcon.get("linkedin")?.href ?? "https://www.linkedin.com",
      icon: "linkedin",
    },
    {
      label: "X",
      href: socialByIcon.get("x")?.href ?? "https://x.com/hrsjm_president",
      icon: "x",
    },
  ];

  const headerClassName = [styles.header, isScrolled ? styles.scrolled : "", className ?? ""]
    .filter(Boolean)
    .join(" ");

  return (
    <header className={headerClassName}>
      <div className={styles.utilityBar}>
        <div className={styles.utilityBarInner}>
          <div className={styles.utilityLeft}>
            <button
              type="button"
              className={styles.utilityMembershipBtn}
              onClick={() => {
                closeMenu();
                setIsOfflineModalOpen(true);
              }}
            >
              <Icon name="fileEdit" width={15} height={15} />
              <span>Fill Membership Form</span>
              <Icon name="chevronRight" width={14} height={14} />
            </button>

            <span className={styles.utilityDivider} aria-hidden="true" />

            <div className={styles.utilityContacts}>
              <a className={styles.utilityContactLink} href="mailto:enquiry@hrsjm.org">
                <Icon name="email" width={16} height={16} />
                <span>enquiry@hrsjm.org</span>
              </a>

              <span className={styles.utilityDivider} aria-hidden="true" />

              <a
                className={styles.utilityContactLink}
                href="https://wa.me/917021057853"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name="whatsapp" width={16} height={16} />
                <span>7021057853</span>
              </a>
            </div>
          </div>

          <div className={styles.utilityRight}>
            <span className={styles.utilityDivider} aria-hidden="true" />
            <span className={styles.utilityFollowLabel}>Follow Us:</span>
            <ul className={styles.utilitySocialList} aria-label="Follow HRSJM">
              {utilitySocials.map((social) => (
                <li key={social.icon}>
                  <a
                    className={styles.utilitySocialLink}
                    href={social.href}
                    aria-label={social.label}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Icon name={social.icon} width={16} height={16} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className={styles.headerInner}>
        <div className={styles.topRow}>
          <div className={styles.topRowInner}>
            <Logo onNavigate={closeMenu} />

            <nav className={styles.primaryNav} aria-label="Primary navigation">
              <NavList items={primaryNavigation} pathname={pathname} linkClassName={styles.navLink} />
            </nav>

            <div className={styles.headerActions}>
              <Link className={styles.loginButton} href="https://app.hrsjm.org/">
                <span>LOGIN</span>
              </Link>
              <Link className={styles.donateButton} href="/donation">
                <span>DONATE</span>
              </Link>
            </div>

            <button
              className={styles.menuButton}
              type="button"
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setIsMenuOpen((open) => !open)}
            >
              <Icon name={isMenuOpen ? "close" : "menu"} />
            </button>
          </div>
        </div>
      </div>

      <div className={styles.secondaryRow}>
        <nav className={styles.secondaryNav} aria-label="Secondary navigation">
          <NavList items={secondaryNavigation} pathname={pathname} linkClassName={styles.navLinkSecondary} />
        </nav>
      </div>

      <div className={`${styles.mobilePanel} ${isMenuOpen ? styles.mobilePanelOpen : ""}`}>
        <nav id="mobile-navigation" aria-label="Mobile navigation">
          <div className={styles.mobileNavSection}>
            <span className={styles.mobileSectionLabel}>Mission &amp; Rights</span>
            <ul>
              {primaryNavigation.map((item) => (
                <li key={item.href}>
                  <Link
                    className={`${styles.mobileNavLink} ${isActiveRoute(pathname, item) ? styles.active : ""}`}
                    href={item.href}
                    aria-current={isActiveRoute(pathname, item) ? "page" : undefined}
                    onClick={closeMenu}
                  >
                    <span>{item.label}</span>
                    <Icon name="arrow" className={styles.mobileNavArrow} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.mobileNavSection}>
            <span className={styles.mobileSectionLabel}>Programs &amp; Get Involved</span>
            <ul>
              {secondaryNavigation.map((item) => (
                <li key={item.href}>
                  <Link
                    className={`${styles.mobileNavLink} ${isActiveRoute(pathname, item) ? styles.active : ""}`}
                    href={item.href}
                    aria-current={isActiveRoute(pathname, item) ? "page" : undefined}
                    onClick={closeMenu}
                  >
                    <span>{item.label}</span>
                    <Icon name="arrow" className={styles.mobileNavArrow} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.mobileActionsGroup}>
            <div className={styles.mobileMainActions}>
              <Link className={styles.mobileLoginButton} href="https://app.hrsjm.org/" onClick={closeMenu}>
                LOGIN
              </Link>
              <Link className={styles.mobileDonateButton} href="/donation" onClick={closeMenu}>
                DONATE
              </Link>
            </div>
            <div className={styles.mobileSubActions}>
              <Link className={styles.mobileSubBtn} href="/complaint" onClick={closeMenu}>
                File a Complaint
              </Link>
              <Link className={styles.mobileSubBtn} href="/membership" onClick={closeMenu}>
                Join Membership
              </Link>
            </div>
          </div>
        </nav>
      </div>

      {isOfflineModalOpen && (
        <div
          className={styles.offlineModalBackdrop}
          onClick={() => setIsOfflineModalOpen(false)}
          role="presentation"
        >
          <div
            className={styles.offlineModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="offline-joining-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.offlineModalHeader}>
              <div className={styles.offlineModalTitleWrap}>
                <Icon name="fileEdit" width={18} height={18} />
                <h2 id="offline-joining-title" className={styles.offlineModalTitle}>
                  Easy Offline Joining
                </h2>
              </div>
              <button
                type="button"
                className={styles.offlineModalClose}
                onClick={() => setIsOfflineModalOpen(false)}
                aria-label="Close popup"
              >
                <Icon name="close" width={18} height={18} />
              </button>
            </div>

            <div className={styles.offlineModalBody}>
              <p className={styles.offlineModalSubtitle}>
                Follow these simple steps to complete your offline membership application:
              </p>
              <ol className={styles.offlineModalSteps}>
                <li>Fill the form</li>
                <li>Attach two passport size photos</li>
                <li>Sign on it</li>
                <li>Attach full Aadhaar card</li>
              </ol>
            </div>

            <div className={styles.offlineModalFooter}>
              <button
                type="button"
                className={styles.offlineDownloadBtn}
                onClick={handleDownloadOfflineForm}
              >
                <Icon name="download" width={16} height={16} />
                <span>Download Offline PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}