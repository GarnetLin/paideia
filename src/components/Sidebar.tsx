"use client";

import { useRouter } from "next/navigation";
import styles from "./sidebar.module.css";

interface SidebarProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  isOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({
  activeTab = "overview",
  onTabChange,
  isOpen = false,
  onClose,
}: SidebarProps) {
  const router = useRouter();

  const handleTabClick = (tab: string) => {
    if (onTabChange) {
      onTabChange(tab);
    }

    // Close mobile menu when navigating
    if (onClose) {
      onClose();
    }

    // Handle navigation for specific tabs
    switch (tab) {
      case "overview":
        router.push("/home");
        break;
      case "courses":
        router.push("/courses");
        break;
      case "course":
        router.push("/course");
        break;
      default:
        // For other tabs, just update the active state
        break;
    }
  };

  return (
    <>
      {isOpen && (
        <div
          className={`${styles.sidebarOverlay} ${isOpen ? styles.active : ""}`}
          onClick={onClose}
        />
      )}
      <aside className={`${styles.sidebar} ${isOpen ? styles.open : ""}`}>
        <div className={styles.sidebarContent}>
        {/* Branding */}
        <div className={styles.branding}>
          <div className={styles.brandIcon}>📖</div>
          <h1 className={styles.brandName}>Skilldeia</h1>
        </div>

        {/* Navigation */}
        <nav className={styles.navigation}>
          <button
            className={`${styles.navItem} ${
              activeTab === "overview" ? styles.activeNavItem : ""
            }`}
            onClick={() => handleTabClick("overview")}
          >
            <span className={styles.navIcon}>📊</span>
            Overview
          </button>

          <button
            className={`${styles.navItem} ${
              activeTab === "courses" ? styles.activeNavItem : ""
            }`}
            onClick={() => handleTabClick("courses")}
          >
            <span className={styles.navIcon}>📚</span>
            Courses
          </button>
        </nav>
      </div>
    </aside>
    </>
  );
}
